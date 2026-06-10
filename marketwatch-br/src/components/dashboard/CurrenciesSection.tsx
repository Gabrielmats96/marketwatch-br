// src/components/dashboard/CurrenciesSection.tsx
'use client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { PeriodsTable, type RowData } from '@/components/ui/PeriodsTable'
import { SortBar }       from '@/components/ui/SortBar'
import { useSort }       from '@/hooks/useSort'
import { formatNumber }  from '@/lib/utils'
import type { CurrencyPair } from '@/types'

interface Props { data: CurrencyPair[]; loading: boolean; error?: string }

export function CurrenciesSection({ data, loading, error }: Props) {
  const { sorted, order, setOrder } = useSort(data)

  const rows: RowData[] = sorted.map(c => ({
    label:     `${c.flag ?? ''} ${c.name}`.trim(),
    sublabel:  c.pair,
    value:     `R$ ${formatNumber(c.value, 4)}`,
    change1d:  c.change1d,
    change1w:  c.change1w,
    change1m:  c.change1m,
    change6m:  c.change6m,
    change1y:  c.change1y,
    changeYTD: c.changeYTD,
    sparkline: c.sparkline ?? [],
  }))

  return (
    <section id="moedas" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title="Moedas Globais" source="Yahoo Finance">
        <SortBar value={order} onChange={setOrder} exclude={['volume_desc']} />
      </SectionHeader>
      {error   && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={4} /> : <PeriodsTable rows={rows} />}
    </section>
  )
}
'use client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { PeriodsTable, type RowData } from '@/components/ui/PeriodsTable'
import { formatNumber } from '@/lib/utils'
import type { CurrencyPair } from '@/types'

interface Props { data: CurrencyPair[]; loading: boolean; error?: string }

export function CurrenciesSection({ data, loading, error }: Props) {
  const rows: RowData[] = data.map(c => ({
    label:     `${c.flag ?? ''} ${c.name}`.trim(),
    sublabel:  c.pair,
    value:     `R$ ${formatNumber(c.value, 4)}`,
    change1d:  c.change1d,
    change1w:  c.change1w,
    change1m:  c.change1m,
    change6m:  c.change6m,
    change1y:  c.change1y,
    changeYTD: c.changeYTD,
    sparkline: c.sparkline ?? [],
  }))

  return (
    <section id="moedas" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title="Moedas Globais" source="Yahoo Finance" />
      {error   && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={4} /> : <PeriodsTable rows={rows} />}
    </section>
  )
}
