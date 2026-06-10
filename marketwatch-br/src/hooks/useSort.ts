// src/hooks/useSort.ts
// Hook genérico para ordenação de qualquer lista com campos de variação
'use client'
import { useState, useMemo } from 'react'
import type { SortOrder } from '@/types'

interface SortableItem {
  change1d?:  number | null
  change1y?:  number | null
  changeYTD?: number | null
  volume24h?: number | null    // cripto
  volume?:    number | null    // ações
  [key: string]: unknown
}

export function useSort<T extends SortableItem>(items: T[], defaultOrder: SortOrder = 'default') {
  const [order, setOrder] = useState<SortOrder>(defaultOrder)

  const sorted = useMemo(() => {
    if (order === 'default') return items
    return [...items].sort((a, b) => {
      switch (order) {
        case 'change1d_desc':
          return (b.change1d ?? -Infinity) - (a.change1d ?? -Infinity)
        case 'change1d_asc':
          return (a.change1d ?? Infinity) - (b.change1d ?? Infinity)
        case 'change1y_desc':
          return (b.change1y ?? b.changeYTD ?? -Infinity) - (a.change1y ?? a.changeYTD ?? -Infinity)
        case 'volume_desc': {
          const bVol = b.volume24h ?? b.volume ?? -Infinity
          const aVol = a.volume24h ?? a.volume ?? -Infinity
          return (bVol as number) - (aVol as number)
        }
        default:
          return 0
      }
    })
  }, [items, order])

  return { sorted, order, setOrder }
}
