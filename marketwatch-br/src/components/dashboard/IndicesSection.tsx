// src/components/dashboard/IndicesSection.tsx
'use client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { PeriodsTable, type RowData } from '@/components/ui/PeriodsTable'
import { SortBar }       from '@/components/ui/SortBar'
import { useSort }       from '@/hooks/useSort'
import { formatNumber }  from '@/lib/utils'
import type { StockIndex } from '@/types'

interface Props {
  id:      string
  title:   string
  source?: string
  data:    StockIndex[]
  loading: boolean
  error?:  string
}

export function IndicesSection({ id, title, source, data, loading, error }: Props) {
  const { sorted, order, setOrder } = useSort(data)

  const rows: RowData[] = sorted.map(idx => ({
    label:     idx.name,
    sublabel:  idx.ticker,
    value:     formatNumber(idx.value, idx.value > 1000 ? 0 : 2),
    change1d:  idx.change1d,
    change1w:  idx.change1w,
    change1m:  idx.change1m,
    change6m:  idx.change6m,
    change1y:  idx.change1y,
    changeYTD: idx.changeYTD,
    sparkline: idx.sparkline ?? [],
  }))

  return (
    <section id={id} className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title={title} source={source}>
        <SortBar value={order} onChange={setOrder} exclude={['volume_desc']} />
      </SectionHeader>
      {error  && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={4} /> : <PeriodsTable rows={rows} />}
    </section>
  )
}
