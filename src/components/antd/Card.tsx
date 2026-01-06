'use client'

import React from 'react'
import { Card as AntCard, Flex, Progress as AntProgress } from 'antd'
import type { CardProps as AntCardProps } from 'antd'
import { motion } from 'framer-motion'

interface CardProps extends AntCardProps {
  hoverable?: boolean
  children: React.ReactNode
}

export function Card({ hoverable = true, children, className, ...props }: CardProps) {
  return (
    <motion.div
      whileHover={hoverable ? { y: -4, scale: 1.01 } : undefined}
      transition={{ duration: 0.3 }}
    >
      <AntCard
        {...props}
        className={`
          bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl overflow-hidden
          ${className || ''}
        `}
        styles={{
          body: {
            padding: '24px',
          },
        }}
      >
        {children}
      </AntCard>
    </motion.div>
  )
}

interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  trend?: {
    value: string
    isPositive: boolean
  }
  color?: 'primary' | 'success' | 'warning' | 'danger'
}

export function StatCard({ title, value, icon, trend, color = 'primary' }: StatCardProps) {
  const colorStyles = {
    primary: 'from-indigo-500/30 to-purple-500/20 border-indigo-500/30',
    success: 'from-emerald-500/30 to-teal-500/20 border-emerald-500/30',
    warning: 'from-amber-500/30 to-orange-500/20 border-amber-500/30',
    danger: 'from-red-500/30 to-rose-500/20 border-red-500/30',
  }

  const iconColors = {
    primary: 'bg-indigo-500/30 text-indigo-300',
    success: 'bg-emerald-500/30 text-emerald-300',
    warning: 'bg-amber-500/30 text-amber-300',
    danger: 'bg-red-500/30 text-red-300',
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.3 }}
    >
      <AntCard
        className={`
          bg-gradient-to-br ${colorStyles[color]} border backdrop-blur-xl rounded-2xl
        `}
        styles={{ body: { padding: '24px' } }}
      >
        <Flex justify="space-between" align="flex-start">
          <div>
            <p className="text-gray-400 text-sm mb-2">{title}</p>
            <p className="text-5xl font-bold text-white tracking-tight">{value}</p>
            {trend && (
              <Flex align="center" gap={4} className="mt-3">
                <span className={`text-sm font-semibold ${trend.isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {trend.isPositive ? '↑' : '↓'} {trend.value}
                </span>
              </Flex>
            )}
          </div>
          {icon && (
            <div className={`p-4 rounded-xl ${iconColors[color]}`}>
              {icon}
            </div>
          )}
        </Flex>
      </AntCard>
    </motion.div>
  )
}

interface ProgressProps {
  value: number
  max?: number
  color?: string
  showLabel?: boolean
  size?: 'small' | 'default' | 'large'
}

export function Progress({ value, max = 100, showLabel = true, size = 'default' }: ProgressProps) {
  const percentage = Math.min((value / max) * 100, 100)
  
  return (
    <div className="w-full">
      {showLabel && (
        <Flex justify="space-between" className="mb-3">
          <span className="text-gray-400 text-sm">进度</span>
          <span className="text-white font-medium">{Math.round(percentage)}%</span>
        </Flex>
      )}
      <AntProgress
        percent={percentage}
        size={size}
        strokeColor={{
          '0%': '#6366f1',
          '100%': '#06b6d4',
        }}
        trailColor="rgba(255, 255, 255, 0.1)"
        showInfo={false}
      />
    </div>
  )
}
