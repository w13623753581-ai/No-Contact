'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Flex, Typography, Button, Slider, Input, Space, Alert, Spin } from 'antd'
import { 
  SoundOutlined, 
  WarningOutlined, 
  AlertOutlined, 
  ClockCircleOutlined,
  CheckOutlined,
  PictureOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { Card as AntCard, Button as AntButton, Input as AntInput } from '@/components/antd'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'

// Fix: Button component usage should use AntButton (imported as AntButton from '@/components/antd')

const { Title, Text, Paragraph } = Typography

export default function EmergencyPage() {
  const { hurts, callLLM, callTTS, recordImpulse, userData, callImage } = useApp()
  const [warning, setWarning] = useState('')
  const [loading, setLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState('')
  const currentSegmentRef = useRef(0)
  const isStoppedRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [lockTime, setLockTime] = useState(30 * 60)
  const [isLocked, setIsLocked] = useState(false)
  const [impulseTrigger, setImpulseTrigger] = useState('')
  const [impulseIntensity, setImpulseIntensity] = useState(5)
  const [healingImage, setHealingImage] = useState<string | null>(null)

  useEffect(() => {
    generateWarning()
  }, [])

  useEffect(() => {
    if (!isLocked) return
    
    const timer = setInterval(() => {
      setLockTime(prev => {
        if (prev <= 1) {
          setIsLocked(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    return () => clearInterval(timer)
  }, [isLocked])

  const generateWarning = async () => {
    setLoading(true)
    try {
      const result = await callLLM('emergency', {})
      setWarning(result.content)
    } catch (error) {
      setWarning(`紧急警告！现在不是联系她的时候。\n\n记住那些伤害：\n${hurts.map(h => `• ${h.description}`).join('\n')}\n\n她诬告你时想过你的痛苦吗？她会让你差点坐牢！这是爱吗？这是控制！必须结束！现在就删除她的联系方式。`)
    } finally {
      setLoading(false)
    }
  }

  const generateHealingImage = async () => {
    try {
      const result = await callImage('emergency', {})
      setHealingImage(result.imageUrl)
    } catch (error) {
      console.error('Image generation failed:', error)
    }
  }

  const playWarning = async () => {
    if (!warning) return
    
    const textToPlay = warning.replace(/<[^>]*>/g, '').trim()
    console.log('[Emergency] warning length:', textToPlay.length)
    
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
    
    console.log('[Emergency] Total segments:', segments.length)
    
    currentSegmentRef.current = 0
    
    const playNextSegment = async (index: number) => {
      if (isStoppedRef.current || index >= segments.length) {
        setIsPlaying(false)
        setPlayProgress('')
        return
      }
      
      setPlayProgress(`正在播放第 ${index + 1}/${segments.length} 段`)
      console.log('[Emergency] Playing segment', index + 1, 'of', segments.length)
      
      try {
        const result = await callTTS(segments[index])
        console.log('[Emergency] Got audio URL')
        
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
          console.log('[Emergency] Segment ended, playing next...')
          playNextSegment(index + 1)
        }
        
        audio.onerror = () => {
          console.error('[Emergency] Audio error:', audio.error)
          playNextSegment(index + 1)
        }
        
        await audio.play()
        console.log('[Emergency] Audio playing...')
      } catch (error) {
        console.error('[Emergency] Segment error:', error)
        playNextSegment(index + 1)
      }
    }
    
    playNextSegment(0)
  }

  useEffect(() => {
    let audio = document.getElementById('emergency-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'emergency-audio'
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
    let audio = document.getElementById('emergency-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'emergency-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  const enableLock = () => {
    setIsLocked(true)
    setLockTime(30 * 60)
    recordImpulse({ trigger: impulseTrigger || '冲动想联系', intensity: impulseIntensity })
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // 锁定状态下的全屏界面
  if (isLocked) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          background: 'linear-gradient(135deg, #991b1b 0%, #7f1d1d 50%, #450a0a 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', maxWidth: 600, width: '100%' }}
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              marginBottom: 24,
            }}
          >
            <WarningOutlined style={{ fontSize: 80, color: '#fbbf24' }} />
          </motion.div>
          
          <Title level={1} style={{ color: '#fff', marginBottom: 16 }}>紧急锁定中</Title>
          
          <motion.div
            key={lockTime}
            initial={{ scale: 0.9, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              fontSize: 80,
              fontWeight: 800,
              fontFamily: 'monospace',
              color: '#fff',
              letterSpacing: 8,
              marginBottom: 16,
              textShadow: '0 0 40px rgba(251, 191, 36, 0.5)',
            }}
          >
            {formatTime(lockTime)}
          </motion.div>
          
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18 }}>冷静下来，深呼吸</Text>

          {/* 伤害历史卡片 */}
          <AntCard
            style={{
              marginTop: 32,
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(251, 191, 36, 0.3)',
            }}
          >
            <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
              <ExclamationCircleOutlined style={{ fontSize: 24, color: '#fbbf24' }} />
              <Title level={4} style={{ margin: 0, color: '#fff' }}>记住这些伤害</Title>
            </Flex>
            <div style={{ 
              maxHeight: 300, 
              overflowY: 'auto',
              paddingRight: 8,
            }}>
              {hurts.map((hurt, idx) => (
                <motion.div
                  key={hurt.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  style={{
                    padding: '16px',
                    borderRadius: 12,
                    background: 'rgba(255, 255, 255, 0.1)',
                    marginBottom: 12,
                  }}
                >
                  <Flex align="flex-start" gap={12}>
                    <Text strong style={{ color: '#fbbf24', fontSize: 18 }}>{idx + 1}.</Text>
                    <div style={{ flex: 1 }}>
                      <Text style={{ color: '#fff', fontSize: 15 }}>{hurt.description}</Text>
                      <Flex gap={8} style={{ marginTop: 12 }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 20,
                          background: 'rgba(99, 102, 241, 0.3)',
                          color: '#a5b4fc',
                          fontSize: 12,
                        }}>
                          {hurt.type}
                        </span>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 20,
                          background: 'rgba(239, 68, 68, 0.3)',
                          color: '#fca5a5',
                          fontSize: 12,
                        }}>
                          严重: {hurt.severity}/10
                        </span>
                      </Flex>
                    </div>
                  </Flex>
                </motion.div>
              ))}
            </div>
          </AntCard>

          {/* 治愈画面 */}
          {healingImage && (
            <AntCard style={{ marginTop: 16 }}>
              <img 
                src={healingImage} 
                alt="治愈图像" 
                style={{ 
                  width: '100%', 
                  borderRadius: 12,
                }}
              />
            </AntCard>
          )}

          <AntButton
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => setIsLocked(false)}
            style={{
              marginTop: 24,
              height: 56,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              border: 'none',
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            我清醒了（解除锁定）
          </AntButton>
        </motion.div>
      </motion.div>
    )
  }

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
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 8px 32px rgba(239, 68, 68, 0.4)',
            }}
          >
            <WarningOutlined style={{ fontSize: 36, color: '#fff' }} />
          </motion.div>
          <Title level={2} style={{ margin: 0, color: '#fff' }}>紧急模式</Title>
          <Text style={{ color: '#9ca3af', marginTop: 8 }}>当你冲动想联系她时，立即启用</Text>
        </Flex>
      </AntCard>

      {loading ? (
        <AntCard>
          <Flex vertical align="center" justify="center" style={{ padding: '60px 20px' }}>
            <Spin size="large" />
            <Text style={{ color: '#9ca3af', marginTop: 16 }}>AI生成中...</Text>
          </Flex>
        </AntCard>
      ) : (
        <>
          {/* 紧急警告 */}
          <AntCard
            style={{
              marginBottom: 24,
              border: '1px solid rgba(239, 68, 68, 0.4)',
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.1) 100%)',
            }}
          >
            <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
              <Flex align="center" gap={12}>
                <div style={{
                  padding: 10,
                  borderRadius: 10,
                  background: 'rgba(245, 158, 11, 0.3)',
                }}>
                  <AlertOutlined style={{ fontSize: 20, color: '#fbbf24' }} />
                </div>
                <Title level={4} style={{ margin: 0, color: '#fff' }}>紧急警告</Title>
              </Flex>
              <Button
                type="text"
                icon={<SoundOutlined />}
                onClick={playWarning}
                style={{ color: '#9ca3af' }}
              >
                播放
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
              <MarkdownRenderer content={warning} />
            </div>
          </AntCard>

          {/* 治愈画面 */}
          {healingImage && (
            <AntCard style={{ marginBottom: 24 }}>
              <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
                <div style={{
                  padding: 10,
                  borderRadius: 10,
                  background: 'rgba(16, 185, 129, 0.2)',
                }}>
                  <PictureOutlined style={{ fontSize: 20, color: '#34d399' }} />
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

          {/* 伤害历史 */}
          <AntCard style={{ marginBottom: 24 }}>
            <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
              <div style={{
                padding: 10,
                borderRadius: 10,
                background: 'rgba(239, 68, 68, 0.2)',
              }}>
                <WarningOutlined style={{ fontSize: 20, color: '#f87171' }} />
              </div>
              <Title level={4} style={{ margin: 0, color: '#fff' }}>你的伤害历史</Title>
            </Flex>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              {hurts.map((hurt, idx) => (
                <motion.div
                  key={hurt.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  style={{
                    padding: '16px',
                    borderRadius: 12,
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <Flex align="flex-start" gap={12}>
                    <Text strong style={{ color: '#f87171', fontSize: 18 }}>{idx + 1}.</Text>
                    <div style={{ flex: 1 }}>
                      <Text style={{ color: '#e5e7eb', fontSize: 15 }}>{hurt.description}</Text>
                      <Flex gap={8} style={{ marginTop: 12 }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 20,
                          background: 'rgba(99, 102, 241, 0.3)',
                          color: '#a5b4fc',
                          fontSize: 12,
                        }}>
                          {hurt.type}
                        </span>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: 20,
                          background: 'rgba(245, 158, 11, 0.3)',
                          color: '#fcd34d',
                          fontSize: 12,
                        }}>
                          严重程度: {hurt.severity}/10
                        </span>
                      </Flex>
                    </div>
                  </Flex>
                </motion.div>
              ))}
            </Space>
          </AntCard>

          {/* 记录冲动 */}
          <AntCard style={{ marginBottom: 24 }}>
            <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
              <div style={{
                padding: 10,
                borderRadius: 10,
                background: 'rgba(245, 158, 11, 0.2)',
              }}>
                <ClockCircleOutlined style={{ fontSize: 20, color: '#fbbf24' }} />
              </div>
              <Title level={4} style={{ margin: 0, color: '#fff' }}>记录冲动</Title>
            </Flex>
            <Flex vertical gap={20}>
              <AntInput
                label="触发因素"
                value={impulseTrigger}
                onChange={(e) => setImpulseTrigger(e.target.value)}
                placeholder="例如：深夜孤独、看到她的动态..."
              />
              <div>
                <Flex justify="space-between" align="center" style={{ marginBottom: 8 }}>
                  <Text style={{ color: '#9ca3af' }}>冲动强度</Text>
                  <Text strong style={{ color: '#fbbf24', fontSize: 18 }}>{impulseIntensity}/10</Text>
                </Flex>
                <Slider
                  min={1}
                  max={10}
                  value={impulseIntensity}
                  onChange={(val) => setImpulseIntensity(val)}
                  styles={{
                    track: { background: '#f59e0b' },
                    rail: { background: 'rgba(255, 255, 255, 0.1)' },
                  }}
                />
              </div>
            </Flex>
          </AntCard>

          {/* 启用锁定按钮 */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <AntButton
              type="primary"
              danger
              icon={<ClockCircleOutlined />}
              onClick={enableLock}
              style={{
                width: '100%',
                height: 56,
                borderRadius: 16,
                fontSize: 18,
                fontWeight: 600,
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                border: 'none',
              }}
            >
              启用30分钟锁定
            </AntButton>
          </motion.div>

          <Alert
            message={
              <Text style={{ color: '#9ca3af', fontSize: 14 }}>
                启用后屏幕将变成红色，30分钟内无法退出
              </Text>
            }
            type="warning"
            showIcon={false}
            style={{
              background: 'transparent',
              border: 'none',
              marginTop: 16,
              textAlign: 'center',
            }}
          />
        </>
      )}

    </motion.div>
  )
}
