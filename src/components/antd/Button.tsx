'use client'

import React from 'react'
import { Button as AntButton, Spin } from 'antd'
import type { ButtonProps as AntButtonProps } from 'antd'

interface ButtonProps extends AntButtonProps {
  loading?: boolean
  children: React.ReactNode
}

export function Button({ loading, children, ...props }: ButtonProps) {
  return (
    <AntButton
      {...props}
      loading={loading}
      className={`h-11 px-6 text-base font-medium rounded-xl transition-all duration-300 ${
        props.type === 'primary'
          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 border-0 text-white hover:from-indigo-400 hover:to-purple-400 hover:shadow-lg hover:shadow-indigo-500/30'
          : 'bg-white/10 border border-white/20 text-white hover:bg-white/20 hover:border-white/30'
      } ${props.className || ''}`}
    >
      {children}
    </AntButton>
  )
}
