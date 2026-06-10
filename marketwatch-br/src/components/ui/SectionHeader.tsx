// src/components/ui/SectionHeader.tsx
import { cn } from '@/lib/utils'

interface Props {
  title:     string
  subtitle?: string
  source?:   string
  id?:       string
  className?: string
  children?: React.ReactNode
}

export function SectionHeader({ title, subtitle, source, id, className, children }: Props) {
  return (
    <div id={id} className={cn('flex items-end justify-between mb-4', className)}>
      <div>
        <h2 className="text-lg font-semibold text-white tracking-tight">{title}</h2>
        {subtitle && <p className="text-xs text-flat mt-0.5">{subtitle}</p>}
        {source  && <p className="text-[10px] text-surface-muted/70 mt-0.5 font-mono">Fonte: {source}</p>}
      </div>
      {children}
    </div>
  )
}
