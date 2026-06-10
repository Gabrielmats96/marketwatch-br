// src/services/bcb.ts
// Banco Central do Brasil — SGS API
// Documentação: https://api.bcb.gov.br/dados/serie/bcdata.sgs.{codigo}/dados/ultimos/{n}?formato=json
// Todas as séries são públicas e não requerem autenticação

import { cachedFetch } from '@/lib/cache'
import { calcChange } from '@/lib/utils'
import type { FixedIncomeIndicator } from '@/types'

const BCB_BASE = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs'
const CACHE_TTL = parseInt(process.env.CACHE_TTL_RENDA_FIXA || '3600')

// Códigos SGS dos indicadores
// Consulte mais séries em: https://www3.bcb.gov.br/sgspub/
const SERIES: Record<string, { code: number; name: string; isAnnual?: boolean }> = {
  selic:  { code: 432,  name: 'Taxa Selic', isAnnual: true },
  cdi:    { code: 4389, name: 'CDI' },
  ipca:   { code: 433,  name: 'IPCA' },
  igpm:   { code: 189,  name: 'IGP-M' },
  tr:     { code: 226,  name: 'TR' },
}

interface BCBEntry {
  data:  string   // "DD/MM/YYYY"
  valor: string
}

async function fetchSeries(code: number, n = 14): Promise<BCBEntry[]> {
  const url = `${BCB_BASE}.${code}/dados/ultimos/${n}?formato=json`
  const res = await fetch(url, { next: { revalidate: CACHE_TTL } })
  if (!res.ok) throw new Error(`BCB série ${code}: ${res.status}`)
  return res.json()
}

function parseBCB(entries: BCBEntry[]): { current: number; prev1m: number | null; prev12m: number | null; lastDate: string } {
  const valid = entries.filter(e => e.valor && !isNaN(parseFloat(e.valor)))
  if (!valid.length) throw new Error('Sem dados válidos')
  const current  = parseFloat(valid[valid.length - 1].valor)
  const prev1m   = valid.length >= 2  ? parseFloat(valid[valid.length - 2].valor)  : null
  const prev12m  = valid.length >= 13 ? parseFloat(valid[valid.length - 13].valor) : null
  const lastDate = valid[valid.length - 1].data
  return { current, prev1m, prev12m, lastDate }
}

export async function getFixedIncomeIndicators(): Promise<FixedIncomeIndicator[]> {
  return cachedFetch('bcb:fixed_income', async () => {
    const results: FixedIncomeIndicator[] = []

    for (const [key, meta] of Object.entries(SERIES)) {
      try {
        const entries = await fetchSeries(meta.code, 14)
        const { current, prev1m, prev12m, lastDate } = parseBCB(entries)

        // Selic é anual direto; os demais são mensais — acumular 12m seria correto mas
        // para exibição usamos o valor do período como está na série oficial
        results.push({
          name:         meta.name,
          code:         key,
          valueMonthly: meta.isAnnual ? null : current,
          valueAnnual:  meta.isAnnual ? current : null,
          changeMonth:  calcChange(current, prev1m ?? 0),
          change12m:    calcChange(current, prev12m ?? 0),
          lastDate,
          source:       'Banco Central do Brasil (SGS)',
        })
      } catch (err) {
        console.error(`BCB ${key}:`, err)
        // Retorna placeholder com erro sinalizado
        results.push({
          name:         meta.name,
          code:         key,
          valueMonthly: null,
          valueAnnual:  null,
          changeMonth:  null,
          change12m:    null,
          lastDate:     null,
          source:       'Banco Central do Brasil (SGS)',
        })
      }
    }

    return results
  }, CACHE_TTL)
}
