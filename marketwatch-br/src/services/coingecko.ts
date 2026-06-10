// src/services/coingecko.ts
// CoinGecko API — plano gratuito (sem chave) para as 10 maiores cryptos por volume
// Documentação: https://www.coingecko.com/api/documentation
// Limite gratuito: ~10-30 req/min — o cache de 2 min garante uso dentro do limite
//
// Para usar CoinGecko Pro (aumenta rate limits):
//   1. Defina COINGECKO_API_KEY no .env
//   2. Mude a URL base para https://pro-api.coingecko.com/api/v3/
//   3. Adicione header "x-cg-pro-api-key": process.env.COINGECKO_API_KEY

import { cachedFetch } from '@/lib/cache'
import type { Crypto } from '@/types'

const BASE        = 'https://api.coingecko.com/api/v3'
const API_KEY     = process.env.COINGECKO_API_KEY
const CACHE_TTL   = parseInt(process.env.CACHE_TTL_CRIPTO || '120')

interface CGCoin {
  id:                             string
  symbol:                         string
  name:                           string
  image:                          string
  current_price:                  number
  market_cap:                     number
  total_volume:                   number
  price_change_percentage_24h:    number | null
  price_change_percentage_7d_in_currency:  number | null
  price_change_percentage_30d_in_currency: number | null
  price_change_percentage_1y_in_currency:  number | null
  sparkline_in_7d?:               { price: number[] }
}

export async function getCryptos(): Promise<Crypto[]> {
  return cachedFetch('coingecko:top10', async () => {
    const headers: Record<string, string> = { 'Accept': 'application/json' }
    if (API_KEY) headers['x-cg-pro-api-key'] = API_KEY

    // Busca top 10 por volume, com sparkline e variações múltiplos períodos
    const params = new URLSearchParams({
      vs_currency:             'usd',
      order:                   'volume_desc',
      per_page:                '10',
      page:                    '1',
      sparkline:               'true',
      price_change_percentage: '24h,7d,30d,1y',
    })

    const res = await fetch(`${BASE}/coins/markets?${params}`, {
      headers,
      next: { revalidate: CACHE_TTL },
    })

    if (!res.ok) throw new Error(`CoinGecko: ${res.status} ${res.statusText}`)
    const coins: CGCoin[] = await res.json()

    // Cotação BRL — busca separada para conversão
    let brlRate = 5.2 // fallback
    try {
      const rateRes = await fetch(`${BASE}/simple/price?ids=tether&vs_currencies=brl`, { headers })
      if (rateRes.ok) {
        const rateData = await rateRes.json()
        // Usa USDT como proxy de USD/BRL
        brlRate = rateData?.tether?.brl ?? brlRate
      }
    } catch { /* usa fallback */ }

    return coins.map((c): Crypto => ({
      id:          c.id,
      name:        c.name,
      symbol:      c.symbol.toUpperCase(),
      image:       c.image,
      value:       c.current_price,
      priceBRL:    c.current_price * brlRate,
      marketCap:   c.market_cap,
      volume24h:   c.total_volume,
      change1d:    c.price_change_percentage_24h,
      change1w:    c.price_change_percentage_7d_in_currency ?? null,
      change1m:    c.price_change_percentage_30d_in_currency ?? null,
      change6m:    null,
      change1y:    c.price_change_percentage_1y_in_currency ?? null,
      changeYTD:   null,
      sparkline:   (c.sparkline_in_7d?.price ?? []).slice(-30),
      lastUpdated: new Date().toISOString(),
      source:      'CoinGecko',
    }))
  }, CACHE_TTL)
}
