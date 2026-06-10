// src/hooks/useDashboard.ts
'use client'
import { useState, useCallback, useEffect } from 'react'
import type { DashboardState } from '@/types'

const INITIAL_STATE: DashboardState = {
  fixedIncome:   [],
  brazilIndices: [],
  sectors:       [],
  intlIndices:   [],
  currencies:    [],
  commodities:   [],
  cryptos:       [],
  lastUpdated:   null,
  loading:       true,
  errors:        {},
}

async function fetchEndpoint<T>(path: string): Promise<{ data: T; error?: string }> {
  try {
    const res  = await fetch(path, { cache: 'no-store' })
    const json = await res.json()
    return { data: json.data ?? [], error: json.ok ? undefined : json.error }
  } catch (e) {
    return { data: [] as unknown as T, error: String(e) }
  }
}

export function useDashboard() {
  const [state, setState] = useState<DashboardState>(INITIAL_STATE)

  const refresh = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, errors: {} }))

    // Carrega todas as seções em paralelo — falha parcial não bloqueia o resto
    const [fi, bi, sec, ii, cur, com, cry] = await Promise.all([
      fetchEndpoint('/api/fixed-income'),
      fetchEndpoint('/api/brazil-indices'),
      fetchEndpoint('/api/sectors'),
      fetchEndpoint('/api/intl-indices'),
      fetchEndpoint('/api/currencies'),
      fetchEndpoint('/api/commodities'),
      fetchEndpoint('/api/cryptos'),
    ])

    const errors: Record<string, string> = {}
    if (fi.error)  errors['renda-fixa']    = fi.error
    if (bi.error)  errors['ibovespa']      = bi.error
    if (sec.error) errors['setores']       = sec.error
    if (ii.error)  errors['internacional'] = ii.error
    if (cur.error) errors['moedas']        = cur.error
    if (com.error) errors['commodities']   = com.error
    if (cry.error) errors['cripto']        = cry.error

    setState({
      fixedIncome:   fi.data  as DashboardState['fixedIncome'],
      brazilIndices: bi.data  as DashboardState['brazilIndices'],
      sectors:       sec.data as DashboardState['sectors'],
      intlIndices:   ii.data  as DashboardState['intlIndices'],
      currencies:    cur.data as DashboardState['currencies'],
      commodities:   com.data as DashboardState['commodities'],
      cryptos:       cry.data as DashboardState['cryptos'],
      lastUpdated:   new Date().toISOString(),
      loading:       false,
      errors,
    })
  }, [])

  // Carrega automaticamente ao montar
  useEffect(() => { refresh() }, [refresh])

  // Auto-refresh a cada 5 minutos
  useEffect(() => {
    const id = setInterval(refresh, 5 * 60 * 1000)
    return () => clearInterval(id)
  }, [refresh])

  return { ...state, refresh }
}
