import React from 'react'
import { useUIStore } from '@/store/uiStore'

interface PageLayoutProps {
  title?: string
  children: React.ReactNode
  showBack?: boolean
  rightElement?: React.ReactNode
  className?: string
}

export function PageLayout({ title, children, showBack = true, rightElement, className = '' }: PageLayoutProps) {
  const { navigateBack } = useUIStore()

  return (
    <div className="flex flex-col h-full">
      {(title || showBack || rightElement) && (
        <div className="flex items-center justify-between px-4 h-14 border-b border-okx-border bg-okx-bg shrink-0">
          {showBack ? (
            <button
              onClick={navigateBack}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-okx-surface2 transition-colors text-okx-text-secondary hover:text-white border border-transparent hover:border-okx-border"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </button>
          ) : (
            <div className="w-8" />
          )}
          {title && (
            <h1 className="text-base font-semibold text-white tracking-tight">{title}</h1>
          )}
          {rightElement ? rightElement : <div className="w-8" />}
        </div>
      )}
      <div className={`flex-1 overflow-y-auto ${className}`}>
        {children}
      </div>
    </div>
  )
}
