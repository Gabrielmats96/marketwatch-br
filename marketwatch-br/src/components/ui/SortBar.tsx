// src/components/ui/SortBar.tsx
// Barra de ordenação reutilizável para qualquer seção
'use client'
import { cn } from '@/lib/utils'
import type { SortOrder } from '@/types'

const OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'default',      label: 'Padrão' },
  { value: 'change1d_desc', label: '▲ Maior alta' },
  { value: 'change1d_asc',  label: '▼ Maior queda' },
  { value: 'change1y_desc', label: '★ Melhor ano' },
  { value: 'volume_desc',   label: '⟳ Maior volume' },
]

interface Props {
  value:    SortOrder
  onChange: (v: SortOrder) => void
  exclude?: SortOrder[]
}

export function SortBar({ value, onChange, exclude = [] }: Props) {
  const opts = OPTIONS.filter(o => !exclude.includes(o.value))
  return (
    <div className="flex gap-1 flex-wrap">
      {opts.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            'px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap',
            value === opt.value
              ? 'bg-brand-600 text-white'
              : 'text-flat hover:text-white hover:bg-surface-muted border border-surface-border'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
