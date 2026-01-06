'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Flex, Typography, Button, Card, Input, Space, Alert, Spin, Tooltip, Badge } from 'antd'
import { 
  ThunderboltOutlined, 
  SoundOutlined, 
  StarOutlined, 
  HeartOutlined,
  PictureOutlined,
  RocketOutlined,
  CloseOutlined,
  HistoryOutlined,
  DeleteOutlined,
  SyncOutlined
} from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { Card as AntCard, Button as AntButton } from '@/components/antd'
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer'
import { 
  ConversationMessage,
  calculateContextTokens,
  shouldSummarize,
  summarizeConversation,
  buildContextPrompt,
  hasContext
} from '@/lib/context-manager'

const { Title, Text } = Typography
const { TextArea: AntTextArea } = Input

export default function FantasyPage() {
  const { hurts, callLLM, callTTS, callImage } = useApp()
  const [fantasy, setFantasy] = useState('')
  const [rebuttal, setRebuttal] = useState('')
  const [loading, setLoading] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState('')
  const currentSegmentRef = useRef(0)
  const isStoppedRef = useRef(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [healingImage, setHealingImage] = useState<string | null>(null)
  const [imageLoading, setImageLoading] = useState(false)
  
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([])
  const [contextSummary, setContextSummary] = useState<string | null>(null)
  const [contextTokens, setContextTokens] = useState(0)
  const [isSummarizing, setIsSummarizing] = useState(false)

  const breakFantasy = async () => {
    if (!fantasy.trim()) return
    
    setLoading(true)
    setRebuttal('')
    setHealingImage(null)
    
    try {
      const hurtsList = hurts.map(h => `• ${h.description} (严重: ${h.severity}/10)`).join('\n')
      
      let currentSummary = contextSummary
      let historyToUse = [...conversationHistory]
      
      const needSummarize = shouldSummarize({
        history: conversationHistory,
        summary: contextSummary,
        totalTokens: contextTokens
      })
      
      if (needSummarize && conversationHistory.length > 0) {
        setIsSummarizing(true)
        currentSummary = await summarizeConversation(conversationHistory, callLLM)
        setContextSummary(currentSummary)
        setConversationHistory([])
        historyToUse = []
        setIsSummarizing(false)
      }
      
      const promptWithContext = buildContextPrompt(
        fantasy,
        currentSummary,
        historyToUse,
        hurtsList
      )
      
      const sendContext = hasContext(currentSummary, historyToUse)
      
      const result = await callLLM('break-fantasy', { 
        fantasy,
        context: sendContext ? promptWithContext : undefined,
        hasSummary: sendContext
      })
      
      setRebuttal(result.content)
      
      const newHistory: ConversationMessage[] = [
        ...historyToUse,
        { role: 'user', content: fantasy, timestamp: Date.now() },
        { role: 'assistant', content: result.content, timestamp: Date.now() }
      ]
      setConversationHistory(newHistory)
      
      const newTokens = calculateContextTokens(currentSummary, newHistory)
      setContextTokens(newTokens)
      
      generateHealingImage()
    } catch (error) {
      setRebuttal('生成失败，请重试')
    } finally {
      setLoading(false)
    }
  }
  
  const clearContext = () => {
    setConversationHistory([])
    setContextSummary(null)
    setContextTokens(0)
  }

  const generateHealingImage = async () => {
    setImageLoading(true)
    try {
      const result = await callImage('motivation', { days: 0 })
      setHealingImage(result.imageUrl)
    } catch (error) {
      console.error('Image generation failed:', error)
    } finally {
      setImageLoading(false)
    }
  }

  const playRebuttal = async () => {
    if (!rebuttal) return
    
    const textToPlay = rebuttal.replace(/<[^>]*>/g, '').trim()
    console.log('[Fantasy] rebuttal length:', textToPlay.length)
    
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
    
    console.log('[Fantasy] Total segments:', segments.length)
    
    currentSegmentRef.current = 0
    
    const playNextSegment = async (index: number) => {
      if (isStoppedRef.current || index >= segments.length) {
        setIsPlaying(false)
        setPlayProgress('')
        return
      }
      
      setPlayProgress(`正在播放第 ${index + 1}/${segments.length} 段`)
      console.log('[Fantasy] Playing segment', index + 1, 'of', segments.length)
      
      try {
        const result = await callTTS(segments[index])
        console.log('[Fantasy] Got audio URL')
        
        if (isStoppedRef.current) {
          setIsPlaying(false)
          setPlayProgress('')
          return
        }
        
        if (!audioRef.current) {
          audioRef.current = new Audio()
          console.log('[Fantasy] Created new Audio object')
        }
        
        const audio = audioRef.current
        audio.src = result.audioUrl
        console.log('[Fantasy] Audio src set to:', result.audioUrl.substring(0, 80) + '...')
        
        audio.onended = () => {
          console.log('[Fantasy] Segment ended, playing next...')
          playNextSegment(index + 1)
        }
        
        audio.onerror = () => {
          console.error('[Fantasy] Audio error:', audio.error, 'code:', audio.error?.code)
          playNextSegment(index + 1)
        }
        
        audio.oncanplaythrough = () => {
          console.log('[Fantasy] Audio can play through')
        }
        
        try {
          const playPromise = audio.play()
          if (playPromise !== undefined) {
            playPromise.then(() => {
              console.log('[Fantasy] Audio play() succeeded, duration:', audio.duration)
            }).catch((err) => {
              console.error('[Fantasy] Audio play() rejected:', err)
            })
          }
        } catch (err) {
          console.error('[Fantasy] Audio play() threw error:', err)
        }
      } catch (error) {
        console.error('[Fantasy] Segment error:', error)
        playNextSegment(index + 1)
      }
    }
    
    playNextSegment(0)
  }

  useEffect(() => {
    let audio = document.getElementById('fantasy-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'fantasy-audio'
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
    let audio = document.getElementById('fantasy-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'fantasy-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  const quickFantasies = [
    "也许她现在后悔了/会改",
    "我们还有可能，来日方长",
    "最后一次见面/做完未尽之事就能结束",
    "她受苦了，我是她的救赎",
    "激烈感情就是真爱"
  ]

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
              background: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 8px 32px rgba(236, 72, 153, 0.4)',
            }}
          >
            <HeartOutlined style={{ fontSize: 36, color: '#fff' }} />
          </motion.div>
          <Title level={2} style={{ margin: 0, color: '#fff' }}>幻想击碎器</Title>
          <Text style={{ color: '#9ca3af', marginTop: 8 }}>输入你的幻想，让AI用事实击碎它</Text>
        </Flex>
      </AntCard>

      {/* 上下文状态 */}
      {(conversationHistory.length > 0 || contextSummary) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 24 }}
        >
          <AntCard
            style={{
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
            }}
          >
            <Flex justify="space-between" align="center">
              <Flex align="center" gap={12}>
                <Badge 
                  status={isSummarizing ? 'processing' : (contextSummary ? 'success' : 'default')}
                  style={{ marginLeft: 8 }}
                />
                <div>
                  <Text strong style={{ color: '#fff', fontSize: 14 }}>
                    对话上下文
                  </Text>
                  <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
                    {contextSummary ? (
                      <Flex align="center" gap={8}>
                        <SyncOutlined style={{ color: '#10b981' }} />
                        <span>已总结 {conversationHistory.length + (conversationHistory.length > 0 && contextSummary ? 2 : 0)} 轮对话</span>
                      </Flex>
                    ) : (
                      <span>{conversationHistory.length / 2} 轮对话</span>
                    )}
                    <span style={{ marginLeft: 12, opacity: 0.7 }}>
                      (~{contextTokens} tokens)
                    </span>
                  </div>
                </div>
              </Flex>
              <Tooltip title="清除上下文">
                <Button
                  type="text"
                  icon={<DeleteOutlined />}
                  onClick={clearContext}
                  style={{ color: '#9ca3af' }}
                >
                  清除
                </Button>
              </Tooltip>
            </Flex>
            
            {isSummarizing && (
              <Flex align="center" gap={8} style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(99, 102, 241, 0.2)', borderRadius: 8 }}>
                <Spin size="small" />
                <Text style={{ color: '#a5b4fc', fontSize: 13 }}>正在总结上下文...</Text>
              </Flex>
            )}
            
            {contextSummary && !isSummarizing && (
              <div style={{ 
                marginTop: 12, 
                padding: '12px 16px', 
                background: 'rgba(0, 0, 0, 0.2)', 
                borderRadius: 8,
                fontSize: 13,
                color: '#d1d5db',
                lineHeight: 1.6
              }}>
                <Text strong style={{ color: '#10b981', fontSize: 12 }}>📋 总结：</Text>
                <div style={{ marginTop: 4 }}>{contextSummary}</div>
              </div>
            )}
          </AntCard>
        </motion.div>
      )}

      {/* 输入区域 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex vertical gap={16}>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>你的幻想</Title>
          <AntTextArea
            value={fantasy}
            onChange={(e) => setFantasy(e.target.value)}
            placeholder="例如：也许她现在后悔了，她会改..."
            rows={4}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 12,
              color: '#fff',
              fontSize: 16,
              padding: 16,
            }}
          />
          <AntButton
            type="primary"
            icon={<RocketOutlined />}
            onClick={breakFantasy}
            disabled={loading || !fantasy.trim()}
            loading={loading}
            style={{
              height: 48,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              border: 'none',
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            击碎幻想
          </AntButton>
        </Flex>
      </AntCard>

      {/* AI 反驳结果 */}
      <AnimatePresence mode="wait">
        {rebuttal && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{ marginBottom: 24 }}
          >
            <AntCard
              style={{
                border: '1px solid rgba(99, 102, 241, 0.4)',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%)',
              }}
            >
              <Flex justify="space-between" align="center" style={{ marginBottom: 16 }}>
                <Flex align="center" gap={12}>
                  <div style={{
                    padding: 10,
                    borderRadius: 10,
                    background: 'rgba(99, 102, 241, 0.3)',
                  }}>
                    <StarOutlined style={{ fontSize: 20, color: '#a5b4fc' }} />
                  </div>
                  <Title level={4} style={{ margin: 0, color: '#fff' }}>AI 反驳</Title>
                </Flex>
                <Tooltip title="播放语音">
                  <Button
                    type="text"
                    icon={isPlaying ? <SoundOutlined style={{ color: '#10b981' }} /> : <SoundOutlined />}
                    onClick={playRebuttal}
                    style={{ color: isPlaying ? '#10b981' : '#9ca3af' }}
                  >
                    {isPlaying ? '播放中...' : '播放'}
                  </Button>
                </Tooltip>
              </Flex>
              {playProgress && (
                <div style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: 'rgba(16, 185, 129, 0.2)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  marginBottom: 16,
                  color: '#10b981',
                  fontSize: 13,
                  textAlign: 'center',
                }}>
                  {playProgress}
                </div>
              )}
              <div style={{ 
                color: '#e5e7eb', 
                lineHeight: 1.8, 
                fontSize: 16,
                padding: 16,
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: 12,
              }}>
                <MarkdownRenderer content={rebuttal} />
              </div>
            </AntCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 治愈画面 */}
      <AnimatePresence mode="wait">
        {healingImage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{ marginBottom: 24 }}
          >
            <AntCard>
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* 生成中状态 */}
      <AnimatePresence mode="wait">
        {imageLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ marginBottom: 24 }}
          >
            <AntCard>
              <Flex vertical align="center" justify="center" style={{ padding: '60px 20px' }}>
                <Spin size="large" />
                <Text style={{ color: '#9ca3af', marginTop: 16 }}>生成治愈图像中...</Text>
              </Flex>
            </AntCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 常见幻想模式 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
          <div style={{
            padding: 10,
            borderRadius: 10,
            background: 'rgba(245, 158, 11, 0.2)',
          }}>
            <ThunderboltOutlined style={{ fontSize: 20, color: '#fbbf24' }} />
          </div>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>常见幻想模式</Title>
        </Flex>
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          {quickFantasies.map((pattern, idx) => (
            <motion.div
              key={idx}
              whileHover={{ x: 8, backgroundColor: 'rgba(255, 255, 255, 0.12)' }}
              transition={{ duration: 0.2 }}
              onClick={() => setFantasy(pattern)}
              style={{
                padding: '16px 20px',
                borderRadius: 12,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer',
                color: '#d1d5db',
                fontSize: 15,
                transition: 'all 0.2s ease',
              }}
            >
              {pattern}
            </motion.div>
          ))}
        </Space>
      </AntCard>

      {/* 提示卡片 */}
      <Alert
        message={
          <Flex align="flex-start" gap={12}>
            <StarOutlined style={{ fontSize: 20, color: '#10b981', marginTop: 2 }} />
            <div>
              <Text strong style={{ color: '#fff', fontSize: 15 }}>提示</Text>
              <br />
              <Text style={{ color: '#9ca3af', fontSize: 14 }}>
                当你产生幻想时，立即来这里输入，AI会用你真实的伤害历史来击碎这些幻想。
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

      {/* 隐藏的音频元素 */}
    </motion.div>
  )
}
