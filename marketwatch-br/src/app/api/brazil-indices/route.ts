import { NextResponse } from 'next/server'
import { getBrazilIndices } from '@/services/market'
export async function GET() {
  try {
    const data = await getBrazilIndices()
    return NextResponse.json({ data, ok: true })
  } catch (error) {
    return NextResponse.json({ data: [], ok: false, error: String(error) }, { status: 500 })
  }
}
export const dynamic = 'force-dynamic'
