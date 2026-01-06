'use client'

import React from 'react'
import { ConfigProvider, theme } from 'antd'

export default function AntdConfigProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          colorBgContainer: '#1f2937',
          colorBgElevated: '#374151',
          colorBorder: 'rgba(255, 255, 255, 0.15)',
          colorText: '#ffffff',
          colorTextSecondary: '#9ca3af',
          borderRadius: 12,
          fontFamily: "'Inter', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, sans-serif",
        },
      }}
    >
      {children}
    </ConfigProvider>
  )
}
