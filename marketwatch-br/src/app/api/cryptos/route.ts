import { NextResponse } from 'next/server'
import { getCryptos } from '@/services/coingecko'
export async function GET() {
  try { return NextResponse.json({ data: await getCryptos(), ok: true }) }
  catch (e) { return NextResponse.json({ data: [], ok: false, error: String(e) }, { status: 500 }) }
}
export const dynamic = 'force-dynamic'
