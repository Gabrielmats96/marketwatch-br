// src/components/dashboard/SectorsSection.tsx
'use client'
import { useState } from 'react'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonCard }  from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { ChangeChip }    from '@/components/ui/ChangeChip'
import { PeriodsTable, type RowData } from '@/components/ui/PeriodsTable'
import { formatNumber }  from '@/lib/utils'
import type { SectorData } from '@/types'

interface Props {
  data:    SectorData[]
  loading: boolean
  error?:  string
}

export function SectorsSection({ data, loading, error }: Props) {
  const [selected, setSelected] = useState<SectorData | null>(null)

  return (
    <section id="setores" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title="Bolsa Brasileira por Setores" source="Yahoo Finance / B3" />
      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : data.map(sector => (
            <button
              key={sector.slug}
              onClick={() => setSelected(sector)}
              className="rounded-xl border border-surface-border bg-surface-muted/30 p-4 text-left hover:border-brand-500/50 hover:bg-surface-muted/60 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{sector.icon}</span>
                <ChangeChip value={sector.change1d} />
              </div>
              <div className="text-xs font-semibold text-white leading-snug group-hover:text-brand-500 transition-colors">
                {sector.name}
              </div>
              <div className="mt-1 flex gap-2 text-[10px] text-flat">
                <span>1S: <ChangeChip value={sector.change1w} showIcon={false} className="text-[10px]" /></span>
                <span>1M: <ChangeChip value={sector.change1m} showIcon={false} className="text-[10px]" /></span>
              </div>
            </button>
          ))
        }
      </div>

      {/* Modal lateral */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setSelected(null)}>
          <div
            className="relative h-full w-full max-w-2xl bg-surface-card border-l border-surface-border shadow-2xl overflow-y-auto animate-slide-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-surface-card border-b border-surface-border px-6 py-4 flex items-center justify-between z-10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{selected.icon}</span>
                  <h3 className="text-white font-semibold text-lg">{selected.name}</h3>
                </div>
                <p className="text-[10px] text-flat font-mono mt-0.5">Fonte: {selected.source}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-flat hover:text-white text-2xl leading-none transition-colors"
              >
                ×
              </button>
            </div>
            <div className="p-6">
              <PeriodsTable
                rows={selected.stocks.map((s): RowData => ({
                  label:     s.name,
                  sublabel:  s.ticker,
                  value:     s.price != null ? `R$ ${formatNumber(s.price, 2)}` : '—',
                  change1d:  s.change1d,
                  change1w:  s.change1w,
                  change1m:  s.change1m,
                  change6m:  s.change6m,
                  change1y:  s.change1y,
                  changeYTD: s.changeYTD,
                  sparkline: s.sparkline,
                }))}
                compact
              />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
