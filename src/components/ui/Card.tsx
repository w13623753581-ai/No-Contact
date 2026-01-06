import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  gradient?: boolean
  glow?: 'primary' | 'success' | 'warning' | 'danger' | 'none'
}

export function Card({ children, className, hover = false, gradient = false, glow = 'none' }: CardProps) {
  const glowStyles = {
    primary: 'shadow-lg shadow-primary-500/30 hover:shadow-primary-500/40',
    success: 'shadow-lg shadow-success-500/30 hover:shadow-success-500/40',
    warning: 'shadow-lg shadow-warning-500/30 hover:shadow-warning-500/40',
    danger: 'shadow-lg shadow-danger-500/30 hover:shadow-danger-500/40',
    none: ''
  }

  const baseStyles = `
    relative overflow-hidden
    rounded-2xl
    bg-white/15 backdrop-blur-xl
    border border-white/30
    p-6
    transition-all duration-300 ease-out
  `

  const hoverStyles = hover ? `
    hover:bg-white/20
    hover:border-white/40
    hover:shadow-2xl
    hover:-translate-y-1
    hover:scale-[1.02]
    cursor-pointer
  ` : ''

  const gradientStyles = gradient ? `
    bg-gradient-to-br from-white/20 to-white/10
    border-white/35
  ` : ''

  return (
    <div className={cn(baseStyles, hoverStyles, gradientStyles, glowStyles[glow], className)}>
      <div className="relative z-10">
        {children}
      </div>
      {/* 装饰性渐变效果 */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent opacity-0 transition-opacity duration-300 hover:opacity-100" />
      {/* 高光效果 */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 transition-opacity duration-500 hover:opacity-100" />
    </div>
  )
}

interface CardHeaderProps {
  children: React.ReactNode
  className?: string
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('mb-5 pb-3 border-b border-white/20', className)}>
      {children}
    </div>
  )
}

interface CardTitleProps {
  children: React.ReactNode
  className?: string
  icon?: React.ReactNode
}

export function CardTitle({ children, className, icon }: CardTitleProps) {
  return (
    <div className="flex items-center gap-3">
      {icon && (
        <div className="p-2.5 rounded-xl bg-primary-500/30 text-primary-300 border border-primary-500/20">
          {icon}
        </div>
      )}
      <h3 className={cn('text-xl font-bold text-white', className)}>
        {children}
      </h3>
    </div>
  )
}

interface CardContentProps {
  children: React.ReactNode
  className?: string
}

export function CardContent({ children, className }: CardContentProps) {
  return (
    <div className={cn('text-gray-300 leading-relaxed', className)}>
      {children}
    </div>
  )
}

interface CardFooterProps {
  children: React.ReactNode
  className?: string
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div className={cn('mt-5 pt-3 border-t border-white/20', className)}>
      {children}
    </div>
  )
}

interface CardGridProps {
  children: React.ReactNode
  columns?: 1 | 2 | 3 | 4
  gap?: 3 | 4 | 5 | 6
}

export function CardGrid({ children, columns = 2, gap = 4 }: CardGridProps) {
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
  }

  const gapClasses = {
    3: 'gap-3',
    4: 'gap-4',
    5: 'gap-5',
    6: 'gap-6'
  }

  return (
    <div className={cn('grid', columnClasses[columns], gapClasses[gap])}>
      {children}
    </div>
  )
}