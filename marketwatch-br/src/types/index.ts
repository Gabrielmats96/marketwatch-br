// src/types/index.ts
// Tipos centrais do MarketWatch BR

export interface PriceData {
  value: number
  change1d: number | null   // variação % 1 dia
  change1w: number | null   // variação % 1 semana
  change1m: number | null   // variação % 1 mês
  change6m: number | null   // variação % 6 meses
  change1y: number | null   // variação % 12 meses
  changeYTD: number | null  // variação % ano vigente
  sparkline?: number[]      // últimos 30 pontos para mini gráfico
  lastUpdated: string       // ISO string
  source: string
}

export interface FixedIncomeIndicator {
  name: string
  code: string
  valueMonthly: number | null   // % ao mês
  valueAnnual:  number | null   // % ao ano
  changeMonth:  number | null
  change12m:    number | null
  lastDate:     string | null
  source: string
}

export interface StockIndex extends PriceData {
  name: string
  ticker: string
  currency?: string
}

export interface SectorData {
  name: string
  slug: string
  icon: string
  change1d:  number | null
  change1w:  number | null
  change1m:  number | null
  change6m:  number | null
  change1y:  number | null
  changeYTD: number | null
  stocks: SectorStock[]
  source: string
}

export interface SectorStock {
  name:      string
  ticker:    string
  price:     number | null
  change1d:  number | null
  change1w:  number | null
  change1m:  number | null
  change6m:  number | null
  change1y:  number | null
  changeYTD: number | null
  volume:    number | null
  sparkline: number[]
  source:    string
}

export interface CurrencyPair extends PriceData {
  name:  string
  pair:  string       // ex: "USD/BRL"
  flag?: string
}

export interface Commodity extends PriceData {
  name:   string
  ticker: string
  unit:   string      // ex: "USD/oz", "USD/bbl"
}

export interface Crypto extends PriceData {
  id:          string
  name:        string
  symbol:      string
  image:       string
  priceBRL:    number | null
  marketCap:   number | null
  volume24h:   number | null
}

export interface DashboardState {
  fixedIncome:      FixedIncomeIndicator[]
  brazilIndices:    StockIndex[]
  sectors:          SectorData[]
  intlIndices:      StockIndex[]
  currencies:       CurrencyPair[]
  commodities:      Commodity[]
  cryptos:          Crypto[]
  lastUpdated:      string | null
  loading:          boolean
  errors:           Record<string, string>
}

export type SortOrder = 'change1d_asc' | 'change1d_desc' | 'change1y_desc' | 'volume_desc' | 'default'
export type ThemeMode = 'dark' | 'light'
export type ActiveSection = 'all' | 'renda-fixa' | 'renda-variavel' | 'setores' | 'internacional' | 'moedas' | 'commodities' | 'cripto'
