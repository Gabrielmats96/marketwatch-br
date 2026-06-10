// src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calcula variação percentual entre dois valores.
 * Retorna null se qualquer valor for inválido.
 */
export function calcChange(current: number, previous: number): number | null {
  if (!previous || !current || isNaN(previous) || isNaN(current)) return null
  return ((current - previous) / Math.abs(previous)) * 100
}

/**
 * Formata número como moeda brasileira
 */
export function formatBRL(value: number | null): string {
  if (value === null || isNaN(value)) return '—'
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 }).format(value)
}

/**
 * Formata número como USD
 */
export function formatUSD(value: number | null, decimals = 2): string {
  if (value === null || isNaN(value)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: decimals }).format(value)
}

/**
 * Formata variação percentual com sinal
 */
export function formatChange(value: number | null, decimals = 2): string {
  if (value === null || isNaN(value)) return '—'
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

/**
 * Formata números grandes (market cap, volume)
 */
export function formatLarge(value: number | null): string {
  if (value === null || isNaN(value)) return '—'
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
  if (value >= 1e9)  return `$${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6)  return `$${(value / 1e6).toFixed(2)}M`
  return `$${value.toFixed(0)}`
}

/**
 * Formata volume em BRL
 */
export function formatVolumeBRL(value: number | null): string {
  if (value === null || isNaN(value)) return '—'
  if (value >= 1e9)  return `R$ ${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6)  return `R$ ${(value / 1e6).toFixed(2)}M`
  if (value >= 1e3)  return `R$ ${(value / 1e3).toFixed(1)}K`
  return `R$ ${value.toFixed(0)}`
}

/**
 * Retorna classe de cor baseada na variação
 */
export function changeColor(value: number | null): string {
  if (value === null || isNaN(value)) return 'text-flat'
  if (value > 0) return 'text-up'
  if (value < 0) return 'text-down'
  return 'text-flat'
}

/**
 * Formata data/hora para exibição em pt-BR
 */
export function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short', timeStyle: 'short'
  }).format(new Date(iso))
}

/**
 * Formata número genérico com separadores BR
 */
export function formatNumber(value: number | null, decimals = 2): string {
  if (value === null || isNaN(value)) return '—'
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
}
