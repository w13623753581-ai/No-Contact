import type { Metadata, Viewport } from 'next'
import { AppProvider } from '@/context/AppContext'
import AntdRegistry from '@/lib/AntdRegistry'
import AntdConfigProvider from '@/lib/AntdConfigProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'NoContact Guardian - 断联守护者',
  description: '帮助彻底结束毒性关系，击碎幻想，强制清醒',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '断联守护者'
  },
  formatDetection: {
    telephone: false
  }
}

export const viewport: Viewport = {
  themeColor: '#1890ff',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="icon" href="/icon-192.png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body>
        <AppProvider>
          <AntdRegistry>
            <AntdConfigProvider>
              {children}
            </AntdConfigProvider>
          </AntdRegistry>
        </AppProvider>
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
              navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                  console.log('ServiceWorker 注册成功:', registration.scope)
                })
                .catch((error) => {
                  console.log('ServiceWorker 注册失败:', error)
                })
            })
          }
        `}} />
      </body>
    </html>
  )
}
