// src/components/ui/MiniChart.tsx
'use client'
import { ResponsiveContainer, AreaChart, Area } from 'recharts'

interface Props {
  data:      number[]
  positive?: boolean
  height?:   number
}

export function MiniChart({ data, positive, height = 36 }: Props) {
  if (!data?.length) return <div className="w-full" style={{ height }} />
  const chartData = data.map((v, i) => ({ i, v }))
  // Determina cor pela variação total se não especificado
  const isUp = positive ?? (data[data.length - 1] >= data[0])
  const color = isUp ? '#22c55e' : '#ef4444'

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
        <defs>
          <linearGradient id={`g-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#g-${color.replace('#', '')})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
