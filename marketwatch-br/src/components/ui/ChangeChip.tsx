// src/components/ui/ChangeChip.tsx
import { cn, formatChange } from '@/lib/utils'

interface Props {
  value: number | null
  className?: string
  showIcon?: boolean
}

export function ChangeChip({ value, className, showIcon = true }: Props) {
  if (value === null || isNaN(value)) {
    return <span className={cn('text-flat text-xs', className)}>—</span>
  }
  const positive = value > 0
  const zero     = value === 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-mono font-medium tabular-nums',
        positive ? 'text-up' : zero ? 'text-flat' : 'text-down',
        className
      )}
    >
      {showIcon && (positive ? '▲' : zero ? '●' : '▼')}
      {formatChange(value)}
    </span>
  )
}
