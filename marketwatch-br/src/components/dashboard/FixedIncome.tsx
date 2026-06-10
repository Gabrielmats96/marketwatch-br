// src/components/dashboard/FixedIncome.tsx
'use client'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { ChangeChip }    from '@/components/ui/ChangeChip'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { formatNumber }  from '@/lib/utils'
import type { FixedIncomeIndicator } from '@/types'

interface Props {
  data:    FixedIncomeIndicator[]
  loading: boolean
  error?:  string
}

export function FixedIncomeSection({ data, loading, error }: Props) {
  return (
    <section id="renda-fixa" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader
        title="Renda Fixa / Indicadores Brasil"
        source="Banco Central do Brasil (SGS)"
      />
      {error  && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={5} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-surface-border text-flat">
                <th className="pb-2 text-left font-medium">Indicador</th>
                <th className="pb-2 text-right font-medium">Mensal</th>
                <th className="pb-2 text-right font-medium">Anual</th>
                <th className="pb-2 text-right font-medium">Var. mês</th>
                <th className="pb-2 text-right font-medium">Var. 12m</th>
                <th className="pb-2 text-right font-medium hidden sm:table-cell">Última data</th>
              </tr>
            </thead>
            <tbody>
              {data.map(ind => (
                <tr key={ind.code} className="border-b border-surface-border/40 hover:bg-surface-muted/30 transition-colors">
                  <td className="py-3 font-medium text-white">{ind.name}</td>
                  <td className="py-3 text-right font-mono tabular-nums text-white">
                    {ind.valueMonthly != null ? `${formatNumber(ind.valueMonthly, 4)}%` : '—'}
                  </td>
                  <td className="py-3 text-right font-mono tabular-nums text-white">
                    {ind.valueAnnual != null ? `${formatNumber(ind.valueAnnual, 2)}%` : '—'}
                  </td>
                  <td className="py-3 text-right"><ChangeChip value={ind.changeMonth} showIcon={false} /></td>
                  <td className="py-3 text-right"><ChangeChip value={ind.change12m}  showIcon={false} /></td>
                  <td className="py-3 text-right text-flat hidden sm:table-cell font-mono">
                    {ind.lastDate ?? '—'}
                  </td>
                </tr>
              ))}
              {data.length === 0 && !loading && (
                <tr><td colSpan={6} className="py-6 text-center text-flat">Dados indisponíveis</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
