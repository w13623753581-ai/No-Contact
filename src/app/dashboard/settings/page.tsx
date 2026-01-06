'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Flex, Typography, Row, Col, Switch, Space, Alert, Input, Divider, Button } from 'antd'
import { 
  SettingOutlined, 
  BellOutlined, 
  SoundOutlined, 
  ShieldOutlined,
  ReloadOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  SafetyOutlined
} from '@ant-design/icons'
import { motion } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { Card as AntCard, Button as AntButton } from '@/components/antd'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

export default function SettingsPage() {
  const { userData, resetStartDate, callTTS } = useApp()
  const [reminderTimes, setReminderTimes] = useState(['22:00', '02:00'])
  const [enableVoice, setEnableVoice] = useState(true)
  const [enablePush, setEnablePush] = useState(true)
  const [strictMode, setStrictMode] = useState(true)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [testText, setTestText] = useState('你好，这是语音测试。')

  const handleReset = () => {
    if (showResetConfirm) {
      resetStartDate()
      setShowResetConfirm(false)
      alert('断联计数器已重置，从今天开始！')
    } else {
      setShowResetConfirm(true)
    }
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '未知'
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const playTestVoice = async () => {
    console.log('[Settings] playTestVoice called')
    console.log('[Settings] testText:', testText)
    console.log('[Settings] testText length:', testText.length)
    console.log('[Settings] isPlaying:', isPlaying)
    
    if (!testText.trim()) {
      console.log('[Settings] testText is empty, returning')
      return
    }
    
    if (testText.length > 500) {
      alert('文本太长，请少于500字符')
      return
    }
    
    let audio = document.getElementById('settings-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'settings-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (isPlaying && audio) {
      console.log('[Settings] Stopping current playback')
      audio.pause()
      audio.currentTime = 0
      setIsPlaying(false)
      return
    }
    
    try {
      console.log('[Settings] Calling callTTS with text:', testText.substring(0, 50) + '...')
      const result = await callTTS(testText)
      console.log('[Settings] TTS result received, audioUrl length:', result.audioUrl.length)
      setAudioUrl(result.audioUrl)
    } catch (error) {
      console.error('[Settings] 语音播放失败:', error)
    }
  }

  useEffect(() => {
    let audio = document.getElementById('settings-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'settings-audio'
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
    let audio = document.getElementById('settings-audio') as HTMLAudioElement
    if (!audio) {
      audio = document.createElement('audio')
      audio.id = 'settings-audio'
      audio.className = 'hidden'
      document.body.appendChild(audio)
    }
    
    if (audio) {
      const handleEnded = () => setIsPlaying(false)
      audio.addEventListener('ended', handleEnded)
      return () => audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  const SettingItem = ({ 
    title, 
    subtitle, 
    icon, 
    iconBgColor,
    children 
  }: { 
    title: string
    subtitle?: string
    icon: React.ReactNode
    iconBgColor: string
    children: React.ReactNode
  }) => (
    <AntCard style={{ marginBottom: 16 }}>
      <Flex align="flex-start" gap={16}>
        <div style={{
          padding: 12,
          borderRadius: 12,
          background: iconBgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <Text strong style={{ color: '#fff', fontSize: 16 }}>{title}</Text>
          {subtitle && (
            <Text style={{ color: '#9ca3af', fontSize: 13, display: 'block', marginTop: 4 }}>
              {subtitle}
            </Text>
          )}
          <div style={{ marginTop: 16 }}>
            {children}
          </div>
        </div>
      </Flex>
    </AntCard>
  )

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
              background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 8px 32px rgba(107, 114, 128, 0.4)',
            }}
          >
            <SettingOutlined style={{ fontSize: 36, color: '#fff' }} />
          </motion.div>
          <Title level={2} style={{ margin: 0, color: '#fff' }}>设置</Title>
          <Text style={{ color: '#9ca3af', marginTop: 8 }}>自定义你的断联守护者</Text>
        </Flex>
      </AntCard>

      {/* 提醒设置 */}
      <SettingItem
        title="提醒时间"
        subtitle="建议设置在容易冲动的时间段"
        icon={<BellOutlined style={{ fontSize: 22, color: '#34d399' }} />}
        iconBgColor="rgba(16, 185, 129, 0.2)"
      >
        <Flex gap={8} wrap>
          {reminderTimes.map((time, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 10,
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255,  255, 255, 0.1)',
              }}
            >
              <input
                type="time"
                value={time}
                onChange={(e) => {
                  const newTimes = [...reminderTimes]
                  newTimes[idx] = e.target.value
                  setReminderTimes(newTimes)
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  fontSize: 14,
                  outline: 'none',
                  width: 80,
                }}
              />
              <button
                onClick={() => {
                  const newTimes = reminderTimes.filter((_, i) => i !== idx)
                  setReminderTimes(newTimes)
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#f87171',
                  cursor: 'pointer',
                  fontSize: 16,
                  padding: 0,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => setReminderTimes([...reminderTimes, '12:00'])}
            style={{
              padding: '8px 16px',
              borderRadius: 10,
              background: 'rgba(99, 102, 241, 0.2)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              color: '#a5b4fc',
              cursor: 'pointer',
              fontSize: 14,
              transition: 'all 0.2s ease',
            }}
          >
            + 添加
          </button>
        </Flex>
      </SettingItem>

      {/* 通知设置 */}
      <SettingItem
        title="通知设置"
        subtitle="控制应用的通知方式"
        icon={<SoundOutlined style={{ fontSize: 22, color: '#60a5fa' }} />}
        iconBgColor="rgba(96, 165, 250, 0.2)"
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Flex 
            justify="space-between" 
            align="center"
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
            }}
          >
            <div>
              <Text style={{ color: '#e5e7eb', fontSize: 15 }}>启用语音播报</Text>
              <br />
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>自动朗读提醒内容</Text>
            </div>
            <Switch
              checked={enableVoice}
              onChange={(e) => setEnableVoice(e)}
              style={{
                background: enableVoice ? '#6366f1' : '#4b5563',
              }}
            />
          </Flex>
          
          <Flex 
            justify="space-between" 
            align="center"
            style={{
              padding: '12px 16px',
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.08)',
              cursor: 'pointer',
            }}
          >
            <div>
              <Text style={{ color: '#e5e7eb', fontSize: 15 }}>浏览器推送通知</Text>
              <br />
              <Text style={{ color: '#9ca3af', fontSize: 12 }}>即使页面关闭也能收到提醒</Text>
            </div>
            <Switch
              checked={enablePush}
              onChange={(e) => setEnablePush(e)}
              style={{
                background: enablePush ? '#6366f1' : '#4b5563',
              }}
            />
          </Flex>
        </Space>
      </SettingItem>

      {/* 模式设置 */}
      <SettingItem
        title="模式设置"
        subtitle="调整应用的行为模式"
        icon={<SafetyOutlined style={{ fontSize: 22, color: '#f87171' }} />}
        iconBgColor="rgba(248, 113, 113, 0.2)"
      >
        <Flex 
          justify="space-between" 
          align="center"
          style={{
            padding: '16px',
            borderRadius: 12,
            background: 'rgba(255, 255, 255, 0.08)',
          }}
        >
          <div>
            <Flex align="center" gap={8}>
              <Text style={{ color: '#e5e7eb', fontSize: 15 }}>严格模式</Text>
              <span style={{
                padding: '4px 10px',
                borderRadius: 20,
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                fontSize: 12,
                fontWeight: 500,
              }}>
                推荐
              </span>
            </Flex>
            <Text style={{ color: '#9ca3af', fontSize: 12, display: 'block', marginTop: 4 }}>
              更严厉的提醒和警告，帮助你更好地保持断联
            </Text>
          </div>
          <Switch
            checked={strictMode}
            onChange={(e) => setStrictMode(e)}
            style={{
              background: strictMode ? '#ef4444' : '#4b5563',
            }}
          />
        </Flex>
      </SettingItem>

      {/* 语音测试 */}
      <SettingItem
        title="语音测试"
        subtitle="测试语音播报功能是否正常"
        icon={<SoundOutlined style={{ fontSize: 22, color: '#a78bfa' }} />}
        iconBgColor="rgba(167, 139, 250, 0.2)"
      >
        <Flex vertical gap={12}>
          <TextArea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="输入要测试的文字..."
            rows={2}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 12,
              color: '#fff',
              fontSize: 14,
              padding: 12,
              resize: 'vertical',
            }}
          />
          <Button
            icon={isPlaying ? <SoundOutlined style={{ color: '#10b981' }} /> : <SoundOutlined />}
            onClick={playTestVoice}
            style={{
              width: '100%',
              height: 40,
              borderRadius: 10,
              background: isPlaying 
                ? 'rgba(16, 185, 129, 0.2)'
                : 'rgba(99, 102, 241, 0.2)',
              border: isPlaying 
                ? '1px solid rgba(16, 185, 129, 0.3)'
                : '1px solid rgba(99, 102, 241, 0.3)',
              color: isPlaying ? '#10b981' : '#a5b4fc',
            }}
          >
            {isPlaying ? '播放中...' : '播放测试语音'}
          </Button>
        </Flex>
      </SettingItem>

      {/* 重置数据 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 20 }}>
          <div style={{
            padding: 10,
            borderRadius: 10,
            background: 'rgba(251, 191, 36, 0.2)',
          }}>
            <ReloadOutlined style={{ fontSize: 20, color: '#fbbf24' }} />
          </div>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>重置数据</Title>
        </Flex>
        
        <div style={{
          padding: 20,
          borderRadius: 12,
          background: 'rgba(251, 191, 36, 0.1)',
          border: '1px solid rgba(251, 191, 36, 0.2)',
          marginBottom: 16,
        }}>
          <Flex justify="space-between" align="center">
            <div>
              <Text style={{ color: '#e5e7eb', fontSize: 15 }}>当前断联天数</Text>
              <Title level={3} style={{ margin: '8px 0 0', color: '#f87171' }}>
                {userData?.daysNoContact || 0}天
              </Title>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Text style={{ color: '#9ca3af', fontSize: 13 }}>开始日期</Text>
              <Text style={{ color: '#e5e7eb', fontSize: 15, display: 'block' }}>
                {formatDate(userData?.startDate)}
              </Text>
            </div>
          </Flex>
        </div>

        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          <AntButton
            danger
            icon={<WarningOutlined />}
            onClick={handleReset}
            style={{
              width: '100%',
              height: 48,
              borderRadius: 12,
              fontSize: 16,
              fontWeight: 600,
              background: showResetConfirm 
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : 'rgba(251, 191, 36, 0.2)',
              border: showResetConfirm 
                ? 'none'
                : '1px solid rgba(251, 191, 36, 0.3)',
              color: showResetConfirm ? '#fff' : '#fbbf24',
            }}
          >
            {showResetConfirm ? '确认重置？（这将重新开始计数）' : '重置断联计数器'}
          </AntButton>
        </motion.div>
        
        {showResetConfirm && (
          <Alert
            message="此操作将重新开始断联计数，请确认是否真的要这样做"
            type="warning"
            showIcon={false}
            style={{
              marginTop: 12,
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 12,
            }}
          />
        )}
      </AntCard>

      {/* 数据管理 */}
      <AntCard style={{ marginBottom: 24 }}>
        <Flex align="center" gap={12} style={{ marginBottom: 20 }}>
          <div style={{
            padding: 10,
            borderRadius: 10,
            background: 'rgba(59, 130, 246, 0.2)',
          }}>
            <DownloadOutlined style={{ fontSize: 20, color: '#60a5fa' }} />
          </div>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>数据管理</Title>
        </Flex>
        
        <Row gutter={[12, 12]}>
          <Col xs={12}>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                style={{
                  width: '100%',
                  height: 48,
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#e5e7eb',
                  fontSize: 14,
                }}
              >
                导出数据
              </Button>
            </motion.div>
          </Col>
          <Col xs={12}>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                style={{
                  width: '100%',
                  height: 48,
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#e5e7eb',
                  fontSize: 14,
                }}
              >
                导入数据
              </Button>
            </motion.div>
          </Col>
        </Row>
      </AntCard>

      {/* 关于 */}
      <AntCard
        style={{
          background: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
        }}
      >
        <Flex align="center" gap={12} style={{ marginBottom: 16 }}>
          <CheckCircleOutlined style={{ fontSize: 20, color: '#a5b4fc' }} />
          <Text strong style={{ color: '#fff', fontSize: 16 }}>关于</Text>
        </Flex>
        <Space direction="vertical" size={8} style={{ width: '100%' }}>
          <Text style={{ color: '#9ca3af', fontSize: 14 }}>
            <strong style={{ color: '#fff' }}>NoContact Guardian</strong> v1.0
          </Text>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            帮助彻底结束毒性关系，击碎幻想，强制清醒
          </Text>
          <Text style={{ color: '#6b7280', fontSize: 13 }}>
            所有数据存储在本地，保护您的隐私
          </Text>
        </Space>
      </AntCard>
    </motion.div>
  )
}
