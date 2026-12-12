import { useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import DataTable from '@/components/common/DataTable'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import StatTile from '@/components/common/StatTile'
import { reportApi } from '@/api/reportApi'
import { useApi } from '@/hooks/useApi'
import { useReportPeriod } from '@/hooks/useReportPeriod'
import { formatDate, formatMoney, formatPercent, formatRange, humanize } from '@/lib/formatters'
import RevenueChart from '@/pages/reports/components/RevenueChart'
import ReportToolbar from '@/pages/reports/components/ReportToolbar'

const money = (key) => ({ key, className: 'text-right', cell: (r) => <MoneyText value={r[key]} /> })

/** Revenue and profit (spec RPT-01..05). Profit and margin are on net food sales only (§6.3). */
export default function RevenueReportPage() {
  const period = useReportPeriod('DAILY')
  const fetcher = useCallback(() => reportApi.revenue(period.params), [period.params])
  const { data: r, loading, error, reload } = useApi(fetcher)

  const s = r?.summary
  const c = r?.changes ?? {}
  const hourly = r?.granularity === 'HOUR'

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Revenue & profit"
        description="Paid orders only, by payment time. Profit and margin are on net food sales; service charge, delivery fees and tax are shown separately."
      />
      <ReportToolbar
        period={period}
        csvName="revenue"
        csvParams={period.params}
        rangeLabel={r && `${formatRange(r.from, r.to)} · compared with ${formatRange(r.previousFrom, r.previousTo)}`}
      />

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !r ? (
        <LoadingSpinner className="py-24" />
      ) : (
        <div className={loading ? 'space-y-6 opacity-60 transition-opacity' : 'space-y-6'}>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile label="Net sales" value={formatMoney(s.netSales)} change={c.netSales} />
            <StatTile label="Gross profit" value={formatMoney(s.grossProfit)} change={c.grossProfit} />
            <StatTile label="Profit margin" value={formatPercent(s.marginPercent)} change={c.marginPercent} points />
            <StatTile label="Orders" value={s.orders} change={c.orders} />
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-8">
            {[
              ['Gross sales', s.grossSales, c.grossSales],
              ['Discounts', s.discounts, c.discounts, true],
              ['COGS', s.cogs, c.cogs, true],
              ['Avg order value', s.averageOrderValue, c.averageOrderValue],
              ['Service charge', s.serviceCharge, c.serviceCharge],
              ['Delivery fees', s.deliveryFees, c.deliveryFees],
              ['Tax collected', s.taxCollected, c.taxCollected],
              ['Total collected', s.totalCollected, c.totalCollected],
            ].map(([label, value, change, inverse]) => (
              <StatTile
                key={label}
                label={label}
                value={<span className="text-lg">{formatMoney(value)}</span>}
                change={change}
                inverse={inverse}
                hint=""
                className="p-3"
              />
            ))}
          </div>

          <Card className="break-inside-avoid">
            <CardHeader>
              <CardTitle className="text-base">Net sales by {hourly ? 'hour' : 'day'}</CardTitle>
            </CardHeader>
            <CardContent>
              {s.orders > 0 ? (
                <RevenueChart rows={r.breakdown} hourly={hourly} />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">No paid orders in this period.</p>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="break-inside-avoid">
              <CardHeader>
                <CardTitle className="text-base">By order type</CardTitle>
              </CardHeader>
              <CardContent>
                <DataTable
                  rowKey="orderType"
                  data={r.byType}
                  columns={[
                    { key: 'orderType', header: 'Type', cell: (t) => humanize(t.orderType) },
                    { key: 'orders', header: 'Orders', className: 'text-right tabular-nums' },
                    { ...money('netSales'), header: 'Net sales' },
                    { ...money('grossProfit'), header: 'Gross profit' },
                    { key: 'marginPercent', header: 'Margin', className: 'text-right tabular-nums', cell: (t) => formatPercent(t.marginPercent) },
                  ]}
                />
              </CardContent>
            </Card>
            <Card className="break-inside-avoid">
              <CardHeader>
                <CardTitle className="text-base">By payment method</CardTitle>
              </CardHeader>
              <CardContent>
                <DataTable
                  rowKey="method"
                  data={r.byPayment}
                  columns={[
                    { key: 'method', header: 'Method', cell: (p) => humanize(p.method) },
                    { key: 'count', header: 'Payments', className: 'text-right tabular-nums' },
                    { ...money('amount'), header: 'Amount (after change)' },
                  ]}
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                rowKey="label"
                data={hourly ? r.breakdown.filter((b) => b.orders > 0) : r.breakdown}
                emptyTitle="No paid orders in this period"
                columns={[
                  { key: 'label', header: hourly ? 'Hour' : 'Date', cell: (b) => (hourly ? b.label : formatDate(b.date)) },
                  { key: 'orders', header: 'Orders', className: 'text-right tabular-nums' },
                  { ...money('netSales'), header: 'Net sales' },
                  { ...money('cogs'), header: 'COGS' },
                  { ...money('grossProfit'), header: 'Gross profit' },
                  { key: 'marginPercent', header: 'Margin', className: 'text-right tabular-nums', cell: (b) => formatPercent(b.marginPercent) },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
