'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Flex, Typography, Slider, Row, Col, Space, Alert, Spin, Button, Empty, Collapse } from 'antd'
import { 
  SaveOutlined, 
  RiseOutlined, 
  FallOutlined, 
  BulbOutlined, 
  CalendarOutlined,
  PictureOutlined,
  RocketOutlined,
  SoundOutlined,
  HistoryOutlined,
  ClockCircleOutlined
} from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useApp } from '@/context/AppContext'
import { Card as AntCard, Button as AntButton, StatCard } from '@/components/antd'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'

const { Title, Text } = Typography

const moodEmojis = ['😢', '😔', '😐', '🙂', '😊', '😄', '😁', '😄', '😆', '🤩']
const moodColors = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#3b82f6']

interface MoodEntryWithDetails {
  id: string
  moodScore: number
  impulseCount: number
  thoughts: string | null
  date: string
}

export default function DiaryPage() {
  const { todayMood, stats, addMoodEntry, callLLM, userData, callImage, callTTS, refreshData } = useApp()
  const [moodScore, setMoodScore] = useState(5)
  const [impulseCount, setImpulseCount] = useState(0)
  const [thoughts, setThoughts] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [healingImage, setHealingImage] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState('')
  const [moodHistory, setMoodHistory] = useState<MoodEntryWithDetails[]>([])
  const [allEntries, setAllEntries] = useState<MoodEntryWithDetails[]>([])
  const currentSegmentRef = useRef(0)
  const isStoppedRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (todayMood) {
      setMoodScore(todayMood.moodScore)
      setImpulseCount(todayMood.impulseCount)
      setThoughts(todayMood.thoughts || '')
    }
  }, [todayMood])

  useEffect(() => {
    generateHealingImage()
    fetchAllEntries()
  }, [userData])

  const fetchAllEntries = async () => {
    try {
      const res = await fetch('/api/data')
      const data = await res.json()
      
      console.log('[Diary] API response:', data)
      
      if (data.user && data.user.moodEntries) {
        const entries = data.user.moodEntries.map((entry: any) => {
          const dateStr = entry.date
          const dateObj = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
          return {
            id: entry.id,
            moodScore: entry.moodScore,
            impulseCount: entry.impulseCount,
            thoughts: entry.thoughts,
            date: dateStr
          }
        })
        
        setAllEntries(entries)
        
        const recent = entries.slice(0, 7)
        const history = recent.map((entry: any) => {
          const dateObj = typeof entry.date === 'string' ? new Date(entry.date) : entry.date
          return {
            date: `${dateObj.getMonth() + 1}/${dateObj.getDate()}`,
            mood: entry.moodScore,
            fullDate: dateObj
          }
        })
        
        setMoodHistory(history)
        
        console.log('[Diary] Loaded', entries.length, 'entries, showing last 7 in chart')
      }
    } catch (error) {
      console.error('Failed to fetch mood entries:', error)
    }
  }

  const generateHealingImage = async () => {
    try {
      const result = await callImage('motivation', { days: userData?.daysNoContact || 0 })
      setHealingImage(result.imageUrl)
    } catch (error) {
      console.error('Image generation failed:', error)
    }
  }

  const handleSave = async () => {
    await addMoodEntry({ moodScore, impulseCount, thoughts })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
    await fetchAllEntries()
    await refreshData()
  }

  const analyzeMood = async () => {
    if (!thoughts.trim()) return
    
    setLoading(true)
    try {
      const result = await callLLM('mood-analysis', { moodScore, impulseCount, thoughts })
      setAnalysis(result.content)
    } catch (error) {
      setAnalysis('分析失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const chartData = moodHistory.length > 0 ? moodHistory.map((entry, index) => ({
    date: entry.date,
    mood: entry.moodScore,
    fullDate: entry.fullDate
  })) : Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return {
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      mood: 5,
      fullDate: date
    }
  })

  const playAnalysis = async () => {
    if (!analysis) return
    
    const textToPlay = analysis.replace(/<[^>]*>/g, '').trim()
    console.log('[Diary] analysis length:', textToPlay.length)
    
    if (isPlaying) {
      isStoppedRef.current = true
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      setIsPlaying(false)
      setPlayProgress('')
      return
    }
    
    isStoppedRef.current = false
    setIsPlaying(true)
    
    const MAX_CHARS = 300
    const segments: string[] = []
    
    for (let i = 0; i < textToPlay.length; i += MAX_CHARS) {
      segments.push(textToPlay.substring(i, i + MAX_CHARS))
    }
    
    console.log('[Diary] Total segments:', segments.length)
    
    currentSegmentRef.current = 0
    
    const playNextSegment = async (index: number) => {
      if (isStoppedRef.current || index >= segments.length) {
        setIsPlaying(false)
        setPlayProgress('')
        return
      }
      
      setPlayProgress(`正在播放第 ${index + 1}/${segments.length} 段`)
      console.log('[Diary] Playing segment', index + 1, 'of', segments.length)
      
      try {
        const result = await callTTS(segments[index])
        console.log('[Diary] Got audio URL')
        
        if (isStoppedRef.current) {
          setIsPlaying(false)
          setPlayProgress('')
          return
        }
        
        if (!audioRef.current) {
          audioRef.current = new Audio()
        }
        
        const audio = audioRef.current
        audio.src = result.audioUrl
        
        audio.onended = () => {
          console.log('[Diary] Segment ended, playing next...')
          playNextSegment(index + 1)
        }
        
        audio.onerror = () => {
          console.error('[Diary] Audio error:', audio.error)
          playNextSegment(index + 1)
        }
        
        await audio.play()
        console.log('[Diary] Audio playing...')
      } catch (error) {
        console.error('[Diary] Segment error:', error)
        playNextSegment(index + 1)
      }
    }
    
    playNextSegment(0)
  }

  useEffect(() => {
    let audio = document.getElementById('diary-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'diary-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audioUrl && audio) {
      audio.src = audioUrl
      audio.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error('播放失败:', err))
    }
  }, [audioUrl])

  useEffect(() => {
    let audio = document.getElementById('diary-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'diary-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="page-container"
      style={{ maxWidth: 800, margin: '0 auto' }}
    >
      {/* 标题卡片 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex vertical align="center" justify="center" style={{ padding: '40px 20px' }}>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 8px 32px rgba(6, 182, 212, 0.4)',
            }}
          >
            <CalendarOutlined style={{ fontSize: 36, color: '#fff' }} />
          </motion.div>
          <Title level={2} style={{ margin: 0, color: '#fff' }}>情绪日记</Title>
          <Text style={{ color: '#9ca3af', marginTop: 8 }}>记录情绪，追踪进步</Text>
        </Flex>
      </AntCard>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12}>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
            <StatCard
              title="平均情绪"
              value={stats.avgMood.toFixed(1)}
              icon={<RiseOutlined style={{ fontSize: 24, color: '#34d399' }} />}
              color="success"
            />
          </motion.div>
        </Col>
        <Col xs={24} sm={12}>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
            <StatCard
              title="冲动次数"
              value={stats.totalImpulses}
              icon={<FallOutlined style={{ fontSize: 24, color: '#fbbf24' }} />}
              color="warning"
            />
          </motion.div>
        </Col>
      </Row>

      {/* 情绪趋势图 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
          <div style={{
            padding: 10,
            borderRadius: 10,
            background: 'rgba(16, 185, 129, 0.2)',
          }}>
            <RiseOutlined style={{ fontSize: 20, color: '#34d399' }} />
          </div>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>情绪趋势（最近7天）</Title>
        </Flex>
        <div style={{ height: 200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="date" 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                domain={[0, 10]} 
                stroke="#6b7280"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#1f2937',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 12,
                }}
                labelStyle={{ color: '#fff' }}
              />
              <Area
                type="monotone"
                dataKey="mood"
                stroke="#10b981"
                strokeWidth={3}
                fill="url(#moodGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </AntCard>

      {/* 治愈画面 */}
      {healingImage && (
        <AntCard style={{ marginBottom: 24 }}>
          <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
            <div style={{
              padding: 10,
              borderRadius: 10,
              background: 'rgba(6, 182, 212, 0.2)',
            }}>
              <PictureOutlined style={{ fontSize: 20, color: '#22d3ee' }} />
            </div>
            <Title level={4} style={{ margin: 0, color: '#fff' }}>治愈画面</Title>
          </Flex>
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
            style={{
              borderRadius: 16,
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <img 
              src={healingImage} 
              alt="治愈图像" 
              style={{ width: '100%', display: 'block' }}
            />
          </motion.div>
        </AntCard>
      )}

      {/* 今日记录 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 20 }}>
          <div style={{
            padding: 10,
            borderRadius: 10,
            background: 'rgba(6, 182, 212, 0.2)',
          }}>
            <BulbOutlined style={{ fontSize: 20, color: '#22d3ee' }} />
          </div>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>今日记录</Title>
        </Flex>
        
        <Flex vertical gap={24}>
          {/* 情绪评分 */}
          <div>
            <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
              <Text style={{ color: '#9ca3af' }}>情绪评分</Text>
              <Text style={{ fontSize: 32 }}>{moodEmojis[moodScore - 1] || moodEmojis[4]}</Text>
            </Flex>
            <Flex align="center" gap={12}>
              <Text style={{ color: '#6b7280', fontSize: 13 }}>很低</Text>
              <Slider
                min={1}
                max={10}
                value={moodScore}
                onChange={(val) => setMoodScore(val)}
                style={{ flex: 1 }}
                styles={{
                  track: { background: '#06b6d4' },
                  rail: { background: 'rgba(255, 255, 255, 0.1)' },
                  handle: { borderColor: '#06b6d4' },
                }}
              />
              <Text style={{ color: '#6b7280', fontSize: 13 }}>很好</Text>
            </Flex>
            <Flex justify="center" style={{ marginTop: 8 }}>
              <Text strong style={{ color: '#22d3ee', fontSize: 24 }}>{moodScore}</Text>
              <Text style={{ color: '#6b7280', fontSize: 14, marginLeft: 4 }}>/10</Text>
            </Flex>
          </div>

          {/* 冲动次数 */}
          <div>
            <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
              <Text style={{ color: '#9ca3af' }}>今日冲动次数</Text>
              <Text strong style={{ color: '#f87171', fontSize: 28 }}>{impulseCount}</Text>
            </Flex>
            <Slider
              min={0}
              max={10}
              value={impulseCount}
              onChange={(val) => setImpulseCount(val)}
              styles={{
                track: { background: '#ef4444' },
                rail: { background: 'rgba(255, 255, 255, 0.1)' },
              }}
            />
          </div>

          {/* 感想输入 */}
          <div>
            <Text style={{ color: '#9ca3af', marginBottom: 8, display: 'block' }}>今日感想</Text>
            <textarea
              value={thoughts}
              onChange={(e) => setThoughts(e.target.value)}
              placeholder="今天感觉怎么样？有什么冲动的想法吗？"
              style={{
                width: '100%',
                minHeight: 120,
                padding: 16,
                borderRadius: 12,
                border: '1px solid rgba(255, 255, 255, 0.15)',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                fontSize: 15,
                resize: 'vertical',
                outline: 'none',
              }}
            />
          </div>

          {/* 操作按钮 */}
          <Flex gap={12}>
            <AntButton
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                border: 'none',
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              {saved ? '已保存 ✓' : '保存'}
            </AntButton>
            <AntButton
              icon={<RocketOutlined />}
              onClick={analyzeMood}
              disabled={loading || !thoughts.trim()}
              loading={loading}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 12,
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#fff',
                fontSize: 16,
              }}
            >
              AI分析
            </AntButton>
          </Flex>
        </Flex>
      </AntCard>

      {/* AI 分析结果 */}
      {analysis && (
        <AntCard
          style={{
            marginBottom: 24,
            border: '1px solid rgba(6, 182, 212, 0.4)',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15) 0%, rgba(8, 145, 178, 0.1) 100%)',
          }}
        >
          <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
            <Flex align="center" gap={12}>
              <div style={{
                padding: 10,
                borderRadius: 10,
                background: 'rgba(6, 182, 212, 0.3)',
              }}>
                <BulbOutlined style={{ fontSize: 20, color: '#22d3ee' }} />
              </div>
              <Title level={4} style={{ margin: 0, color: '#fff' }}>AI 分析</Title>
            </Flex>
            <Button
              type="text"
              icon={isPlaying ? <SoundOutlined style={{ color: '#10b981' }} /> : <SoundOutlined />}
              onClick={playAnalysis}
              style={{ color: isPlaying ? '#10b981' : '#9ca3af' }}
            >
              {isPlaying ? '播放中...' : '播放'}
            </Button>
          </Flex>
          <div style={{ 
            color: '#e5e7eb', 
            lineHeight: 1.8, 
            fontSize: 16,
            padding: 16,
            background: 'rgba(0, 0, 0, 0.2)',
            borderRadius: 12,
          }}>
            <MarkdownRenderer content={analysis} />
          </div>
        </AntCard>
      )}

      {/* 历史日记列表 */}
      {allEntries.length > 0 && (
        <AntCard style={{ marginBottom: 24 }}>
          <Flex align="center" gap={12} style={{ marginBottom: 20 }}>
            <div style={{
              padding: 10,
              borderRadius: 10,
              background: 'rgba(139, 92, 246, 0.2)',
            }}>
              <HistoryOutlined style={{ fontSize: 20, color: '#a78bfa' }} />
            </div>
            <Title level={4} style={{ margin: 0, color: '#fff' }}>历史日记</Title>
          </Flex>
          
          <div style={{ maxHeight: 400, overflowY: 'auto' }}>
            {allEntries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  padding: '16px 20px',
                  marginBottom: 12,
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <Flex justify="space-between" align="flex-start">
                  <Flex align="center" gap={12}>
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: `${moodColors[entry.moodScore - 1]}20`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 24,
                    }}>
                      {moodEmojis[entry.moodScore - 1] || '😐'}
                    </div>
                    <div>
                      <Flex align="center" gap={8}>
                        <Text strong style={{ color: '#fff', fontSize: 16 }}>
                          {new Date(entry.date).toLocaleDateString('zh-CN', { 
                            month: 'long', 
                            day: 'numeric',
                            weekday: 'long'
                          })}
                        </Text>
                        <Text style={{ color: '#6b7280', fontSize: 13 }}>
                          <ClockCircleOutlined style={{ marginRight: 4 }} />
                          {new Date(entry.date).toLocaleTimeString('zh-CN', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </Text>
                      </Flex>
                      <Text style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>
                        情绪: {entry.moodScore}/10
                        {entry.impulseCount > 0 && `  •  冲动: ${entry.impulseCount}次`}
                      </Text>
                    </div>
                  </Flex>
                  <div style={{
                    padding: '4px 12px',
                    borderRadius: 20,
                    background: `${moodColors[entry.moodScore - 1]}30`,
                    color: moodColors[entry.moodScore - 1],
                    fontSize: 14,
                    fontWeight: 600,
                  }}>
                    {entry.moodScore}分
                  </div>
                </Flex>
                
                {entry.thoughts && (
                  <div style={{ 
                    marginTop: 12,
                    padding: '12px 16px',
                    background: 'rgba(0, 0, 0, 0.2)',
                    borderRadius: 8,
                    color: '#d1d5db',
                    fontSize: 14,
                    lineHeight: 1.6,
                  }}>
                    {entry.thoughts}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </AntCard>
      )}

      {/* 提示卡片 */}
      <Alert
        message={
          <Flex align="flex-start" gap={12}>
            <RiseOutlined style={{ fontSize: 20, color: '#10b981', marginTop: 2 }} />
            <div>
              <Text strong style={{ color: '#fff', fontSize: 15 }}>小贴士</Text>
              <br />
              <Text style={{ color: '#9ca3af', fontSize: 14 }}>
                坚持每天记录情绪，你会逐渐发现自己的情绪规律。
              </Text>
            </div>
          </Flex>
        }
        type="success"
        style={{
          background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 16,
          padding: 20,
        }}
      />
    </motion.div>
  )
}
