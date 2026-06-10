// src/services/market.ts
// Serviço de mercado: índices, ações, moedas e commodities
// Fonte primária: Yahoo Finance (via endpoint público não oficial — sem chave)
// Alternativa:    Brapi.dev (token via BRAPI_TOKEN, plano gratuito disponível)
//
// PARA TROCAR A FONTE:
//   1. Implemente um novo `fetchQuote` abaixo
//   2. Ajuste a função que consome no BRAPI_TOKEN env
//   3. O restante do código permanece igual

import { cachedFetch } from '@/lib/cache'
import { calcChange } from '@/lib/utils'
import type { StockIndex, CurrencyPair, Commodity, SectorData, SectorStock } from '@/types'

const CACHE_INDICES   = parseInt(process.env.CACHE_TTL_INDICES    || '300')
const CACHE_MOEDAS    = parseInt(process.env.CACHE_TTL_MOEDAS     || '180')
const CACHE_COMMODITIES = parseInt(process.env.CACHE_TTL_COMMODITIES || '300')
const BRAPI_TOKEN     = process.env.BRAPI_TOKEN || ''

// ───────────────────────────────────────────────────────────────
// BAIXO NÍVEL: fetchers
// ───────────────────────────────────────────────────────────────

/**
 * Yahoo Finance — quote summary (sem autenticação, rate limit generoso)
 * Troque esta função por outra fonte se o Yahoo mudar o endpoint
 */
async function fetchYahooQuotes(tickers: string[]): Promise<Record<string, YahooQuote>> {
  const symbols = tickers.join(',')
  const url = `https://query1.finance.yahoo.com/v8/finance/spark?symbols=${symbols}&range=1mo&interval=1d`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
    next: { revalidate: 60 },
  })
  if (!res.ok) throw new Error(`Yahoo Finance: ${res.status}`)
  const json = await res.json()
  return json.spark?.result?.reduce((acc: Record<string, YahooQuote>, item: YahooSparkItem) => {
    acc[item.symbol] = item.response[0]
    return acc
  }, {}) ?? {}
}

/**
 * Brapi.dev — alternativa para ativos B3
 * Documentação: https://brapi.dev/docs
 */
async function fetchBrapiQuotes(tickers: string[]): Promise<Record<string, BrapiQuote>> {
  if (!tickers.length) return {}
  const token   = BRAPI_TOKEN ? `?token=${BRAPI_TOKEN}` : ''
  const symbols = tickers.join(',')
  const url = `https://brapi.dev/api/quote/${symbols}${token}`
  const res = await fetch(url, { next: { revalidate: 60 } })
  if (!res.ok) throw new Error(`Brapi: ${res.status}`)
  const json = await res.json()
  return (json.results as BrapiQuote[]).reduce((acc, q) => {
    acc[q.symbol] = q
    return acc
  }, {} as Record<string, BrapiQuote>)
}

// ───────────────────────────────────────────────────────────────
// TIPOS INTERNOS
// ───────────────────────────────────────────────────────────────

interface YahooQuote {
  symbol:              string
  close:               number[]
  timestamp:           number[]
  chartPreviousClose:  number
  currentTradingPeriod?: { regular?: { start: number } }
}

interface YahooSparkItem {
  symbol:   string
  response: YahooQuote[]
}

interface BrapiQuote {
  symbol:                     string
  shortName:                  string
  longName:                   string
  currency:                   string
  regularMarketPrice:         number
  regularMarketChange:        number
  regularMarketChangePercent: number
  regularMarketPreviousClose: number
  regularMarketVolume:        number
  historicalDataPrice?:       Array<{ date: number; close: number }>
}

// ───────────────────────────────────────────────────────────────
// HELPERS
// ───────────────────────────────────────────────────────────────

function sparklineFromYahoo(q: YahooQuote): number[] {
  return (q.close ?? []).slice(-30).filter(v => v != null)
}

function buildPriceDataFromBrapi(q: BrapiQuote, sparkline: number[]) {
  const price   = q.regularMarketPrice
  const hist    = (q.historicalDataPrice ?? []).map(h => h.close).filter(Boolean)
  const p1w     = hist.length >= 6  ? hist[hist.length - 6]  : null
  const p1m     = hist.length >= 22 ? hist[hist.length - 22] : null
  const p6m     = hist.length >= 126 ? hist[hist.length - 126] : null
  const p12m    = hist.length >= 252 ? hist[0] : null
  return {
    value:       price,
    change1d:    q.regularMarketChangePercent ?? null,
    change1w:    calcChange(price, p1w!),
    change1m:    calcChange(price, p1m!),
    change6m:    calcChange(price, p6m!),
    change1y:    calcChange(price, p12m!),
    changeYTD:   null,   // requer preço de 1/Jan — adicione se necessário
    sparkline:   sparkline,
    lastUpdated: new Date().toISOString(),
    source:      'Brapi.dev / B3',
  }
}

