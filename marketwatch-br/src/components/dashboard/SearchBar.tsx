// src/components/dashboard/SearchBar.tsx
'use client'
import { useRef, useEffect } from 'react'
import { useSearch }  from '@/hooks/useSearch'
import { Search, X, ExternalLink } from 'lucide-react'

export function SearchBar() {
  const { query, results, loading, search, clear } = useSearch()
  const inputRef = useRef<HTMLInputElement>(null)
  const open     = results.length > 0 || (loading && query.length > 1)

  // Fecha com Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') clear() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [clear])

  return (
    <div className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface-muted px-3 py-2 focus-within:border-brand-500 transition-colors">
        <Search size={14} className="text-flat shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => search(e.target.value)}
          placeholder="Buscar ativo, índice, moeda…"
          className="flex-1 bg-transparent text-xs text-white placeholder:text-flat outline-none"
        />
        {query && (
          <button onClick={clear} className="text-flat hover:text-white transition-colors">
            <X size={14} />
          </button>
        )}
        {loading && (
          <div className="h-3 w-3 rounded-full border-2 border-brand-500 border-t-transparent animate-spin shrink-0" />
        )}
      </div>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-xl border border-surface-border bg-surface-card shadow-2xl z-40 overflow-hidden">
          {results.length === 0 && loading ? (
            <div className="px-4 py-3 text-xs text-flat">Buscando…</div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 text-xs text-flat">
              Nenhum resultado local.{' '}
              <a
                href={`https://finance.yahoo.com/search/?p=${encodeURIComponent(query)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-500 hover:underline inline-flex items-center gap-1"
              >
                Buscar no Yahoo Finance <ExternalLink size={10} />
              </a>
            </div>
          ) : (
            results.map(r => (
              <a
                key={r.symbol}
                href={`https://finance.yahoo.com/quote/${r.symbol}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between px-4 py-2.5 hover:bg-surface-muted/60 transition-colors group"
                onClick={clear}
              >
                <div>
                  <div className="text-xs font-semibold text-white font-mono">{r.symbol}</div>
                  <div className="text-[10px] text-flat">{r.name}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-flat uppercase">{r.exchange}</span>
                  <ExternalLink size={10} className="text-flat group-hover:text-brand-500 transition-colors" />
                </div>
              </a>
            ))
          )}
        </div>
      )}
    </div>
  )
}
