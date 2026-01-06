'use client'

import React from 'react'
import { Input as AntInput, Flex } from 'antd'
import type { InputProps as AntInputProps, TextAreaProps as AntTextAreaProps } from 'antd'

interface InputProps extends AntInputProps {
  label?: string
  error?: string
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}
      <AntInput
        {...props}
        className={`
          bg-white/10 border border-white/20 rounded-xl px-4 py-3
          text-white placeholder-gray-500
          hover:bg-white/15 hover:border-white/30
          focus:bg-white/15 focus:border-indigo-500
          transition-all duration-200
          ${error ? 'border-red-500 focus:border-red-500' : ''}
          ${className || ''}
        `}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400">{error}</p>
      )}
    </div>
  )
}

interface TextAreaProps extends AntTextAreaProps {
  label?: string
  error?: string
  rows?: number
}

export function TextArea({ label, error, rows = 4, className, ...props }: TextAreaProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}
      <AntInput.TextArea
        {...props}
        rows={rows}
        className={`
          bg-white/10 border border-white/20 rounded-xl px-4 py-3
          text-white placeholder-gray-500
          hover:bg-white/15 hover:border-white/30
          focus:bg-white/15 focus:border-indigo-500
          transition-all duration-200 resize-none
          ${error ? 'border-red-500 focus:border-red-500' : ''}
          ${className || ''}
        `}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400">{error}</p>
      )}
    </div>
  )
}

interface SearchInputProps {
  placeholder?: string
  onSearch?: (value: string) => void
}

export function SearchInput({ placeholder = '搜索...', onSearch }: SearchInputProps) {
  return (
    <AntInput.Search
      placeholder={placeholder}
      onSearch={onSearch}
      className="max-w-md"
      classNames={{
        input: 'bg-white/10 border border-white/20 rounded-xl text-white',
      }}
    />
  )
}
