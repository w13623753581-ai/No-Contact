import React from 'react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  trend?: {
    value: string
    isPositive: boolean
  }
  color?: 'primary' | 'success' | 'warning' | 'danger'
  className?: string
}

export function StatCard({ title, value, icon, trend, color = 'primary', className, glow }: StatCardProps & { glow?: boolean }) {
  const colorStyles = {
    primary: 'from-primary-500/25 to-primary-600/15 border-primary-500/25',
    success: 'from-success-500/25 to-success-600/15 border-success-500/25',
    warning: 'from-warning-500/25 to-warning-600/15 border-warning-500/25',
    danger: 'from-danger-500/25 to-danger-600/15 border-danger-500/25',
  }

  const iconColorStyles = {
    primary: 'bg-gradient-to-br from-primary-500/30 to-primary-600/20 text-primary-300',
    success: 'bg-gradient-to-br from-success-500/30 to-success-600/20 text-success-300',
    warning: 'bg-gradient-to-br from-warning-500/30 to-warning-600/20 text-warning-300',
    danger: 'bg-gradient-to-br from-danger-500/30 to-danger-600/20 text-danger-300',
  }

  const glowStyles = {
    primary: 'shadow-lg shadow-primary-500/20 hover:shadow-primary-500/30',
    success: 'shadow-lg shadow-success-500/20 hover:shadow-success-500/30',
    warning: 'shadow-lg shadow-warning-500/20 hover:shadow-warning-500/30',
    danger: 'shadow-lg shadow-danger-500/20 hover:shadow-danger-500/30',
  }

  return (
    <div className={cn(
      'relative overflow-hidden group',
      'rounded-2xl',
      'bg-gradient-to-br',
      'border border-white/15',
      'p-6',
      'transition-all duration-300 ease-out',
      'hover:bg-white/12',
      'hover:border-white/25',
      'hover:-translate-y-1',
      'hover:scale-[1.02]',
      glow ? glowStyles[color] : '',
      className
    )}>
      <div className={cn(
        'absolute top-0 right-0 w-40 h-40',
        'bg-gradient-to-br opacity-15 rounded-full blur-3xl',
        'transition-all duration-500 group-hover:opacity-20',
        color === 'primary' && 'bg-primary-500',
        color === 'success' && 'bg-success-500',
        color === 'warning' && 'bg-warning-500',
        color === 'danger' && 'bg-danger-500'
      )} />
      
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 pr-4">
            <p className="text-sm font-medium text-neutral-400 mb-2 tracking-wide">{title}</p>
            <p className="text-4xl font-black text-white tracking-tight leading-none">{value}</p>
          </div>
          {icon && (
            <div className={cn(
              'p-3 rounded-xl transition-all duration-300 group-hover:scale-110',
              iconColorStyles[color]
            )}>
              {icon}
            </div>
          )}
        </div>
        
        {trend && (
          <div className={cn(
            'flex items-center gap-1.5 text-sm font-semibold',
            trend.isPositive ? 'text-success-300' : 'text-danger-300'
          )}>
            <span className="text-lg">{trend.isPositive ? '↑' : '↓'}</span>
            <span>{trend.value}</span>
          </div>
        )}
      </div>
    </div>
  )
}
