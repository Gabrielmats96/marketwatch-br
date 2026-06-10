// src/components/ui/PeriodsTable.tsx
// Tabela reutilizável para exibir variações por período
import { ChangeChip } from './ChangeChip'
import { MiniChart }  from './MiniChart'

export const PERIOD_HEADERS = [
  { key: 'change1d',  label: '1D' },
  { key: 'change1w',  label: '1S' },
  { key: 'change1m',  label: '1M' },
  { key: 'change6m',  label: '6M' },
  { key: 'change1y',  label: '12M' },
  { key: 'changeYTD', label: 'YTD' },
] as const

type PeriodKey = typeof PERIOD_HEADERS[number]['key']

export interface RowData {
  label:     string
  sublabel?: string
  value:     string
  change1d:  number | null
  change1w:  number | null
  change1m:  number | null
  change6m:  number | null
  change1y:  number | null
  changeYTD: number | null
  sparkline: number[]
  extra?:    React.ReactNode
}

interface Props {
  rows:        RowData[]
  showChart?:  boolean
  compact?:    boolean
}

export function PeriodsTable({ rows, showChart = true, compact = false }: Props) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-surface-border text-flat">
            <th className="pb-2 text-left font-medium pr-4 min-w-[140px]">Ativo</th>
            <th className="pb-2 text-right font-medium pr-4 min-w-[80px]">Preço</th>
            {PERIOD_HEADERS.map(h => (
              <th key={h.key} className="pb-2 text-right font-medium pr-3 min-w-[48px]">{h.label}</th>
            ))}
            {showChart && <th className="pb-2 text-right font-medium min-w-[80px]">30d</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-surface-border/40 hover:bg-surface-muted/30 transition-colors">
              <td className={`${compact ? 'py-1.5' : 'py-2.5'} pr-4`}>
                <div className="font-medium text-white text-xs">{row.label}</div>
                {row.sublabel && <div className="text-[10px] text-flat">{row.sublabel}</div>}
                {row.extra}
              </td>
              <td className="py-2.5 pr-4 text-right font-mono font-medium text-white tabular-nums">{row.value}</td>
              {PERIOD_HEADERS.map(h => (
                <td key={h.key} className="py-2.5 pr-3 text-right">
                  <ChangeChip value={row[h.key as PeriodKey]} showIcon={false} />
                </td>
              ))}
              {showChart && (
                <td className="py-2.5">
                  <div className="w-20 ml-auto">
                    <MiniChart data={row.sparkline} />
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