// ───────────────────────────────────────────────────────────────
// ÍNDICES BRASILEIROS
// ───────────────────────────────────────────────────────────────

const BRAZIL_INDICES = [
  { ticker: '^BVSP',    name: 'Ibovespa' },
  { ticker: 'SMAL11.SA', name: 'Small Cap (SMAL11)' },
  { ticker: 'BRAX11.SA', name: 'IBrX 100 (BRAX11)' },
  { ticker: 'IDIV11.SA', name: 'IDIV (IDIV11)' },
]

export async function getBrazilIndices(): Promise<StockIndex[]> {
  return cachedFetch('market:brazil_indices', async () => {
    try {
      const tickers = BRAZIL_INDICES.map(i => i.ticker)
      const quotes  = await fetchYahooQuotes(tickers)

      return BRAZIL_INDICES.map(({ ticker, name }): StockIndex => {
        const q = quotes[ticker]
        if (!q || !q.close?.length) return buildEmptyIndex(ticker, name)
        const close    = q.close.filter(v => v != null)
        const current  = close[close.length - 1]
        const prev1d   = q.chartPreviousClose
        const prev1w   = close.length >= 6  ? close[close.length - 6]  : null
        const prev1m   = close.length >= 22 ? close[close.length - 22] : null
        const sparkline = close.slice(-30)

        return {
          name, ticker,
          value:       current,
          change1d:    calcChange(current, prev1d),
          change1w:    calcChange(current, prev1w!),
          change1m:    calcChange(current, prev1m!),
          change6m:    null,
          change1y:    null,
          changeYTD:   null,
          sparkline,
          lastUpdated: new Date().toISOString(),
          source:      'Yahoo Finance / B3',
        }
      })
    } catch {
      return BRAZIL_INDICES.map(({ ticker, name }) => buildEmptyIndex(ticker, name))
    }
  }, CACHE_INDICES)
}

// ───────────────────────────────────────────────────────────────
// SETORES DA B3
// ───────────────────────────────────────────────────────────────

