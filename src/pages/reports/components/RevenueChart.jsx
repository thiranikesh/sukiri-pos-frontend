import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip } from '@/components/ui/chart'
import { formatDate, formatMoney, formatPercent } from '@/lib/formatters'

const config = {
  cogs: { label: 'COGS', color: 'var(--chart-2)' },
  profit: { label: 'Gross profit', color: 'var(--chart-1)' },
}

/** Compact y-axis ticks: 12500 -> "12.5k". */
const compact = (v) => (Math.abs(v) >= 1000 ? `${Number((v / 1000).toFixed(1))}k` : String(v))

function TooltipBody({ active, payload, hourly }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  return (
    <div className="grid min-w-44 gap-1 rounded-lg border bg-background px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{hourly ? row.label : formatDate(row.date)}</p>
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Net sales</span>
        <span className="font-medium tabular-nums">{formatMoney(row.netSales)}</span>
      </div>
      {[
        ['profit', 'Gross profit', row.grossProfit],
        ['cogs', 'COGS', row.cogs],
      ].map(([key, label, value]) => (
        <div key={key} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-sm" style={{ background: config[key].color }} />
            {label}
          </span>
          <span className="tabular-nums">{formatMoney(value)}</span>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t pt-1">
        <span className="text-muted-foreground">Margin · Orders</span>
        <span className="tabular-nums">
          {formatPercent(row.marginPercent)} · {row.orders}
        </span>
      </div>
    </div>
  )
}

/**
 * Net sales per hour (daily report) or per day, split into COGS and gross profit, so the bar
 * height is net sales. Hourly charts show trading hours only (at least 08:00–22:00).
 */
export default function RevenueChart({ rows, hourly }) {
  let data = rows.map((r) => ({
    ...r,
    cogs: Number(r.cogs),
    profit: Math.max(Number(r.grossProfit), 0),
    shortLabel: hourly ? r.label.slice(0, 2) : formatDate(r.date).slice(0, 5),
  }))
  if (hourly) {
    const active = data.filter((r) => r.orders > 0).map((r) => r.hour)
    const first = Math.min(8, ...active)
    const last = Math.max(22, ...active)
    data = data.filter((r) => r.hour >= first && r.hour <= last)
  }

  return (
    <ChartContainer config={config} className="aspect-auto h-72 w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
        <CartesianGrid vertical={false} />
        <XAxis dataKey="shortLabel" tickLine={false} axisLine={false} tickMargin={8} minTickGap={8} />
        <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={compact} />
        <ChartTooltip cursor={{ fillOpacity: 0.6 }} content={<TooltipBody hourly={hourly} />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="cogs" stackId="a" fill="var(--color-cogs)" stroke="var(--card)" strokeWidth={2} />
        <Bar dataKey="profit" stackId="a" fill="var(--color-profit)" stroke="var(--card)" strokeWidth={2} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
