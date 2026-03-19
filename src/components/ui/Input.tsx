import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightElement?: React.ReactNode
  fullWidth?: boolean
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightElement,
  fullWidth = true,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="text-xs font-medium text-okx-text-secondary uppercase tracking-wide">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3 text-okx-text-secondary">
            {leftIcon}
          </div>
        )}
        <input
          className={`
            w-full bg-okx-surface2 border border-okx-border text-white placeholder-okx-text-tertiary
            rounded-xl px-4 py-3 text-sm transition-all duration-150
            focus:outline-none focus:border-okx-accent focus:ring-1 focus:ring-okx-accent/30
            ${error ? 'border-okx-error focus:border-okx-error focus:ring-okx-error/30' : ''}
            ${leftIcon ? 'pl-10' : ''}
            ${rightElement ? 'pr-24' : ''}
            ${className}
          `}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3">
            {rightElement}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-okx-error">{error}</p>}
      {hint && !error && <p className="text-xs text-okx-text-secondary">{hint}</p>}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-xs font-medium text-okx-text-secondary uppercase tracking-wide">
          {label}
        </label>
      )}
      <textarea
        className={`
          w-full bg-okx-surface2 border border-okx-border text-white placeholder-okx-text-tertiary
          rounded-xl px-4 py-3 text-sm transition-all duration-150 resize-none
          focus:outline-none focus:border-okx-accent focus:ring-1 focus:ring-okx-accent/30
          ${error ? 'border-okx-error' : ''}
          ${className}
        `}
        {...props}
      />
      {error && <p className="text-xs text-okx-error">{error}</p>}
    </div>
  )
}
