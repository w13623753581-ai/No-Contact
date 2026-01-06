import React from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md'
  className?: string
}

export function Badge({ children, variant = 'primary', size = 'md', className }: BadgeProps) {
  const variants = {
    primary: 'bg-primary-600/20 text-primary-400 border-primary-600/30',
    secondary: 'bg-secondary-600/20 text-secondary-400 border-secondary-600/30',
    success: 'bg-success-600/20 text-success-400 border-success-600/30',
    warning: 'bg-warning-600/20 text-warning-400 border-warning-600/30',
    danger: 'bg-danger-600/20 text-danger-400 border-danger-600/30',
  }
  
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  }
  
  return (
    <span className={cn(
      'inline-flex items-center font-medium rounded-full border',
      variants[variant],
      sizes[size],
      className
    )}>
      {children}
    </span>
  )
}
