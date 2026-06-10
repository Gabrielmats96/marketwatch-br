// src/components/dashboard/CryptoSection.tsx
'use client'
import Image from 'next/image'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { ChangeChip }    from '@/components/ui/ChangeChip'
import { MiniChart }     from '@/components/ui/MiniChart'
import { SortBar }       from '@/components/ui/SortBar'
import { useSort }       from '@/hooks/useSort'
import { formatNumber, formatLarge } from '@/lib/utils'
import type { Crypto } from '@/types'

interface Props { data: Crypto[]; loading: boolean; error?: string }

export function CryptoSection({ data, loading, error }: Props) {
  const { sorted, order, setOrder } = useSort(data, 'default')

  return (
    <section id="cripto" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title="Criptomoedas" subtitle="Top 10 por volume de negociação" source="CoinGecko">
        <SortBar value={order} onChange={setOrder} />
      </SectionHeader>
      {error && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={10} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-surface-border text-flat">
                <th className="pb-2 text-left font-medium pr-4">#  Ativo</th>
                <th className="pb-2 text-right font-medium pr-3">USD</th>
                <th className="pb-2 text-right font-medium pr-3">BRL</th>
                <th className="pb-2 text-right font-medium pr-3">Mkt Cap</th>
                <th className="pb-2 text-right font-medium pr-3">Vol 24h</th>
                <th className="pb-2 text-right font-medium pr-3">1D</th>
                <th className="pb-2 text-right font-medium pr-3">1S</th>
                <th className="pb-2 text-right font-medium pr-3">1M</th>
                <th className="pb-2 text-right font-medium pr-3">12M</th>
                <th className="pb-2 text-right font-medium">7d chart</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c, i) => (
                <tr key={c.id} className="border-b border-surface-border/40 hover:bg-surface-muted/30 transition-colors">
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-flat w-4 text-right">{i + 1}</span>
                      {c.image && (
                        <Image src={c.image} alt={c.name} width={20} height={20} className="rounded-full" unoptimized />
                      )}
                      <div>
                        <div className="font-semibold text-white">{c.symbol}</div>
                        <div className="text-[10px] text-flat">{c.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-white">
                    ${formatNumber(c.value, c.value < 1 ? 6 : 2)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-flat">
                    {c.priceBRL != null ? `R$ ${formatNumber(c.priceBRL, c.priceBRL < 1 ? 4 : 2)}` : '—'}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-flat">
                    {formatLarge(c.marketCap)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-flat">
                    {formatLarge(c.volume24h)}
                  </td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1d} showIcon={false} /></td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1w} showIcon={false} /></td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1m} showIcon={false} /></td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1y} showIcon={false} /></td>
                  <td className="py-2.5">
                    <div className="w-20 ml-auto">
                      <MiniChart data={c.sparkline} />
                    </div>
                  </td>
                </tr>
              ))}
              {sorted.length === 0 && (
                <tr><td colSpan={10} className="py-6 text-center text-flat">Dados indisponíveis</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
'use client'
import Image from 'next/image'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { SkeletonTable } from '@/components/ui/Skeleton'
import { ErrorBanner }   from '@/components/ui/ErrorBanner'
import { ChangeChip }    from '@/components/ui/ChangeChip'
import { MiniChart }     from '@/components/ui/MiniChart'
import { formatNumber, formatLarge, formatNumber as fn } from '@/lib/utils'
import type { Crypto } from '@/types'

interface Props { data: Crypto[]; loading: boolean; error?: string }

export function CryptoSection({ data, loading, error }: Props) {
  return (
    <section id="cripto" className="rounded-2xl border border-surface-border bg-surface-card p-5">
      <SectionHeader title="Criptomoedas" subtitle="Top 10 por volume de negociação" source="CoinGecko" />
      {error && <ErrorBanner message={error} />}
      {loading ? <SkeletonTable rows={10} /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-surface-border text-flat">
                <th className="pb-2 text-left font-medium pr-4">#  Ativo</th>
                <th className="pb-2 text-right font-medium pr-3">USD</th>
                <th className="pb-2 text-right font-medium pr-3">BRL</th>
                <th className="pb-2 text-right font-medium pr-3">Mkt Cap</th>
                <th className="pb-2 text-right font-medium pr-3">Vol 24h</th>
                <th className="pb-2 text-right font-medium pr-3">1D</th>
                <th className="pb-2 text-right font-medium pr-3">1S</th>
                <th className="pb-2 text-right font-medium pr-3">1M</th>
                <th className="pb-2 text-right font-medium pr-3">12M</th>
                <th className="pb-2 text-right font-medium">7d chart</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c, i) => (
                <tr key={c.id} className="border-b border-surface-border/40 hover:bg-surface-muted/30 transition-colors">
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-flat w-4 text-right">{i + 1}</span>
                      {c.image && (
                        <Image src={c.image} alt={c.name} width={20} height={20} className="rounded-full" unoptimized />
                      )}
                      <div>
                        <div className="font-semibold text-white">{c.symbol}</div>
                        <div className="text-[10px] text-flat">{c.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-white">
                    ${formatNumber(c.value, c.value < 1 ? 6 : 2)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-flat">
                    {c.priceBRL != null ? `R$ ${formatNumber(c.priceBRL, c.priceBRL < 1 ? 4 : 2)}` : '—'}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-flat">
                    {formatLarge(c.marketCap)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-flat">
                    {formatLarge(c.volume24h)}
                  </td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1d} showIcon={false} /></td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1w} showIcon={false} /></td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1m} showIcon={false} /></td>
                  <td className="py-2.5 pr-3 text-right"><ChangeChip value={c.change1y} showIcon={false} /></td>
                  <td className="py-2.5">
                    <div className="w-20 ml-auto">
                      <MiniChart data={c.sparkline} />
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr><td colSpan={10} className="py-6 text-center text-flat">Dados indisponíveis</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
