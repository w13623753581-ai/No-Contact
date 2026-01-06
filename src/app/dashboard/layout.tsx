'use client'

import React, { ReactNode, useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Flex, Typography, Drawer, Button, Badge } from 'antd'
import { 
  HomeOutlined, 
  HeartOutlined, 
  AlertOutlined, 
  BookOutlined,
  TrophyOutlined,
  FileTextOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SafetyOutlined
} from '@ant-design/icons'
import { useApp } from '@/context/AppContext'

const { Text, Title } = Typography

const navItems = [
  { href: '/dashboard', label: '首页', icon: HomeOutlined },
  { href: '/dashboard/fantasy', label: '幻想击碎', icon: HeartOutlined },
  { href: '/dashboard/emergency', label: '紧急模式', icon: AlertOutlined },
  { href: '/dashboard/diary', label: '情绪日记', icon: BookOutlined },
  { href: '/dashboard/achievements', label: '成就', icon: TrophyOutlined },
  { href: '/dashboard/weekly', label: '周报', icon: FileTextOutlined },
  { href: '/dashboard/settings', label: '设置', icon: SettingOutlined },
]

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { userData } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024)
    checkDesktop()
    window.addEventListener('resize', checkDesktop)
    return () => window.removeEventListener('resize', checkDesktop)
  }, [])

  const getIconStyle = (isActive: boolean, color: string) => ({
    fontSize: 20,
    color: isActive ? color : '#9ca3af',
  })

  const getItemStyle = (isActive: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 20px',
    borderRadius: 12,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    background: isActive 
      ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(139, 92, 246, 0.15) 100%)' 
      : 'transparent',
    border: isActive ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid transparent',
    marginBottom: 4,
  })

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(180deg, #0a0e1a 0%, #111827 100%)',
    }}>
      {/* 顶部导航栏 */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(17, 24, 39, 0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <div style={{ 
          maxWidth: 1600, 
          margin: '0 auto',
          padding: '0 24px',
        }}>
          <Flex align="center" justify="space-between" style={{ height: 64 }}>
            {/* Logo */}
            <Flex align="center" gap={16}>
              <Link href="/dashboard">
                <Flex 
                  align="center" 
                  justify="center"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    boxShadow: '0 4px 20px rgba(99, 102, 241, 0.4)',
                  }}
                >
                  <SafetyOutlined style={{ fontSize: 24, color: '#fff' }} />
                </Flex>
              </Link>
              <div className="hidden lg:block">
                <Title level={5} style={{ margin: 0, color: '#fff' }}>NoContact Guardian</Title>
                <Text style={{ fontSize: 12, color: '#6b7280' }}>断联守护者</Text>
              </div>
            </Flex>
            
            {/* 断联天数 - 中间显示 */}
            {userData && (
              <div className="hidden sm:flex"
                style={{ 
                  alignItems: 'center',
                  gap: 20,
                  padding: '8px 20px',
                  borderRadius: 12,
                  background: 'rgba(99, 102, 241, 0.15)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ 
                    fontSize: 24, 
                    fontWeight: 700, 
                    color: '#fff',
                    lineHeight: 1.2,
                  }}>
                    {userData.daysNoContact}天
                  </div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>已断联</div>
                </div>
              </div>
            )}

            {/* 移动端菜单按钮 */}
            <Button
              type="text"
              icon={mobileMenuOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="hidden sm:flex"
              style={{ 
                fontSize: 20, 
                color: '#fff',
              }}
            />
          </Flex>
        </div>
      </header>

      {/* 主内容区域 */}
      <div style={{ 
        maxWidth: 1600, 
        margin: '0 auto',
        padding: '24px',
        display: 'flex',
        gap: 24,
      }}>
        {/* 桌面端侧边栏 */}
        {!isDesktop ? null : (
          <aside style={{
            width: 280,
            flexShrink: 0,
            position: 'sticky',
            top: 88,
            height: 'fit-content',
          }}>
            <nav style={{
              background: 'rgba(31, 41, 55, 0.5)',
              borderRadius: 16,
              padding: 12,
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
            }}>
              <Flex vertical gap={4}>
                {navItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href
                  return (
                    <Link key={item.href} href={item.href}>
                      <div style={getItemStyle(isActive)}>
                        <Icon style={getIconStyle(isActive, '#a5b4fc')} />
                        <span style={{
                          color: isActive ? '#fff' : '#9ca3af',
                          fontSize: 15,
                          fontWeight: isActive ? 600 : 400,
                        }}>
                          {item.label}
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </Flex>
            </nav>

            {/* 底部信息 */}
            <div style={{
              marginTop: 16,
              padding: 16,
              borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              textAlign: 'center',
            }}>
              <SafetyOutlined style={{ fontSize: 32, color: '#6366f1', marginBottom: 8 }} />
              <div style={{ color: '#fff', fontWeight: 600, marginBottom: 4 }}>NoContact Guardian</div>
              <div style={{ color: '#9ca3af', fontSize: 12 }}>击碎幻想，强制清醒</div>
            </div>
          </aside>
        )}

        {/* 主内容 */}
        <main style={{ 
          flex: 1, 
          minWidth: 0,
          paddingBottom: 100,
        }}>
          {children}
        </main>
      </div>

      {/* 移动端底部导航 */}
        {isDesktop ? null : (
          <nav style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            background: 'rgba(17, 24, 39, 0.95)',
            backdropFilter: 'blur(20px)',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '8px 4px 12px',
          }}>
            <Flex justify="space-around" align="center">
              {navItems.slice(0, 5).map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: isActive ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                    }}>
                      <Badge count={0} size="small">
                        <Icon style={{
                          fontSize: 22,
                          color: isActive ? '#a5b4fc' : '#6b7280',
                        }} />
                      </Badge>
                      <span style={{
                        fontSize: 10,
                        color: isActive ? '#a5b4fc' : '#6b7280',
                        fontWeight: isActive ? 600 : 400,
                      }}>
                        {item.label}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </Flex>
          </nav>
        )}

      {/* 移动端抽屉菜单 */}
      <Drawer
        title={
          <Flex align="center" gap={12}>
            <SafetyOutlined style={{ fontSize: 24, color: '#6366f1' }} />
            <span style={{ color: '#fff', fontWeight: 600 }}>导航</span>
          </Flex>
        }
        placement="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        styles={{
          content: {
            background: '#1f2937',
            borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          },
        }}
        headerStyle={{
          background: 'transparent',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Flex vertical gap={8}>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                <div style={getItemStyle(isActive)}>
                  <Icon style={getIconStyle(isActive, '#a5b4fc')} />
                  <span style={{
                    color: isActive ? '#fff' : '#9ca3af',
                    fontSize: 16,
                    fontWeight: isActive ? 600 : 400,
                  }}>
                    {item.label}
                  </span>
                </div>
              </Link>
            )
          })}
        </Flex>
      </Drawer>
    </div>
  )
}
