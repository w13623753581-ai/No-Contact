import React, { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn('prose prose-invert prose-sm max-w-none', className)}>
      <ReactMarkdown
        components={{
          p: ({ children }) => (
            <p className="mb-3 text-neutral-200 leading-relaxed">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="text-primary-400 font-semibold">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="text-amber-300">{children}</em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-inside mb-3 space-y-1 text-neutral-200">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside mb-3 space-y-1 text-neutral-200">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="text-neutral-200">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary-500 pl-4 py-1 my-3 bg-white/5 rounded-r">
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className="my-4 border-white/10" />
          ),
          code: ({ className, children }) => {
            const isInline = !className
            if (isInline) {
              return (
                <code className="bg-white/10 px-1.5 py-0.5 rounded text-primary-300 text-sm">
                  {children}
                </code>
              )
            }
            return (
              <code className={className}>
                {children}
              </code>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
