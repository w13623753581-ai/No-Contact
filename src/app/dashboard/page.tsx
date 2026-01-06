'use client'

import React, { useEffect, useState, useRef } from 'react'
import { Flex, Row, Col, Button, Card, Progress, Spin, Typography, Space, Tooltip } from 'antd'
import { 
  HeartOutlined, 
  CommentOutlined, 
  TrophyOutlined, 
  BookOutlined,
  SoundOutlined,
  ReloadOutlined,
  PictureOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  RobotOutlined,
  SafetyOutlined
} from '@ant-design/icons'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { Card as AntCard, StatCard, Progress as AntProgress } from '@/components/antd'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'

const { Title, Text, Paragraph } = Typography

export default function DashboardPage() {
  const { 
    userData, hurts, todayMood, stats, milestones, nextMilestone,
    loading, refreshData, callLLM, callTTS, callImage, syncStatus 
  } = useApp()
  
  const [dailyReminder, setDailyReminder] = useState('')
  const [reminderLoading, setReminderLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState('')
  const currentSegmentRef = useRef(0)
  const isStoppedRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [healingImage, setHealingImage] = useState<string | null>(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [imageError, setImageError] = useState<string | null>(null)

  useEffect(() => {
    if (userData && hurts.length > 0) {
      generateDailyReminder()
      generateHealingImage()
    }
  }, [userData, hurts])

  const generateDailyReminder = async () => {
    if (!userData) return
    setReminderLoading(true)
    try {
      const result = await callLLM('daily-reminder', { daysNoContact: userData.daysNoContact })
      setDailyReminder(result.content)
    } catch (error) {
      const randomHurt = hurts[Math.floor(Math.random() * hurts.length)]
      setDailyReminder(`【严重程度: ${randomHurt.severity}/10】\n${randomHurt.description}\n\n这不是浪漫，这是伤害。必须结束。`)
    } finally {
      setReminderLoading(false)
    }
  }

  const generateHealingImage = async () => {
    setImageLoading(true)
    setImageError(null)
    try {
      const result = await callImage('motivation', { days: userData?.daysNoContact || 0 })
      setHealingImage(result.imageUrl)
    } catch (error: any) {
      console.error('Image generation failed:', error)
      setImageError(error?.message || '生成失败，请检查网络连接')
    } finally {
      setImageLoading(false)
    }
  }

  const playReminder = async () => {
    if (!dailyReminder) return
    
    const textToPlay = dailyReminder.replace(/<[^>]*>/g, '').trim()
    console.log('[Dashboard] reminder length:', textToPlay.length)
    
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
    
    console.log('[Dashboard] Total segments:', segments.length)
    
    currentSegmentRef.current = 0
    
    const playNextSegment = async (index: number) => {
      if (isStoppedRef.current || index >= segments.length) {
        setIsPlaying(false)
        setPlayProgress('')
        return
      }
      
      setPlayProgress(`正在播放第 ${index + 1}/${segments.length} 段`)
      console.log('[Dashboard] Playing segment', index + 1, 'of', segments.length)
      
      try {
        const result = await callTTS(segments[index])
        console.log('[Dashboard] Got audio URL')
        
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
          console.log('[Dashboard] Segment ended, playing next...')
          playNextSegment(index + 1)
        }
        
        audio.onerror = () => {
          console.error('[Dashboard] Audio error:', audio.error)
          playNextSegment(index + 1)
        }
        
        await audio.play()
        console.log('[Dashboard] Audio playing...')
      } catch (error) {
        console.error('[Dashboard] Segment error:', error)
        playNextSegment(index + 1)
      }
    }
    
    playNextSegment(0)
  }

  useEffect(() => {
    let audio = document.getElementById('dashboard-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'dashboard-audio'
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
    let audio = document.getElementById('dashboard-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'dashboard-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  if (loading) {
    return (
      <Flex align="center" justify="center" style={{ minHeight: '50vh' }}>
        <Spin size="large" tip="加载中..." />
      </Flex>
    )
  }

  const daysNoContact = userData?.daysNoContact || 0
  const progressPercent = nextMilestone === 365 
    ? (daysNoContact / 365) * 100 
    : (daysNoContact / nextMilestone) * 100

  const quickActions = [
    { 
      href: '/dashboard/diary', 
      icon: <HeartOutlined style={{ fontSize: 24 }} />, 
      label: '记录情绪', 
      desc: '追踪每日心情',
      color: 'from-pink-500/30 to-rose-500/20 border-pink-500/30'
    },
    { 
      href: '/dashboard/fantasy', 
      icon: <CommentOutlined style={{ fontSize: 24 }} />, 
      label: '击碎幻想', 
      desc: '打破不切实际的想法',
      color: 'from-indigo-500/30 to-purple-500/20 border-indigo-500/30'
    },
    { 
      href: '/dashboard/achievements', 
      icon: <TrophyOutlined style={{ fontSize: 24 }} />, 
      label: '查看成就', 
      desc: '回顾你的进步',
      color: 'from-amber-500/30 to-orange-500/20 border-amber-500/30'
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="page-container"
    >
      {/* 断联天数主卡片 */}
      <motion.div variants={itemVariants}>
        <AntCard
          className="mb-6"
          style={{
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.3) 0%, rgba(139, 92, 246, 0.2) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.4)',
          }}
        >
          <Flex vertical align="center" justify="center" style={{ padding: '40px 20px' }}>
            <Text className="text-indigo-300 text-sm tracking-wider mb-4">已断联</Text>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Title level={1} style={{ 
                color: '#fff', 
                fontSize: 80, 
                fontWeight: 800, 
                margin: 0,
                lineHeight: 1,
                textShadow: '0 0 40px rgba(99, 102, 241, 0.5)'
              }}>
                {daysNoContact}
              </Title>
            </motion.div>
            <Text className="text-indigo-200 text-xl mt-2">天</Text>
            <Flex align="center" gap={8} className="mt-6">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 10px #10b981'
                }}
              />
              <Text className="text-emerald-400 text-sm">坚持中</Text>
            </Flex>
          </Flex>
        </AntCard>
      </motion.div>

      {/* 进度卡片 */}
      <motion.div variants={itemVariants} className="mb-6">
        <AntCard>
          <Flex vertical gap={20}>
            <Flex justify="space-between" align="center">
              <div>
                <Title level={4} style={{ margin: 0, color: '#fff' }}>当前进度</Title>
                <Text className="text-gray-400">距离「{milestones.find(m => m.days === nextMilestone)?.name}」还差 {nextMilestone - daysNoContact} 天</Text>
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                  borderRadius: 12,
                }}
              >
                <Text strong style={{ color: '#fff', fontSize: 24 }}>
                  {Math.round(progressPercent)}%
                </Text>
              </motion.div>
            </Flex>
            <AntProgress value={progressPercent} />
          </Flex>
        </AntCard>
      </motion.div>

      {/* 统计卡片 */}
      <motion.div variants={itemVariants} className="mb-6">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
              <StatCard
                title="平均情绪"
                value={stats.avgMood.toFixed(1)}
                icon={<TrendingUpIcon />}
                color="success"
              />
            </motion.div>
          </Col>
          <Col xs={24} sm={12}>
            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.3 }}>
              <StatCard
                title="冲动次数"
                value={stats.totalImpulses}
                icon={<AlertIcon />}
                color="warning"
              />
            </motion.div>
          </Col>
        </Row>
      </motion.div>

      {/* 治愈画面 */}
      <motion.div variants={itemVariants} className="mb-6">
        <AnimatePresence mode="wait">
          {healingImage ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AntCard>
                <Flex align="center" gap={12} className="mb-4">
                  <div style={{
                    padding: 10,
                    borderRadius: 12,
                    background: 'rgba(6, 182, 212, 0.2)',
                    border: '1px solid rgba(6, 182, 212, 0.3)'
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
            </motion.div>
          ) : imageLoading ? (
            <AntCard>
              <Flex vertical align="center" justify="center" style={{ padding: '60px 20px' }}>
                <Spin size="large" />
                <Text className="text-gray-400 mt-4">生成治愈图像中...</Text>
              </Flex>
            </AntCard>
          ) : imageError ? (
            <AntCard style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              <Flex vertical align="center" justify="center" style={{ padding: '40px 20px' }}>
                <Text className="text-red-400" style={{ marginBottom: 12 }}>{imageError}</Text>
                <Button type="primary" onClick={generateHealingImage}>重试</Button>
              </Flex>
            </AntCard>
          ) : (
            <AntCard>
              <Flex vertical align="center" justify="center" style={{ padding: '60px 20px' }}>
                <PictureOutlined style={{ fontSize: 40, color: '#6b7280' }} />
                <Text className="text-gray-400 mt-4">点击按钮生成治愈图像</Text>
                <Button type="primary" style={{ marginTop: 16 }} onClick={generateHealingImage}>生成</Button>
              </Flex>
            </AntCard>
          )}
        </AnimatePresence>
      </motion.div>

      {/* 今日提醒 */}
      <motion.div variants={itemVariants} className="mb-6">
        <AntCard>
          <Flex justify="space-between" align="center" className="mb-4">
            <Flex align="center" gap={12}>
              <Title level={4} style={{ margin: 0, color: '#fff' }}>今日提醒</Title>
            </Flex>
            <Tooltip title="刷新提醒">
              <Button
                type="text"
                icon={<ReloadOutlined spin={reminderLoading} />}
                onClick={generateDailyReminder}
                loading={reminderLoading}
                className="text-gray-400 hover:text-white"
              />
            </Tooltip>
          </Flex>
          
          {reminderLoading ? (
            <Flex vertical align="center" justify="center" style={{ padding: '40px 20px' }}>
              <Spin size="large" />
              <Text className="text-gray-400 mt-4">AI正在生成今日提醒...</Text>
            </Flex>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div 
                className="prose prose-invert max-w-none"
                style={{ 
                  color: '#e5e7eb',
                  lineHeight: 1.8,
                  fontSize: 16,
                  marginBottom: 20
                }}
              >
                <MarkdownRenderer 
                  content={dailyReminder || '点击刷新按钮获取今日提醒'} 
                />
              </div>
              {dailyReminder && (
                <Flex justify="flex-end">
                  <Button
                    type="primary"
                    icon={isPlaying ? <SoundOutlined style={{ color: '#fff' }} /> : <SoundOutlined />}
                    onClick={playReminder}
                    style={{
                      background: isPlaying 
                        ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                        : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                      border: 'none',
                      borderRadius: 12,
                      height: 44,
                    }}
                  >
                    {isPlaying ? '播放中...' : '播放语音'}
                  </Button>
                </Flex>
              )}
            </motion.div>
          )}
        </AntCard>
      </motion.div>

      {/* 快捷入口 */}
      <motion.div variants={itemVariants}>
        <AntCard>
          <Title level={4} style={{ marginBottom: 20, color: '#fff' }}>快捷入口</Title>
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            {quickActions.map((action, index) => (
              <motion.div
                key={action.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <Link href={action.href}>
                  <motion.div
                    whileHover={{ x: 8, backgroundColor: 'rgba(255, 255, 255, 0.15)' }}
                    transition={{ duration: 0.3 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '20px 24px',
                      borderRadius: 16,
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      cursor: 'pointer',
                      gap: 16,
                    }}
                  >
                    <div style={{
                      padding: 14,
                      borderRadius: 14,
                      background: `linear-gradient(135deg, ${action.color.includes('pink') ? 'rgba(236, 72, 153' : action.color.includes('indigo') ? 'rgba(99, 102, 241' : 'rgba(245, 158, 11'}-0.3) 0%, ${action.color.includes('pink') ? 'rgba(244, 63, 94' : action.color.includes('indigo') ? 'rgba(139, 92, 246' : 'rgba(251, 146, 60'}-0.2) 100%)`,
                      border: `1px solid ${action.color.includes('pink') ? 'rgba(236, 72, 153, 0.3)' : action.color.includes('indigo') ? 'rgba(99, 102, 241, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`,
                    }}>
                      <span style={{ color: action.color.includes('pink') ? '#f472b6' : action.color.includes('indigo') ? '#a5b4fc' : '#fcd34d' }}>
                        {action.icon}
                      </span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <Text strong style={{ color: '#fff', fontSize: 18 }}>{action.label}</Text>
                      <br />
                      <Text className="text-gray-400">{action.desc}</Text>
                    </div>
                    <ArrowRightOutlined style={{ fontSize: 20, color: '#6b7280' }} />
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </Space>
        </AntCard>
      </motion.div>

      {/* 隐藏的音频元素 */}
    </motion.div>
  )
}

function TrendingUpIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M23 6L13.5 15.5L8.5 10.5L1 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M17 6H23V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
