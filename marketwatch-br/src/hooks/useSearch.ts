// src/hooks/useSearch.ts
'use client'
import { useState, useCallback, useRef } from 'react'

interface SearchResult {
  symbol:   string
  name:     string
  exchange: string
  type:     string
}

export function useSearch() {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef<NodeJS.Timeout>()

  const search = useCallback((q: string) => {
    setQuery(q)
    clearTimeout(debounceRef.current)
    if (!q.trim() || q.length < 2) { setResults([]); return }

    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res  = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
        const json = await res.json()
        setResults(json.results ?? [])
      } finally {
        setLoading(false)
      }
    }, 350)
  }, [])

  const clear = useCallback(() => { setQuery(''); setResults([]) }, [])

  return { query, results, loading, search, clear }
}
