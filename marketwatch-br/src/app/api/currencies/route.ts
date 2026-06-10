import { NextResponse } from 'next/server'
import { getCurrencies } from '@/services/market'
export async function GET() {
  try { return NextResponse.json({ data: await getCurrencies(), ok: true }) }
  catch (e) { return NextResponse.json({ data: [], ok: false, error: String(e) }, { status: 500 }) }
}
export const dynamic = 'force-dynamic'