// Para adicionar ou remover setores, edite este objeto.
// Os tickers devem ser válidos no Yahoo Finance (sufixo .SA para B3).
export const SECTOR_DEFINITIONS: Record<string, { name: string; icon: string; stocks: Array<{ ticker: string; name: string }> }> = {
  financeiro: {
    name: 'Financeiro', icon: '🏦',
    stocks: [
      { ticker: 'ITUB4.SA', name: 'Itaú Unibanco' },
      { ticker: 'BBDC4.SA', name: 'Bradesco' },
      { ticker: 'B3SA3.SA', name: 'B3' },
      { ticker: 'BBAS3.SA', name: 'Banco do Brasil' },
      { ticker: 'SANB11.SA', name: 'Santander BR' },
      { ticker: 'IRBR3.SA', name: 'IRB Brasil RE' },
      { ticker: 'BPAC11.SA', name: 'BTG Pactual' },
    ],
  },
  eletrico: {
    name: 'Elétrico', icon: '⚡',
    stocks: [
      { ticker: 'ELET3.SA',  name: 'Eletrobras ON' },
      { ticker: 'ELET6.SA',  name: 'Eletrobras PNB' },
      { ticker: 'CPFE3.SA',  name: 'CPFL Energia' },
      { ticker: 'EGIE3.SA',  name: 'Engie Brasil' },
      { ticker: 'ENEV3.SA',  name: 'Eneva' },
      { ticker: 'TAEE11.SA', name: 'Taesa' },
      { ticker: 'CMIG4.SA',  name: 'Cemig' },
    ],
  },
  saude: {
    name: 'Saúde', icon: '🏥',
    stocks: [
      { ticker: 'RDOR3.SA', name: 'Rede D\'Or' },
      { ticker: 'HAPV3.SA', name: 'Hapvida' },
      { ticker: 'FLRY3.SA', name: 'Fleury' },
      { ticker: 'DASA3.SA', name: 'Diagnósticos da América' },
      { ticker: 'HYPE3.SA', name: 'Hypera Pharma' },
      { ticker: 'QUAL3.SA', name: 'Qualicorp' },
      { ticker: 'PNVL3.SA', name: 'Dimed' },
    ],
  },
  alimentos: {
    name: 'Alimentos e Bebidas', icon: '🌾',
    stocks: [
      { ticker: 'ABEV3.SA', name: 'Ambev' },
      { ticker: 'JBSS3.SA', name: 'JBS' },
      { ticker: 'BRFS3.SA', name: 'BRF' },
      { ticker: 'MRFG3.SA', name: 'Marfrig' },
      { ticker: 'BEEF3.SA', name: 'Minerva Foods' },
      { ticker: 'SLCE3.SA', name: 'SLC Agrícola' },
      { ticker: 'SMTO3.SA', name: 'São Martinho' },
    ],
  },
  saneamento: {
    name: 'Saneamento', icon: '💧',
    stocks: [
      { ticker: 'SBSP3.SA', name: 'Sabesp' },
      { ticker: 'CSMG3.SA', name: 'Copasa' },
      { ticker: 'SAPR11.SA', name: 'Sanepar' },
      { ticker: 'IGUС3.SA', name: 'Iguá Saneamento' },
      { ticker: 'AEGP3.SA', name: 'Aegea' },
      { ticker: 'CSAN3.SA', name: 'Cosan' },
      { ticker: 'TRPL4.SA', name: 'Transmissão Paulista' },
    ],
  },
  construcao: {
    name: 'Construção Civil', icon: '🏗️',
    stocks: [
      { ticker: 'MRVE3.SA', name: 'MRV Engenharia' },
      { ticker: 'CYRE3.SA', name: 'Cyrela' },
      { ticker: 'EZTC3.SA', name: 'EZTEC' },
      { ticker: 'EVEN3.SA', name: 'Even' },
      { ticker: 'TEND3.SA', name: 'Tenda' },
      { ticker: 'DIRR3.SA', name: 'Direcional' },
      { ticker: 'PLPL3.SA', name: 'Plano&Plano' },
    ],
  },
  petroleo: {
    name: 'Petróleo e Gás', icon: '🛢️',
    stocks: [
      { ticker: 'PETR4.SA', name: 'Petrobras PN' },
      { ticker: 'PETR3.SA', name: 'Petrobras ON' },
      { ticker: 'PRIO3.SA', name: 'PetroRio' },
      { ticker: 'RECV3.SA', name: 'PetroRecôncavo' },
      { ticker: 'RRRP3.SA', name: '3R Petroleum' },
      { ticker: 'UGPA3.SA', name: 'Ultrapar' },
      { ticker: 'CSAN3.SA', name: 'Cosan' },
    ],
  },
  mineracao: {
    name: 'Mineração e Siderurgia', icon: '⛏️',
    stocks: [
      { ticker: 'VALE3.SA',  name: 'Vale' },
      { ticker: 'CSNA3.SA',  name: 'CSN' },
      { ticker: 'GGBR4.SA',  name: 'Gerdau PN' },
      { ticker: 'USIM5.SA',  name: 'Usiminas' },
      { ticker: 'CMIN3.SA',  name: 'CSN Mineração' },
      { ticker: 'GOAU4.SA',  name: 'Metalúrgica Gerdau' },
      { ticker: 'BRAP4.SA',  name: 'Bradespar' },
    ],
  },
}

export async function getSectors(): Promise<SectorData[]> {
  return cachedFetch('market:sectors', async () => {
    const allTickers = Object.values(SECTOR_DEFINITIONS).flatMap(s => s.stocks.map(st => st.ticker))
    let quotes: Record<string, YahooQuote> = {}
    try { quotes = await fetchYahooQuotes(allTickers) } catch { /* usa dados vazios */ }

    return Object.entries(SECTOR_DEFINITIONS).map(([slug, def]): SectorData => {
      const stocksData: SectorStock[] = def.stocks.map(({ ticker, name }): SectorStock => {
        const q = quotes[ticker]
        if (!q || !q.close?.length) return buildEmptySectorStock(ticker, name)
        const close   = q.close.filter(v => v != null)
        const current = close[close.length - 1]
        const prev1d  = q.chartPreviousClose
        const prev1w  = close.length >= 6  ? close[close.length - 6]  : null
        const prev1m  = close.length >= 22 ? close[close.length - 22] : null
        return {
          name, ticker,
          price:    current,
          change1d: calcChange(current, prev1d),
          change1w: calcChange(current, prev1w!),
          change1m: calcChange(current, prev1m!),
          change6m: null, change1y: null, changeYTD: null,
          volume:   null,
          sparkline: close.slice(-30),
          source:   'Yahoo Finance / B3',
        }
      })

      // Variação do setor = média das variações das ações
      const validChanges1d = stocksData.map(s => s.change1d).filter((v): v is number => v !== null)
      const avg1d = validChanges1d.length ? validChanges1d.reduce((a, b) => a + b, 0) / validChanges1d.length : null

      return {
        name: def.name, slug, icon: def.icon,
        change1d: avg1d, change1w: null, change1m: null,
        change6m: null, change1y: null, changeYTD: null,
        stocks: stocksData,
        source: 'Yahoo Finance / B3',
      }
    })
  }, CACHE_INDICES)
}

