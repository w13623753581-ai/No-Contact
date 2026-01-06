import React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'gold'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
  fullWidth?: boolean
  glow?: boolean
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  glow = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = `
    relative overflow-hidden
    inline-flex items-center justify-center gap-2
    font-semibold rounded-xl
    transition-all duration-300
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0f172a]
    disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
    active:scale-[0.98]
  `
  
  const variants = {
    primary: `
      bg-gradient-to-r from-primary-600 to-primary-500
      text-white
      hover:from-primary-500 hover:to-primary-400
      focus:ring-primary-500
      shadow-lg shadow-primary-500/25
      hover:shadow-xl hover:shadow-primary-500/30
      hover:-translate-y-0.5
    `,
    secondary: `
      bg-white/10
      text-white
      border border-white/20
      hover:bg-white/15 hover:border-white/30
      focus:ring-white/20
      hover:-translate-y-0.5
    `,
    danger: `
      bg-gradient-to-r from-danger-600 to-danger-500
      text-white
      hover:from-danger-500 hover:to-danger-400
      focus:ring-danger-500
      shadow-lg shadow-danger-500/25
      hover:shadow-xl hover:shadow-danger-500/30
      hover:-translate-y-0.5
    `,
    gold: `
      bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500
      bg-[length:200%_auto]
      text-gray-900
      font-bold
      hover:scale-[1.02]
      focus:ring-amber-400
      shadow-lg shadow-amber-500/30
      animate-gradient
    `,
    ghost: `
      bg-transparent
      text-neutral-300
      hover:bg-white/10 hover:text-white
      focus:ring-white/20
    `,
  }
  
  const sizes = {
    sm: 'px-3.5 py-2 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-7 py-3.5 text-lg',
  }

  const glowStyles = glow ? 'pulse-glow' : ''

  return (
    <button
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        glowStyles,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">
        {loading && (
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        )}
        {!loading && icon}
        <span>{children}</span>
      </span>
      <span className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 hover:opacity-10 transition-opacity duration-300" />
    </button>
  )
}
