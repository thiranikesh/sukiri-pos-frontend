import { useCallback, useMemo, useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import { reportApi } from '@/api/reportApi'
import { useApi } from '@/hooks/useApi'
import { useReportPeriod } from '@/hooks/useReportPeriod'
import { formatPercent, formatRange } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import ReportToolbar from '@/pages/reports/components/ReportToolbar'

const COLUMNS = [
  { key: 'name', label: 'Item', numeric: false },
  { key: 'quantity', label: 'Qty sold', numeric: true },
  { key: 'grossSales', label: 'Gross sales', numeric: true, money: true },
  { key: 'discounts', label: 'Discounts', numeric: true, money: true },
  { key: 'netSales', label: 'Net sales', numeric: true, money: true },
  { key: 'cogs', label: 'COGS', numeric: true, money: true },
  { key: 'grossProfit', label: 'Gross profit', numeric: true, money: true },
  { key: 'marginPercent', label: 'Margin', numeric: true },
]

/** Item sales and margin (spec RPT-06): sortable, top 10 by quantity and by profit highlighted. */
export default function ItemSalesReportPage() {
  const period = useReportPeriod('WEEKLY')
  const [sort, setSort] = useState({ key: 'quantity', desc: true })
  const fetcher = useCallback(() => reportApi.itemSales(period.params), [period.params])
  const { data, loading, error, reload } = useApi(fetcher)

  const rows = useMemo(() => {
    const list = [...(data?.rows ?? [])]
    const col = COLUMNS.find((c) => c.key === sort.key)
    list.sort((a, b) => {
      const x = col.numeric ? Number(a[sort.key] ?? -Infinity) : String(a[sort.key])
      const y = col.numeric ? Number(b[sort.key] ?? -Infinity) : String(b[sort.key])
      const cmp = col.numeric ? x - y : x.localeCompare(y)
      return sort.desc ? -cmp : cmp
    })
    return list
  }, [data, sort])

  const header = (c) => (
    <button
      type="button"
      className={cn('inline-flex items-center gap-1 hover:text-foreground print:pointer-events-none', sort.key === c.key && 'text-foreground')}
      onClick={() => setSort((s) => ({ key: c.key, desc: s.key === c.key ? !s.desc : c.numeric }))}
    >
      {c.label}
      {sort.key === c.key && (sort.desc ? <ArrowDownIcon className="size-3" /> : <ArrowUpIcon className="size-3" />)}
    </button>
  )

  const columns = COLUMNS.map((c) => ({
    key: c.key,
    header: header(c),
    className: c.numeric ? 'text-right tabular-nums' : undefined,
    cell:
      c.key === 'name'
        ? (r) => (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium">{r.name}</span>
              <span className="text-xs text-muted-foreground">{r.categoryName}</span>
              {r.topByQuantity && <Badge variant="secondary">Top qty</Badge>}
              {r.topByProfit && <Badge className="bg-primary/15 text-primary">Top profit</Badge>}
            </div>
          )
        : c.money
          ? (r) => <MoneyText value={r[c.key]} className={cn(c.key === 'grossProfit' && Number(r[c.key]) < 0 && 'text-destructive')} />
          : c.key === 'marginPercent'
            ? (r) => formatPercent(r.marginPercent)
            : undefined,
  }))

  const t = data?.totals
  const footer = t && (
    <TableRow>
      <TableCell className="font-semibold">Total</TableCell>
      <TableCell className="text-right font-semibold tabular-nums">{t.quantity}</TableCell>
      {['grossSales', 'discounts', 'netSales', 'cogs', 'grossProfit'].map((k) => (
        <TableCell key={k} className="text-right font-semibold">
          <MoneyText value={t[k]} />
        </TableCell>
      ))}
      <TableCell className="text-right font-semibold tabular-nums">{formatPercent(t.marginPercent)}</TableCell>
    </TableRow>
  )

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Item sales" description="Quantity, sales, cost and margin per menu item. Click a column to sort." />
      <ReportToolbar
        period={period}
        csvName="item-sales"
        csvParams={period.params}
        rangeLabel={data && formatRange(data.from, data.to)}
      />
      <DataTable
        rowKey="itemId"
        columns={columns}
        data={rows}
        loading={loading}
        error={error}
        onRetry={reload}
        footer={footer}
        rowClassName={(r) => (r.topByProfit ? 'bg-primary/5' : undefined)}
        emptyTitle="No items sold in this period"
      />
    </div>
  )
}