// ───────────────────────────────────────────────────────────────
// ÍNDICES INTERNACIONAIS
// ───────────────────────────────────────────────────────────────

const INTL_INDICES = [
  { ticker: '^GSPC',   name: 'S&P 500' },
  { ticker: '^DJI',    name: 'Dow Jones' },
  { ticker: '^IXIC',   name: 'Nasdaq' },
  { ticker: '^HSI',    name: 'Hang Seng' },
  { ticker: '^FTSE',   name: 'FTSE 100' },
  { ticker: 'URTH',    name: 'MSCI World (ETF)' },
  { ticker: 'EEM',     name: 'MSCI Emerging (ETF)' },
  { ticker: '^VIX',    name: 'VIX' },
]

export async function getIntlIndices(): Promise<StockIndex[]> {
  return cachedFetch('market:intl_indices', async () => {
    try {
      const tickers = INTL_INDICES.map(i => i.ticker)
      const quotes  = await fetchYahooQuotes(tickers)
      return INTL_INDICES.map(({ ticker, name }): StockIndex => {
        const q = quotes[ticker]
        if (!q || !q.close?.length) return buildEmptyIndex(ticker, name)
        const close    = q.close.filter(v => v != null)
        const current  = close[close.length - 1]
        const prev1d   = q.chartPreviousClose
        const prev1w   = close.length >= 6  ? close[close.length - 6]  : null
        const prev1m   = close.length >= 22 ? close[close.length - 22] : null
        return {
          name, ticker,
          value:       current,
          change1d:    calcChange(current, prev1d),
          change1w:    calcChange(current, prev1w!),
          change1m:    calcChange(current, prev1m!),
          change6m:    null, change1y: null, changeYTD: null,
          sparkline:   close.slice(-30),
          lastUpdated: new Date().toISOString(),
          source:      'Yahoo Finance',
        }
      })
    } catch {
      return INTL_INDICES.map(({ ticker, name }) => buildEmptyIndex(ticker, name))
    }
  }, CACHE_INDICES)
}

// ───────────────────────────────────────────────────────────────
// MOEDAS
// ───────────────────────────────────────────────────────────────

const CURRENCY_PAIRS = [
  { ticker: 'BRL=X',    name: 'Dólar/BRL',  pair: 'USD/BRL', flag: '🇺🇸' },
  { ticker: 'EURBRL=X', name: 'Euro/BRL',   pair: 'EUR/BRL', flag: '🇪🇺' },
  { ticker: 'JPYBRL=X', name: 'Iene/BRL',   pair: 'JPY/BRL', flag: '🇯🇵' },
  { ticker: 'GBPBRL=X', name: 'Libra/BRL',  pair: 'GBP/BRL', flag: '🇬🇧' },
]

export async function getCurrencies(): Promise<CurrencyPair[]> {
  return cachedFetch('market:currencies', async () => {
    try {
      const tickers = CURRENCY_PAIRS.map(c => c.ticker)
      const quotes  = await fetchYahooQuotes(tickers)
      return CURRENCY_PAIRS.map(({ ticker, name, pair, flag }): CurrencyPair => {
        const q = quotes[ticker]
        if (!q || !q.close?.length) return buildEmptyCurrency(ticker, name, pair, flag)
        const close   = q.close.filter(v => v != null)
        const current = close[close.length - 1]
        const prev1d  = q.chartPreviousClose
        const prev1w  = close.length >= 6  ? close[close.length - 6]  : null
        const prev1m  = close.length >= 22 ? close[close.length - 22] : null
        return {
          name, pair, flag,
          value:       current,
          change1d:    calcChange(current, prev1d),
          change1w:    calcChange(current, prev1w!),
          change1m:    calcChange(current, prev1m!),
          change6m:    null, change1y: null, changeYTD: null,
          sparkline:   close.slice(-30),
          lastUpdated: new Date().toISOString(),
          source:      'Yahoo Finance',
        }
      })
    } catch {
      return CURRENCY_PAIRS.map(({ ticker, name, pair, flag }) => buildEmptyCurrency(ticker, name, pair, flag))
    }
  }, CACHE_MOEDAS)
}

