import { useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import StatTile from '@/components/common/StatTile'
import { reportApi } from '@/api/reportApi'
import { useApi } from '@/hooks/useApi'
import { useReportPeriod } from '@/hooks/useReportPeriod'
import { formatDateTime, formatMoney, formatRange } from '@/lib/formatters'
import ReportToolbar from '@/pages/reports/components/ReportToolbar'

const groupColumns = (label) => [
  { key: 'name', header: label, className: 'font-medium' },
  { key: 'lines', header: 'Lines', className: 'text-right tabular-nums' },
  { key: 'amount', header: 'Discount', className: 'text-right', cell: (g) => <MoneyText value={g.amount} /> },
]

/** Discounts given (spec RPT-07), by item and by the user who applied them. */
export default function DiscountReportPage() {
  const period = useReportPeriod('WEEKLY')
  const fetcher = useCallback(() => reportApi.discounts(period.params), [period.params])
  const { data, loading, error, reload } = useApi(fetcher)

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Discounts" description="Per-item discounts on paid orders." />
      <ReportToolbar
        period={period}
        csvName="discounts"
        csvParams={period.params}
        rangeLabel={data && formatRange(data.from, data.to)}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Discounted lines" value={data?.discountedLines ?? '—'} />
        <StatTile label="Total discount" value={data ? formatMoney(data.totalDiscount) : '—'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="break-inside-avoid">
          <CardHeader>
            <CardTitle className="text-base">By item</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable rowKey="name" columns={groupColumns('Item')} data={data?.byItem} loading={loading} error={error} onRetry={reload} emptyTitle="No discounts" skeletonRows={3} />
          </CardContent>
        </Card>
        <Card className="break-inside-avoid">
          <CardHeader>
            <CardTitle className="text-base">By user</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable rowKey="name" columns={groupColumns('Given by')} data={data?.byUser} loading={loading} error={error} onRetry={reload} emptyTitle="No discounts" skeletonRows={3} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Discounted lines</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            rowKey="key"
            data={data?.lines.map((l, i) => ({ ...l, key: `${l.billNo}-${i}` }))}
            loading={loading}
            error={error}
            onRetry={reload}
            emptyTitle="No discounts in this period"
            columns={[
              { key: 'billNo', header: 'Bill no', className: 'tabular-nums' },
              { key: 'paidAt', header: 'Paid at', cell: (l) => formatDateTime(l.paidAt) },
              { key: 'itemName', header: 'Item', cell: (l) => `${l.itemName} × ${l.quantity}` },
              {
                key: 'value',
                header: 'Discount',
                cell: (l) => (l.discountType === 'PERCENT' ? `${Number(l.discountValue)}%` : formatMoney(l.discountValue)),
              },
              { key: 'discountAmount', header: 'Amount', className: 'text-right', cell: (l) => <MoneyText value={l.discountAmount} /> },
              { key: 'reason', header: 'Reason', cell: (l) => l.reason || <span className="text-muted-foreground">—</span> },
              { key: 'userName', header: 'Given by' },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}
