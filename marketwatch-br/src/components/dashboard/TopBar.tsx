// src/components/dashboard/TopBar.tsx
'use client'
import { ChangeChip } from '@/components/ui/ChangeChip'
import { Skeleton }   from '@/components/ui/Skeleton'
import { formatNumber, formatBRL } from '@/lib/utils'
import type { DashboardState } from '@/types'

interface Props {
  state:   DashboardState
  loading: boolean
}

export function TopBar({ state, loading }: Props) {
  const selic   = state.fixedIncome.find(f => f.code === 'selic')
  const cdi     = state.fixedIncome.find(f => f.code === 'cdi')
  const ibov    = state.brazilIndices[0]
  const sp500   = state.intlIndices.find(i => i.ticker === '^GSPC')
  const dolar   = state.currencies.find(c => c.pair === 'USD/BRL')
  const btc     = state.cryptos.find(c => c.symbol === 'BTC')
  const ouro    = state.commodities.find(c => c.ticker === 'GC=F')
  const brent   = state.commodities.find(c => c.ticker === 'BZ=F')

  const cards = [
    { label: 'Selic', value: selic?.valueAnnual != null ? `${formatNumber(selic.valueAnnual, 2)}% a.a.` : '—', change: null },
    { label: 'CDI',   value: cdi?.valueMonthly  != null ? `${formatNumber(cdi.valueMonthly, 4)}% a.m.`  : '—', change: null },
    { label: 'Ibovespa', value: ibov ? formatNumber(ibov.value, 0).replace(',', '.') : '—', change: ibov?.change1d ?? null },
    { label: 'S&P 500',  value: sp500 ? formatNumber(sp500.value, 0) : '—', change: sp500?.change1d ?? null },
    { label: 'Dólar',    value: dolar ? `R$ ${formatNumber(dolar.value, 4)}` : '—', change: dolar?.change1d ?? null },
    { label: 'Bitcoin',  value: btc ? `$${formatNumber(btc.value, 0)}` : '—', change: btc?.change1d ?? null },
    { label: 'Ouro',     value: ouro ? `$${formatNumber(ouro.value, 2)}` : '—', change: ouro?.change1d ?? null },
    { label: 'Brent',    value: brent ? `$${formatNumber(brent.value, 2)}` : '—', change: brent?.change1d ?? null },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-6">
      {cards.map((card, i) =>
        loading ? (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ) : (
          <div key={card.label} className="rounded-xl border border-surface-border bg-surface-card px-3 py-2.5 flex flex-col gap-1">
            <span className="text-[10px] font-medium text-flat uppercase tracking-widest">{card.label}</span>
            <span className="text-sm font-mono font-bold text-white tabular-nums leading-tight">{card.value}</span>
            {card.change !== null && <ChangeChip value={card.change} />}
          </div>
        )
      )}
    </div>
  )
}
