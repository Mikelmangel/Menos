"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"

interface ChartDataPoint {
  date: string
  count: number
  limit: number
}

interface HabitChartProps {
  data: ChartDataPoint[]
  limit: number
  color: string
}

export function HabitChart({ data, limit, color }: HabitChartProps) {
  const maxVal = Math.max(...data.map((d) => d.count), limit + 1)

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart
        data={data}
        margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
      >
        <defs>
          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.05)"
          vertical={false}
        />
        <XAxis
          dataKey="date"
          tick={{ fill: "#64748b", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval={4}
        />
        <YAxis
          tick={{ fill: "#64748b", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          domain={[0, maxVal]}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1e293b",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "12px",
            color: "#f8fafc",
            fontSize: "12px",
          }}
          formatter={(value: number) => [value, "Ocurrencias"]}
          labelStyle={{ color: "#94a3b8" }}
        />
        {limit > 0 && (
          <ReferenceLine
            y={limit}
            stroke="#F59E0B"
            strokeDasharray="4 4"
            strokeWidth={1.5}
            label={{
              value: `Límite: ${limit}`,
              fill: "#F59E0B",
              fontSize: 10,
              position: "insideTopRight",
            }}
          />
        )}
        <Area
          type="monotone"
          dataKey="count"
          stroke={color}
          strokeWidth={2}
          fill="url(#colorCount)"
          dot={false}
          activeDot={{ r: 5, fill: color, stroke: "#0F172A", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
