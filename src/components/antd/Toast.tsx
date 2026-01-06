'use client'

import React from 'react'
import { message, notification, ConfigProvider } from 'antd'

interface ToastProps {
  type?: 'success' | 'error' | 'info' | 'warning'
  content: string
  duration?: number
  onClose?: () => void
}

export function showToast({ type = 'info', content, duration = 3, onClose }: ToastProps) {
  message[type](content, duration, onClose)
}

export function showNotification({
  type = 'info',
  title,
  message: msg,
  duration,
}: {
  type?: 'success' | 'error' | 'info' | 'warning'
  title: string
  message?: string
  duration?: number
}) {
  notification[type]({
    message: <span className="text-white font-semibold">{title}</span>,
    description: msg && <span className="text-gray-300">{msg}</span>,
    placement: 'topRight',
    duration,
    style: {
      background: 'rgba(31, 41, 55, 0.95)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '12px',
    },
  })
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorBgElevated: '#1f2937',
        },
      }}
    >
      {children}
    </ConfigProvider>
  )
}
