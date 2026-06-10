// src/components/dashboard/CommoditiesSection.tsx
'use client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { PeriodsTable, type RowData } from '@/components/ui/PeriodsTable'
import { SortBar }       from '@/components/ui/SortBar'
import { useSort }       from '@/hooks/useSort'
import { formatNumber }  from '@/lib/utils'
import type { Commodity } from '@/types'

interface Props { data: Commodity[]; loading: boolean; error?: string }

export function CommoditiesSection({ data, loading, error }: Props) {
  const { sorted, order, setOrder } = useSort(data)

  const rows: RowData[] = sorted.map(c => ({
    label:     c.name,
    sublabel:  c.unit,
    value:     `$${formatNumber(c.value, 2)}`,
    change1d:  c.change1d,
    change1w:  c.change1w,
    change1m:  c.change1m,
    change6m:  c.change6m,
    change1y:  c.change1y,
    changeYTD: c.changeYTD,
    sparkline: c.sparkline ?? [],
  }))

  return (
    <section id="commodities" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title="Commodities" source="Yahoo Finance / CME">
        <SortBar value={order} onChange={setOrder} exclude={['volume_desc']} />
      </SectionHeader>
      {error   && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={10} /> : <PeriodsTable rows={rows} />}
    </section>
  )
}
