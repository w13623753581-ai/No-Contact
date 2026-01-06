'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Flex, Typography, Row, Col, Space, Modal, Alert, Spin, Button } from 'antd'
import { 
  TrophyOutlined, 
  StarOutlined, 
  CalendarOutlined, 
  GiftOutlined,
  PictureOutlined,
  CloseOutlined,
  SoundOutlined
} from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { MILESTONES } from '@/lib/config'
import { Card as AntCard, Button as AntButton, Progress as AntProgress } from '@/components/antd'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'

const { Title, Text } = Typography

export default function AchievementsPage() {
  const { userData, achievements, callLLM, callImage, callTTS } = useApp()
  const [unlocking, setUnlocking] = useState<string | null>(null)
  const [congratsMessage, setCongratsMessage] = useState('')
  const [achievementImage, setAchievementImage] = useState<string | null>(null)
  const [isAnimating, setIsAnimating] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState('')
  const currentSegmentRef = useRef(0)
  const isStoppedRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const daysNoContact = userData?.daysNoContact || 0

  useEffect(() => {
    checkNewAchievements()
  }, [daysNoContact])

  const checkNewAchievements = async () => {
    const newMilestone = MILESTONES.find(m => m.days === daysNoContact)
    
    if (newMilestone && !achievements.find(a => a.name === newMilestone.name)) {
      setUnlocking(newMilestone.name)
      
      try {
        const [msgResult, imgResult] = await Promise.all([
          callLLM('achievement-unlock', { achievementName: newMilestone.name, days: daysNoContact }),
          callImage('achievement', { name: newMilestone.name, days: daysNoContact })
        ])
        
        setCongratsMessage(msgResult.content)
        setAchievementImage(imgResult.imageUrl)
      } catch (error) {
        setCongratsMessage(`恭喜你坚持了${daysNoContact}天！你正在赢回自己的自由。记住，你值得更好的生活。`)
      }
    }
  }

  const playCongrats = async () => {
    if (!congratsMessage) return
    
    const textToPlay = congratsMessage.replace(/<[^>]*>/g, '').trim()
    console.log('[Achievements] congrats length:', textToPlay.length)
    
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
    
    console.log('[Achievements] Total segments:', segments.length)
    
    currentSegmentRef.current = 0
    
    const playNextSegment = async (index: number) => {
      if (isStoppedRef.current || index >= segments.length) {
        setIsPlaying(false)
        setPlayProgress('')
        return
      }
      
      setPlayProgress(`正在播放第 ${index + 1}/${segments.length} 段`)
      console.log('[Achievements] Playing segment', index + 1, 'of', segments.length)
      
      try {
        const result = await callTTS(segments[index])
        console.log('[Achievements] Got audio URL')
        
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
          console.log('[Achievements] Segment ended, playing next...')
          playNextSegment(index + 1)
        }
        
        audio.onerror = () => {
          console.error('[Achievements] Audio error:', audio.error)
          playNextSegment(index + 1)
        }
        
        await audio.play()
        console.log('[Achievements] Audio playing...')
      } catch (error) {
        console.error('[Achievements] Segment error:', error)
        playNextSegment(index + 1)
      }
    }
    
    playNextSegment(0)
  }

  useEffect(() => {
    let audio = document.getElementById('achievements-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'achievements-audio'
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
    let audio = document.getElementById('achievements-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'achievements-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getMonth() + 1}月${date.getDate()}日`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="page-container"
      style={{ maxWidth: 900, margin: '0 auto' }}
    >
      {/* 成就解锁弹窗 */}
      <AnimatePresence>
        {unlocking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              background: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
            }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              style={{
                maxWidth: 500,
                width: '100%',
                textAlign: 'center',
              }}
            >
              <AntCard
                style={{
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.3) 0%, rgba(251, 191, 36, 0.2) 100%)',
                  border: '2px solid rgba(245, 158, 11, 0.5)',
                }}
              >
                <motion.div
                  animate={{ 
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 1, repeat: Infinity }}
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 24px',
                    boxShadow: '0 8px 32px rgba(245, 158, 11, 0.5)',
                  }}
                >
                  <TrophyOutlined style={{ fontSize: 48, color: '#fff' }} />
                </motion.div>
                
                <Title level={2} style={{ color: '#fbbf24', marginBottom: 8 }}>成就解锁！</Title>
                <Title level={1} style={{ color: '#fff', marginBottom: 16 }}>{unlocking}</Title>
                
                <div style={{ 
                  color: '#e5e7eb', 
                  lineHeight: 1.8, 
                  fontSize: 15,
                  padding: 16,
                  background: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: 12,
                  marginBottom: 24,
                  textAlign: 'left',
                }}>
                  <MarkdownRenderer content={congratsMessage} />
                </div>
                
                {achievementImage && (
                  <motion.img
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    src={achievementImage}
                    alt={unlocking}
                    style={{
                      width: '100%',
                      height: 200,
                      objectFit: 'cover',
                      borderRadius: 12,
                      marginBottom: 24,
                    }}
                  />
                )}
                
                <Button
                  icon={isPlaying ? <SoundOutlined style={{ color: '#10b981' }} /> : <SoundOutlined />}
                  onClick={playCongrats}
                  style={{
                    width: '100%',
                    height: 44,
                    borderRadius: 12,
                    marginBottom: 12,
                    background: isPlaying 
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'rgba(255, 255, 255, 0.1)',
                    border: isPlaying 
                      ? '1px solid rgba(16, 185, 129, 0.3)'
                      : '1px solid rgba(255, 255, 255, 0.2)',
                    color: isPlaying ? '#10b981' : '#fff',
                  }}
                >
                  {isPlaying ? '播放中...' : '播放祝贺语音'}
                </Button>
                
                <AntButton
                  type="primary"
                  icon={<StarOutlined />}
                  onClick={() => setUnlocking(null)}
                  style={{
                    width: '100%',
                    height: 48,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                    border: 'none',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#000',
                  }}
                >
                  继续前进
                </AntButton>
              </AntCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 8px 32px rgba(251, 191, 36, 0.4)',
            }}
          >
            <TrophyOutlined style={{ fontSize: 36, color: '#fff' }} />
          </motion.div>
          <Title level={2} style={{ margin: 0, color: '#fff' }}>成就系统</Title>
          <Text style={{ color: '#9ca3af', marginTop: 8 }}>坚持就是胜利</Text>
        </Flex>
      </AntCard>

      {/* 统计概览 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex vertical align="center" gap={20}>
          <div style={{ textAlign: 'center' }}>
            <Title level={1} style={{ 
              margin: 0, 
              color: '#fff', 
              fontSize: 64,
              background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              {daysNoContact}天
            </Title>
            <Text style={{ color: '#9ca3af' }}>当前断联天数</Text>
          </div>
          
          <Row gutter={[16, 16]} style={{ width: '100%' }}>
            <Col xs={12}>
              <div style={{
                padding: 20,
                borderRadius: 16,
                background: 'rgba(251, 191, 36, 0.15)',
                border: '1px solid rgba(251, 191, 36, 0.2)',
                textAlign: 'center',
              }}>
                <Title level={3} style={{ margin: 0, color: '#fbbf24' }}>{achievements.length}/4</Title>
                <Text style={{ color: '#9ca3af', fontSize: 13 }}>已解锁</Text>
              </div>
            </Col>
            <Col xs={12}>
              <div style={{
                padding: 20,
                borderRadius: 16,
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.2)',
                textAlign: 'center',
              }}>
                <Title level={3} style={{ margin: 0, color: '#34d399' }}>{daysNoContact}</Title>
                <Text style={{ color: '#9ca3af', fontSize: 13 }}>最长坚持</Text>
              </div>
            </Col>
          </Row>
        </Flex>
      </AntCard>

      {/* 里程碑进度 */}
      <div style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
          <TrophyOutlined style={{ fontSize: 24, color: '#fbbf24' }} />
          <Title level={3} style={{ margin: 0, color: '#fff' }}>里程碑进度</Title>
        </Flex>
        
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          {MILESTONES.map((milestone) => {
            const isUnlocked = daysNoContact >= milestone.days
            const progress = Math.min((daysNoContact / milestone.days) * 100, 100)
            
            return (
              <motion.div
                key={milestone.days}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.01 }}
              >
                <AntCard
                  style={{
                    border: isUnlocked 
                      ? '1px solid rgba(251, 191, 36, 0.4)' 
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    background: isUnlocked 
                      ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)'
                      : undefined,
                  }}
                >
                  <Flex align="center" gap={16}>
                    <motion.div
                      animate={isUnlocked ? { 
                        rotate: [0, 10, -10, 0],
                        scale: [1, 1.1, 1]
                      } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 14,
                        background: isUnlocked 
                          ? 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
                          : 'rgba(255, 255, 255, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isUnlocked ? (
                        <StarOutlined style={{ fontSize: 28, color: '#fff' }} />
                      ) : (
                        <Text strong style={{ fontSize: 18, color: '#6b7280' }}>
                          {milestone.days}天
                        </Text>
                      )}
                    </motion.div>
                    
                    <div style={{ flex: 1 }}>
                      <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
                        <Text strong style={{ 
                          color: isUnlocked ? '#fff' : '#9ca3af', 
                          fontSize: 17 
                        }}>
                          {milestone.name}
                        </Text>
                        <span style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          background: isUnlocked 
                            ? 'rgba(16, 185, 129, 0.3)'
                            : 'rgba(255, 255, 255, 0.1)',
                          color: isUnlocked ? '#34d399' : '#9ca3af',
                          fontSize: 13,
                          fontWeight: 500,
                        }}>
                          {isUnlocked ? '已解锁' : `${daysNoContact}/${milestone.days}天`}
                        </span>
                      </Flex>
                      <AntProgress value={progress} />
                    </div>
                  </Flex>
                </AntCard>
              </motion.div>
            )
          })}
        </Space>
      </div>

      {/* 已解锁成就 */}
      {achievements.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
            <GiftOutlined style={{ fontSize: 24, color: '#fbbf24' }} />
            <Title level={3} style={{ margin: 0, color: '#fff' }}>已解锁成就</Title>
          </Flex>
          
          <Space direction="vertical" size={12} style={{ width: '100%' }}>
            {achievements.map((ach) => (
              <motion.div
                key={ach.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <AntCard
                  style={{
                    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(245, 158, 11, 0.1) 100%)',
                    border: '1px solid rgba(251, 191, 36, 0.3)',
                  }}
                >
                  <Flex align="center" gap={16}>
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <TrophyOutlined style={{ fontSize: 24, color: '#fff' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <Text strong style={{ color: '#fff', fontSize: 17 }}>{ach.name}</Text>
                      <br />
                      <Text style={{ color: '#9ca3af', fontSize: 13 }}>
                        {formatDate(ach.unlockedAt)} 解锁
                      </Text>
                    </div>
                  </Flex>
                </AntCard>
              </motion.div>
            ))}
          </Space>
        </div>
      )}

      {/* 提示卡片 */}
      <Alert
        message={
          <Flex align="flex-start" gap={12}>
            <GiftOutlined style={{ fontSize: 20, color: '#fbbf24', marginTop: 2 }} />
            <div>
              <Text strong style={{ color: '#fff', fontSize: 15 }}>小贴士</Text>
              <br />
              <Text style={{ color: '#9ca3af', fontSize: 14 }}>
                每一个里程碑都是你对自己的承诺。坚持下去，你正在赢回属于自己的人生。
              </Text>
            </div>
          </Flex>
        }
        type="warning"
        style={{
          background: 'rgba(251, 191, 36, 0.15)',
          border: '1px solid rgba(251, 191, 36, 0.3)',
          borderRadius: 16,
          padding: 20,
        }}
      />
    </motion.div>
  )
}
