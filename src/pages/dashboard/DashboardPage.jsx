import { Link } from 'react-router-dom'
import { ClipboardListIcon, TriangleAlertIcon } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip } from '@/components/ui/chart'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import StatTile from '@/components/common/StatTile'
import { reportApi } from '@/api/reportApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { formatDate, formatMoney, formatPercent } from '@/lib/formatters'
import { cn } from '@/lib/utils'

const fetchDashboard = () => reportApi.dashboard()
const chartConfig = { netSales: { label: 'Net sales', color: 'var(--chart-1)' } }

const change = (cur, prev) => (Number(prev) ? ((Number(cur) - Number(prev)) / Math.abs(Number(prev))) * 100 : null)

function DayTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="grid min-w-40 gap-1 rounded-lg border bg-background px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{formatDate(d.date)}</p>
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Net sales</span>
        <span className="font-medium tabular-nums">{formatMoney(d.netSales)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Gross profit</span>
        <span className="tabular-nums">{formatMoney(d.grossProfit)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-muted-foreground">Orders</span>
        <span className="tabular-nums">{d.orders}</span>
      </div>
    </div>
  )
}

/** Admin home (spec §4.10.4): today's figures, last 7 days, top items, open orders, low stock. */
export default function DashboardPage() {
  const { user } = useAuth()
  const { data: d, error, reload } = useApi(fetchDashboard)

  if (error)
    return (
      <div className="p-6">
        <ErrorState error={error} onRetry={reload} />
      </div>
    )
  if (!d) return <LoadingSpinner className="py-24" />

  const t = d.today
  const y = d.yesterday
  const days = d.last7Days.map((r) => ({ ...r, netSales: Number(r.netSales), short: formatDate(r.date).slice(0, 5) }))
  const hint = 'vs yesterday'

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Dashboard" description={`Welcome, ${user?.fullName} · Today, ${formatDate(d.date)}`} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Net sales today" value={formatMoney(t.netSales)} change={change(t.netSales, y.netSales)} hint={hint} />
        <StatTile label="Orders today" value={t.orders} change={change(t.orders, y.orders)} hint={hint} />
        <StatTile label="Gross profit today" value={formatMoney(t.grossProfit)} change={change(t.grossProfit, y.grossProfit)} hint={hint} />
        <StatTile
          label="Profit margin today"
          value={formatPercent(t.marginPercent)}
          change={t.marginPercent != null && y.marginPercent != null ? Number(t.marginPercent) - Number(y.marginPercent) : null}
          points
          hint={hint}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Net sales · last 7 days</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-64 w-full">
              <BarChart data={days} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="25%">
                <CartesianGrid vertical={false} />
                <XAxis dataKey="short" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tickFormatter={(v) => (v >= 1000 ? `${Number((v / 1000).toFixed(1))}k` : v)}
                />
                <ChartTooltip cursor={{ fillOpacity: 0.6 }} content={<DayTooltip />} />
                <Bar dataKey="netSales" fill="var(--color-netSales)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Link to="/orders" className="block">
            <div className="flex items-center gap-3 rounded-lg border bg-card p-4 transition-colors hover:bg-accent">
              <ClipboardListIcon className="size-5 text-primary" />
              <div>
                <p className="text-2xl font-semibold tabular-nums">{d.openOrders}</p>
                <p className="text-xs text-muted-foreground">Open orders</p>
              </div>
            </div>
          </Link>
          <Link to="/reports/low-stock" className="block">
            <div
              className={cn(
                'flex items-center gap-3 rounded-lg border bg-card p-4 transition-colors hover:bg-accent',
                d.lowStockCount > 0 && 'border-warning bg-warning/10',
              )}
            >
              <TriangleAlertIcon className={cn('size-5', d.lowStockCount > 0 ? 'text-foreground' : 'text-muted-foreground')} />
              <div>
                <p className="text-2xl font-semibold tabular-nums">{d.lowStockCount}</p>
                <p className="text-xs text-muted-foreground">Ingredients low on stock · view report</p>
              </div>
            </div>
          </Link>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top items today</CardTitle>
            </CardHeader>
            <CardContent>
              {d.topItemsToday.length ? (
                <ol className="space-y-2">
                  {d.topItemsToday.map((item, i) => (
                    <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2">
                        <span className="w-4 text-muted-foreground tabular-nums">{i + 1}</span>
                        <span className="font-medium">{item.name}</span>
                        <span className="text-muted-foreground">× {item.quantity}</span>
                      </span>
                      <MoneyText value={item.netSales} />
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState title="No sales yet today" />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
