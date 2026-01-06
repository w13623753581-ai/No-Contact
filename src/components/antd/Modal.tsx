'use client'

import React from 'react'
import { Modal as AntModal } from 'antd'
import type { ModalProps } from 'antd'
import { ExclamationCircleOutlined, CheckCircleOutlined, InfoCircleOutlined, WarningOutlined } from '@ant-design/icons'

interface ModalPropsExtended extends ModalProps {
  children?: React.ReactNode
}

export function Modal({ children, ...props }: ModalPropsExtended) {
  return (
    <AntModal
      {...props}
      className="custom-modal"
      styles={{
        content: {
          background: 'rgba(31, 41, 55, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
        },
        header: {
          background: 'transparent',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        },
        body: {
          padding: '24px',
        },
        footer: {
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        },
      }}
      stylesHeader={{
        color: '#fff',
      }}
    >
      {children}
    </AntModal>
  )
}

interface ConfirmModalProps {
  title: string
  content: string
  type?: 'confirm' | 'delete' | 'warning' | 'info'
  onOk?: () => void
  onCancel?: () => void
  okText?: string
  cancelText?: string
}

export function showConfirmModal({
  title,
  content,
  type = 'confirm',
  onOk,
  onCancel,
  okText = '确认',
  cancelText = '取消',
}: ConfirmModalProps) {
  const iconMap = {
    confirm: <ExclamationCircleOutlined className="text-blue-500" />,
    delete: <ExclamationCircleOutlined className="text-red-500" />,
    warning: <WarningOutlined className="text-amber-500" />,
    info: <InfoCircleOutlined className="text-blue-500" />,
  }

  AntModal.confirm({
    title: <span className="text-white font-semibold text-lg">{title}</span>,
    content: <span className="text-gray-300">{content}</span>,
    icon: iconMap[type],
    okText,
    cancelText,
    okButtonProps: {
      className: `rounded-xl ${
        type === 'delete'
          ? 'bg-red-500 hover:bg-red-600 border-red-500'
          : 'bg-indigo-500 hover:bg-indigo-600 border-indigo-500'
      }`,
    },
    cancelButtonProps: {
      className: 'rounded-xl border-white/20 text-white hover:bg-white/10',
    },
    onOk,
    onCancel,
  })
}

interface LoadingProps {
  tip?: string
  children?: React.ReactNode
}

export function Loading({ tip = '加载中...', children }: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <AntModal loading={!children} tip={tip}>
        {children || <div className="text-gray-400">{tip}</div>}
      </AntModal>
    </div>
  )
}
