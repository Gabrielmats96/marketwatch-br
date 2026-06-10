// src/app/api/fixed-income/route.ts
import { NextResponse } from 'next/server'
import { getFixedIncomeIndicators } from '@/services/bcb'

export async function GET() {
  try {
    const data = await getFixedIncomeIndicators()
    return NextResponse.json({ data, ok: true })
  } catch (error) {
    return NextResponse.json({ data: [], ok: false, error: String(error) }, { status: 500 })
  }
}

export const dynamic = 'force-dynamic'