// ───────────────────────────────────────────────────────────────
// COMMODITIES
// ───────────────────────────────────────────────────────────────

const COMMODITY_LIST = [
  { ticker: 'GC=F',  name: 'Ouro',         unit: 'USD/oz' },
  { ticker: 'SI=F',  name: 'Prata',        unit: 'USD/oz' },
  { ticker: 'HG=F',  name: 'Cobre',        unit: 'USD/lb' },
  { ticker: 'SB=F',  name: 'Aço (Açúcar Demerara como proxy)', unit: 'USD/lb' },
  { ticker: 'CL=F',  name: 'Petróleo WTI', unit: 'USD/bbl' },
  { ticker: 'BZ=F',  name: 'Petróleo Brent', unit: 'USD/bbl' },
  { ticker: 'NG=F',  name: 'Gás Natural',  unit: 'USD/MMBtu' },
  { ticker: 'ZC=F',  name: 'Milho',        unit: 'USD/bu' },
  { ticker: 'ZS=F',  name: 'Soja',         unit: 'USD/bu' },
  { ticker: 'ZW=F',  name: 'Trigo',        unit: 'USD/bu' },
]

export async function getCommodities(): Promise<Commodity[]> {
  return cachedFetch('market:commodities', async () => {
    try {
      const tickers = COMMODITY_LIST.map(c => c.ticker)
      const quotes  = await fetchYahooQuotes(tickers)
      return COMMODITY_LIST.map(({ ticker, name, unit }): Commodity => {
        const q = quotes[ticker]
        if (!q || !q.close?.length) return buildEmptyCommodity(ticker, name, unit)
        const close   = q.close.filter(v => v != null)
        const current = close[close.length - 1]
        const prev1d  = q.chartPreviousClose
        const prev1w  = close.length >= 6  ? close[close.length - 6]  : null
        const prev1m  = close.length >= 22 ? close[close.length - 22] : null
        return {
          name, ticker, unit,
          value:       current,
          change1d:    calcChange(current, prev1d),
          change1w:    calcChange(current, prev1w!),
          change1m:    calcChange(current, prev1m!),
          change6m:    null, change1y: null, changeYTD: null,
          sparkline:   close.slice(-30),
          lastUpdated: new Date().toISOString(),
          source:      'Yahoo Finance / CME',
        }
      })
    } catch {
      return COMMODITY_LIST.map(({ ticker, name, unit }) => buildEmptyCommodity(ticker, name, unit))
    }
  }, CACHE_COMMODITIES)
}

// ───────────────────────────────────────────────────────────────
// FALLBACKS VAZIOS
// ───────────────────────────────────────────────────────────────

const EMPTY_PRICE = { value: 0, change1d: null, change1w: null, change1m: null, change6m: null, change1y: null, changeYTD: null, sparkline: [], lastUpdated: new Date().toISOString() }

function buildEmptyIndex(ticker: string, name: string): StockIndex {
  return { ...EMPTY_PRICE, name, ticker, source: 'Yahoo Finance — indisponível' }
}
function buildEmptyCurrency(ticker: string, name: string, pair: string, flag?: string): CurrencyPair {
  return { ...EMPTY_PRICE, name, pair, flag, source: 'Yahoo Finance — indisponível' }
}
function buildEmptyCommodity(ticker: string, name: string, unit: string): Commodity {
  return { ...EMPTY_PRICE, name, ticker, unit, source: 'Yahoo Finance — indisponível' }
}
function buildEmptySectorStock(ticker: string, name: string): SectorStock {
  return { name, ticker, price: null, change1d: null, change1w: null, change1m: null, change6m: null, change1y: null, changeYTD: null, volume: null, sparkline: [], source: 'Yahoo Finance — indisponível' }
}

// Export para uso nos route handlers
export { fetchBrapiQuotes, buildPriceDataFromBrapi }
