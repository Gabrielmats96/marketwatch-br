// src/app/api/search/route.ts
// Busca global: primeiro procura no cache local, depois redireciona para Yahoo Finance
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q')?.trim()
  if (!query) return NextResponse.json({ results: [] })

  try {
    // Yahoo Finance search — sem autenticação
    const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=8&newsCount=0`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      next: { revalidate: 30 },
    })
    if (!res.ok) throw new Error(`Yahoo search: ${res.status}`)
    const json = await res.json()
    const results = (json.quotes ?? []).map((q: Record<string, string>) => ({
      symbol:   q.symbol,
      name:     q.longname || q.shortname || q.symbol,
      exchange: q.exchange,
      type:     q.quoteType,
    }))
    return NextResponse.json({ results, ok: true })
  } catch (e) {
    return NextResponse.json({ results: [], ok: false, error: String(e) })
  }
}
