// src/components/dashboard/Navbar.tsx
'use client'
import { RefreshCw, Sun, Moon } from 'lucide-react'
import { SearchBar } from './SearchBar'
import { formatDateTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { ActiveSection } from '@/types'

const NAV_ITEMS: { id: ActiveSection; label: string }[] = [
  { id: 'all',           label: 'Todos' },
  { id: 'renda-fixa',   label: 'Renda Fixa' },
  { id: 'renda-variavel', label: 'B3' },
  { id: 'setores',      label: 'Setores' },
  { id: 'internacional', label: 'Internacional' },
  { id: 'moedas',       label: 'Moedas' },
  { id: 'commodities',  label: 'Commodities' },
  { id: 'cripto',       label: 'Cripto' },
]

interface Props {
  loading:       boolean
  lastUpdated:   string | null
  activeSection: ActiveSection
  theme:         'dark' | 'light'
  onRefresh:     () => void
  onSection:     (s: ActiveSection) => void
  onTheme:       () => void
}

export function Navbar({ loading, lastUpdated, activeSection, theme, onRefresh, onSection, onTheme }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-surface-border bg-surface/95 backdrop-blur-sm">
      <div className="max-w-screen-2xl mx-auto px-4 lg:px-6">
        {/* Top row */}
        <div className="flex items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-md bg-brand-500 flex items-center justify-center">
                <span className="text-white text-xs font-bold">M</span>
              </div>
              <span className="font-bold text-white text-sm tracking-tight hidden sm:block">
                MarketWatch <span className="text-brand-500">BR</span>
              </span>
            </div>
          </div>

          <SearchBar />

          <div className="flex items-center gap-2 shrink-0">
            {lastUpdated && (
              <span className="text-[10px] text-flat font-mono hidden lg:block">
                Atualizado: {formatDateTime(lastUpdated)}
              </span>
            )}
            <button
              onClick={onTheme}
              className="p-1.5 rounded-lg text-flat hover:text-white hover:bg-surface-muted transition-colors"
              title="Alternar tema"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs font-medium transition-colors"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>
          </div>
        </div>

        {/* Section filter */}
        <div className="flex gap-1 pb-2 overflow-x-auto scrollbar-hide">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => onSection(item.id)}
              className={cn(
                'px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                activeSection === item.id
                  ? 'bg-brand-600 text-white'
                  : 'text-flat hover:text-white hover:bg-surface-muted'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
