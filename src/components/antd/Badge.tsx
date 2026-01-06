'use client'

import React from 'react'
import { Badge, Tag as AntTag, Space } from 'antd'
import type { TagProps } from 'antd'

interface BadgeProps {
  count?: number
  status?: 'success' | 'processing' | 'error' | 'default' | 'warning'
  children?: React.ReactNode
}

export { Badge, Space }

export function StatusBadge({ count, status, children }: BadgeProps) {
  return (
    <Badge
      count={count}
      status={status}
      style={{
        backgroundColor: status === 'processing' ? '#6366f1' : undefined,
      }}
    >
      {children}
    </Badge>
  )
}

interface TagProps {
  children: React.ReactNode
  color?: string
  closable?: boolean
  onClose?: () => void
}

export function Tag({ children, color = 'default', closable, onClose }: TagProps) {
  const colorMap: Record<string, string> = {
    default: 'default',
    primary: 'blue',
    success: 'green',
    warning: 'gold',
    danger: 'red',
    indigo: 'magenta',
    purple: 'purple',
  }

  return (
    <AntTag
      color={colorMap[color] || color}
      closable={closable}
      onClose={onClose}
      className="rounded-lg px-3 py-1 text-sm"
    >
      {children}
    </AntTag>
  )
}

interface MoodTagProps {
  mood: number
  label: string
}

export function MoodTag({ mood, label }: MoodTagProps) {
  const getMoodColor = (m: number) => {
    if (m >= 8) return { bg: 'rgba(16, 185, 129, 0.2)', text: '#6ee7b7', color: 'success' }
    if (m >= 6) return { bg: 'rgba(59, 130, 246, 0.2)', text: '#93c5fd', color: 'processing' }
    if (m >= 4) return { bg: 'rgba(245, 158, 11, 0.2)', text: '#fcd34d', color: 'warning' }
    return { bg: 'rgba(239, 68, 68, 0.2)', text: '#fca5a5', color: 'error' }
  }

  const moodColor = getMoodColor(mood)

  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
      style={{
        backgroundColor: moodColor.bg,
        color: moodColor.text,
      }}
    >
      {label} ({mood})
    </span>
  )
}
