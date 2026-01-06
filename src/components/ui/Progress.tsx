import React from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps {
  value: number
  max?: number
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'gold'
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  animated?: boolean
  className?: string
}

export function Progress({ value, max = 100, color = 'primary', size = 'md', showLabel = false, animated = true, className }: ProgressProps) {
  const percentage = Math.min((value / max) * 100, 100)
  
  const colors = {
    primary: 'from-primary-600 to-primary-400',
    secondary: 'from-neutral-600 to-neutral-400',
    success: 'from-success-600 to-success-400',
    warning: 'from-warning-600 to-warning-400',
    danger: 'from-danger-600 to-danger-400',
    gold: 'from-amber-500 via-yellow-500 to-amber-500 animate-gradient',
  }
  
  const sizes = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3',
  }

  const glowColors = {
    primary: 'shadow-primary-500/50',
    secondary: 'shadow-neutral-500/50',
    success: 'shadow-success-500/50',
    warning: 'shadow-warning-500/50',
    danger: 'shadow-danger-500/50',
    gold: 'shadow-amber-500/50',
  }
  
  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between text-sm text-neutral-400 mb-3">
          <span>进度</span>
          <span className="font-medium text-white">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={cn(
        'relative w-full bg-white/10 rounded-full overflow-hidden',
        sizes[size]
      )}>
        <div
          className={cn(
            'absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out',
            'bg-gradient-to-r',
            colors[color],
            animated && 'animate-shimmer',
            'shadow-lg',
            glowColors[color]
          )}
          style={{ width: `${percentage}%` }}
        />
        <div
          className={cn(
            'absolute inset-y-0 left-0 rounded-full opacity-30',
            'bg-gradient-to-r from-white/20 to-transparent',
            sizes[size]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
