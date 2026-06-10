// src/components/dashboard/Dashboard.tsx
'use client'
import { useState, useEffect } from 'react'
import { useDashboard }  from '@/hooks/useDashboard'
import { Navbar }        from './Navbar'
import { TopBar }        from './TopBar'
import { FixedIncomeSection } from './FixedIncome'
import { IndicesSection }     from './IndicesSection'
import { SectorsSection }     from './SectorsSection'
import { CurrenciesSection }  from './CurrenciesSection'
import { CommoditiesSection } from './CommoditiesSection'
import { CryptoSection }      from './CryptoSection'
import type { ActiveSection, ThemeMode } from '@/types'

export function Dashboard() {
  const state = useDashboard()
  const [section, setSection] = useState<ActiveSection>('all')
  const [theme,   setTheme]   = useState<ThemeMode>('dark')

  // Sincroniza theme com <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark',  theme === 'dark')
    document.documentElement.classList.toggle('light', theme === 'light')
  }, [theme])

  const show = (s: ActiveSection) => section === 'all' || section === s

  return (
    <div className="min-h-screen bg-surface text-white">
      <Navbar
        loading={state.loading}
        lastUpdated={state.lastUpdated}
        activeSection={section}
        theme={theme}
        onRefresh={state.refresh}
        onSection={setSection}
        onTheme={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
      />

      <main className="max-w-screen-2xl mx-auto px-4 lg:px-6 py-6 space-y-5">
        <TopBar state={state} loading={state.loading} />

        {show('renda-fixa') && (
          <FixedIncomeSection
            data={state.fixedIncome}
            loading={state.loading}
            error={state.errors['renda-fixa']}
          />
        )}

        {show('renda-variavel') && (
          <IndicesSection
            id="renda-variavel"
            title="Renda Variável — Índices Brasil"
            source="Yahoo Finance / B3"
            data={state.brazilIndices}
            loading={state.loading}
            error={state.errors['ibovespa']}
          />
        )}

        {show('setores') && (
          <SectorsSection
            data={state.sectors}
            loading={state.loading}
            error={state.errors['setores']}
          />
        )}

        {show('internacional') && (
          <IndicesSection
            id="internacional"
            title="Indicadores Internacionais"
            source="Yahoo Finance"
            data={state.intlIndices}
            loading={state.loading}
            error={state.errors['internacional']}
          />
        )}

        {show('moedas') && (
          <CurrenciesSection
            data={state.currencies}
            loading={state.loading}
            error={state.errors['moedas']}
          />
        )}

        {show('commodities') && (
          <CommoditiesSection
            data={state.commodities}
            loading={state.loading}
            error={state.errors['commodities']}
          />
        )}

        {show('cripto') && (
          <CryptoSection
            data={state.cryptos}
            loading={state.loading}
            error={state.errors['cripto']}
          />
        )}

        <footer className="pt-4 pb-8 text-center">
          <p className="text-[10px] text-flat font-mono">
            MarketWatch BR — Dados com fins informativos. Não constitui recomendação de investimento.
            Fontes: BCB SGS · Yahoo Finance · CoinGecko · Brapi.dev
          </p>
        </footer>
      </main>
    </div>
  )
}
