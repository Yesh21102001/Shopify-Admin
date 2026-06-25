import clsx from 'clsx'

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'default' | 'purple' | 'blue'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  success:  { background: '#aee9d1', color: '#0d3b2e' },
  warning:  { background: '#ffea8a', color: '#595130' },
  danger:   { background: '#fed3d1', color: '#7a0f10' },
  info:     { background: '#b4e1fa', color: '#0c3a58' },
  default:  { background: '#e4e5e7', color: '#3c4257' },
  purple:   { background: '#e3d0ff', color: '#3a1e70' },
  blue:     { background: '#b4e1fa', color: '#0c3a58' },
}

export default function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', className)}
      style={variantStyles[variant]}
    >
      {children}
    </span>
  )
}
