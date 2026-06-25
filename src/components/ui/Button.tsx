import clsx from 'clsx'
import React from 'react'

type ButtonVariant = 'primary' | 'danger' | 'outline' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  children: React.ReactNode
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: { background: '#000000', color: '#fff', border: '1px solid transparent' },
  danger: { background: '#d82c0d', color: '#fff', border: '1px solid transparent' },
  outline: { background: '#fff', color: '#303030', border: '1px solid #c9cccf' },
  ghost: { background: 'transparent', color: '#6d7175', border: '1px solid transparent' },
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  className,
  disabled,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#000000] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
        sizeClasses[size],
        className
      )}
      style={{ ...variantStyles[variant], ...style }}
      disabled={disabled || loading}
      onMouseEnter={e => {
        if (!disabled && !loading) {
          if (variant === 'primary') (e.currentTarget as HTMLElement).style.background = '#1a1a1a'
          if (variant === 'danger') (e.currentTarget as HTMLElement).style.background = '#bc2200'
          if (variant === 'outline') (e.currentTarget as HTMLElement).style.background = '#f6f6f7'
        }
      }}
      onMouseLeave={e => {
        if (variant === 'primary') (e.currentTarget as HTMLElement).style.background = '#000000'
        if (variant === 'danger') (e.currentTarget as HTMLElement).style.background = '#d82c0d'
        if (variant === 'outline') (e.currentTarget as HTMLElement).style.background = '#fff'
      }}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
}
