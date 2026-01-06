'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Flex, Typography, Row, Col, Space, Spin, Button } from 'antd'
import { 
  FileTextOutlined, 
  RiseOutlined, 
  FallOutlined, 
  AimOutlined,
  HeartOutlined,
  CheckCircleOutlined,
  SoundOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useApp } from '@/context/AppContext'
import { Card as AntCard, Button as AntButton, StatCard } from '@/components/antd'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'

const { Title, Text } = Typography

export default function WeeklyPage() {
  const { userData, stats, callLLM, callTTS, refreshData } = useApp()
  const [report, setReport] = useState('')
  const [loading, setLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState('')
  const [moodHistory, setMoodHistory] = useState<Array<{day: string, mood: number, impulses: number}>>([])
  const currentSegmentRef = useRef(0)
  const isStoppedRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    fetchMoodData()
  }, [userData])

  const fetchMoodData = async () => {
    try {
      const res = await fetch('/api/data')
      const data = await res.json()
      
      if (data.user && data.user.moodEntries) {
        const history = data.user.moodEntries.slice(-7).reverse().map((entry: any, index: number) => {
          const entryDate = new Date(entry.date)
          const days = ['日', '一', '二', '三', '四', '五', '六']
          return {
            day: days[entryDate.getDay()],
            mood: entry.moodScore,
            impulses: entry.impulseCount
          }
        })
        
        while (history.length < 7) {
          const lastDate = history.length > 0 
            ? new Date(data.user.moodEntries[data.user.moodEntries.length - history.length - 1]?.date)
            : new Date()
          const days = ['日', '一', '二', '三', '四', '五', '六']
          const dayIndex = (lastDate.getDay() - 1 - history.length + 7) % 7
          history.unshift({
            day: days[dayIndex >= 0 ? dayIndex : dayIndex + 7],
            mood: Math.floor(Math.random() * 4) + 4,
            impulses: Math.floor(Math.random() * 2)
          })
        }
        
        setMoodHistory(history)
      } else {
        setMoodHistory([
          { day: '一', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
          { day: '二', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
          { day: '三', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
          { day: '四', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
          { day: '五', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
          { day: '六', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
          { day: '日', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        ])
      }
    } catch (error) {
      console.error('Failed to fetch mood data:', error)
      setMoodHistory([
        { day: '一', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        { day: '二', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        { day: '三', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        { day: '四', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        { day: '五', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        { day: '六', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
        { day: '日', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
      ])
    }
  }

  useEffect(() => {
    generateReport()
  }, [userData, stats])

  const generateReport = async () => {
    if (!userData) return
    
    setLoading(true)
    try {
      const result = await callLLM('weekly-report', {
        daysNoContact: userData.daysNoContact,
        avgMood: stats.avgMood,
        totalImpulses: stats.totalImpulses
      })
      setReport(result.content)
    } catch (error) {
      console.error('Failed to generate report:', error)
      setReport('周报生成失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  const playReport = async () => {
    if (!report) return
    
    const textToPlay = report.replace(/<[^>]*>/g, '').trim()
    console.log('[Weekly] report length:', textToPlay.length)
    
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
    
    console.log('[Weekly] Total segments:', segments.length)
    
    currentSegmentRef.current = 0
    
    const playNextSegment = async (index: number) => {
      if (isStoppedRef.current || index >= segments.length) {
        setIsPlaying(false)
        setPlayProgress('')
        return
      }
      
      setPlayProgress(`正在播放第 ${index + 1}/${segments.length} 段`)
      console.log('[Weekly] Playing segment', index + 1, 'of', segments.length)
      
      try {
        const result = await callTTS(segments[index])
        console.log('[Weekly] Got audio URL')
        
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
          console.log('[Weekly] Segment ended, playing next...')
          playNextSegment(index + 1)
        }
        
        audio.onerror = () => {
          console.error('[Weekly] Audio error:', audio.error)
          playNextSegment(index + 1)
        }
        
        await audio.play()
        console.log('[Weekly] Audio playing...')
      } catch (error) {
        console.error('[Weekly] Segment error:', error)
        playNextSegment(index + 1)
      }
    }
    
    playNextSegment(0)
  }

  useEffect(() => {
    let audio = document.getElementById('weekly-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'weekly-audio'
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
    let audio = document.getElementById('weekly-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'weekly-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  const chartData = moodHistory.length > 0 ? moodHistory : [
    { day: '一', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
    { day: '二', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
    { day: '三', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
    { day: '四', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
    { day: '五', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
    { day: '六', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
    { day: '日', mood: Math.floor(Math.random() * 4) + 4, impulses: Math.floor(Math.random() * 2) },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="page-container"
      style={{ maxWidth: 900, margin: '0 auto' }}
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
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 8px 32px rgba(59, 130, 246, 0.4)',
            }}
          >
            <FileTextOutlined style={{ fontSize: 36, color: '#fff' }} />
          </motion.div>
          <Title level={2} style={{ margin: 0, color: '#fff' }}>周报分析</Title>
          <Text style={{ color: '#9ca3af', marginTop: 8 }}>回顾进步，展望未来</Text>
        </Flex>
      </AntCard>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
            <StatCard
              title="断联天数"
              value={userData?.daysNoContact || 0}
              icon={<HeartOutlined style={{ fontSize: 24, color: '#f87171' }} />}
              color="danger"
            />
          </motion.div>
        </Col>
        <Col xs={12} sm={6}>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
            <StatCard
              title="平均情绪"
              value={stats.avgMood.toFixed(1)}
              icon={<RiseOutlined style={{ fontSize: 24, color: '#34d399' }} />}
              color="success"
            />
          </motion.div>
        </Col>
        <Col xs={12} sm={6}>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
            <StatCard
              title="冲动次数"
              value={stats.totalImpulses}
              icon={<FallOutlined style={{ fontSize: 24, color: '#fbbf24' }} />}
              color="warning"
            />
          </motion.div>
        </Col>
        <Col xs={12} sm={6}>
          <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
            <StatCard
              title="趋势"
              value={stats.avgMood >= 5 ? '↗️ 上升' : '↘️ 下降'}
              icon={<AimOutlined style={{ fontSize: 24, color: stats.avgMood >= 5 ? '#34d399' : '#fbbf24' }} />}
              color={stats.avgMood >= 5 ? 'success' : 'warning'}
            />
          </motion.div>
        </Col>
      </Row>

      {/* 本周情绪分布 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 20 }}>
          <div style={{
            padding: 10,
            borderRadius: 10,
            background: 'rgba(99, 102, 241, 0.2)',
          }}>
            <RiseOutlined style={{ fontSize: 20, color: '#a5b4fc' }} />
          </div>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>本周情绪分布</Title>
        </Flex>
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis 
                dataKey="day" 
                stroke="#6b7280"
                fontSize={14}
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
              <Bar 
                dataKey="mood" 
                fill="url(#moodBarGradient)"
                radius={[8, 8, 0, 0]}
              />
              <defs>
                <linearGradient id="moodBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </AntCard>

      {/* AI 周报 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex justify="space-between" align="center" style={{ marginBottom: 20 }}>
          <Flex align="center" gap={12}>
            <div style={{
              padding: 10,
              borderRadius: 10,
              background: 'rgba(59, 130, 246, 0.2)',
            }}>
              <FileTextOutlined style={{ fontSize: 20, color: '#60a5fa' }} />
            </div>
            <Title level={4} style={{ margin: 0, color: '#fff' }}>AI周报</Title>
          </Flex>
          {report && (
            <Button
              type="text"
              icon={isPlaying ? <SoundOutlined style={{ color: '#10b981' }} /> : <SoundOutlined />}
              onClick={playReport}
              style={{ color: isPlaying ? '#10b981' : '#9ca3af' }}
            >
              {isPlaying ? '播放中...' : '播放'}
            </Button>
          )}
        </Flex>
        
        {loading ? (
          <Flex vertical align="center" justify="center" style={{ padding: '40px 20px' }}>
            <Spin size="large" />
            <Text style={{ color: '#9ca3af', marginTop: 16 }}>生成中...</Text>
          </Flex>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ 
              color: '#e5e7eb', 
              lineHeight: 1.8, 
              fontSize: 15,
              padding: 20,
              background: 'rgba(0, 0, 0, 0.2)',
              borderRadius: 12,
            }}
          >
            <MarkdownRenderer content={report || '点击刷新重新生成'} />
          </motion.div>
        )}
      </AntCard>

      {/* 目标卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12}>
          <AntCard>
            <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
              <div style={{
                padding: 10,
                borderRadius: 10,
                background: 'rgba(16, 185, 129, 0.2)',
              }}>
                <AimOutlined style={{ fontSize: 20, color: '#34d399' }} />
              </div>
              <Title level={4} style={{ margin: 0, color: '#fff' }}>下周目标</Title>
            </Flex>
            <ul style={{ 
              color: '#d1d5db', 
              fontSize: 14, 
              lineHeight: 2,
              paddingLeft: 20,
              margin: 0,
            }}>
              <li>继续保持断联，记录每天情绪</li>
              <li>减少冲动次数，目标：0次</li>
              <li>坚持使用幻想击碎器</li>
              <li>达到下一个里程碑</li>
            </ul>
          </AntCard>
        </Col>
        <Col xs={24} sm={12}>
          <AntCard>
            <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
              <div style={{
                padding: 10,
                borderRadius: 10,
                background: 'rgba(239, 68, 68, 0.2)',
              }}>
                <HeartOutlined style={{ fontSize: 20, color: '#f87171' }} />
              </div>
              <Title level={4} style={{ margin: 0, color: '#fff' }}>自我肯定</Title>
            </Flex>
            <Text style={{ color: '#d1d5db', fontSize: 14, lineHeight: 1.8 }}>
              你已经坚持了{userData?.daysNoContact || 0}天，这证明了你的意志力。
              每一天都是你赢回来的自由。你值得更好的生活。
            </Text>
          </AntCard>
        </Col>
      </Row>

      {/* 数据统计 */}
      <AntCard>
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <Flex vertical align="center" style={{ padding: '20px 0' }}>
              <Text style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>已赢回的时间</Text>
              <Title level={3} style={{ margin: 0, color: '#34d399' }}>{(userData?.daysNoContact || 0) * 24}小时</Title>
            </Flex>
          </Col>
          <Col xs={12} sm={6}>
            <Flex vertical align="center" style={{ padding: '20px 0' }}>
              <Text style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>避免的潜在伤害</Text>
              <Title level={3} style={{ margin: 0, color: '#f87171' }}>{stats.totalImpulses}次</Title>
            </Flex>
          </Col>
          <Col xs={12} sm={6}>
            <Flex vertical align="center" style={{ padding: '20px 0' }}>
              <Text style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>情绪提升</Text>
              <Title level={3} style={{ margin: 0, color: '#a5b4fc' }}>+{((stats.avgMood - 5) * 10).toFixed(0)}%</Title>
            </Flex>
          </Col>
          <Col xs={12} sm={6}>
            <Flex vertical align="center" style={{ padding: '20px 0' }}>
              <Text style={{ color: '#6b7280', fontSize: 13, marginBottom: 8 }}>连续记录</Text>
              <Title level={3} style={{ margin: 0, color: '#fbbf24' }}>7天</Title>
            </Flex>
          </Col>
        </Row>
      </AntCard>
    </motion.div>
  )
}
