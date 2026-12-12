import { Link } from 'react-router-dom'
import { TableCell, TableRow } from '@/components/ui/table'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import StatTile from '@/components/common/StatTile'
import StatusBadge from '@/components/common/StatusBadge'
import { reportApi } from '@/api/reportApi'
import { useApi } from '@/hooks/useApi'
import { formatDate, formatDateTime, formatMoney, formatQty } from '@/lib/formatters'
import ReportToolbar from '@/pages/reports/components/ReportToolbar'

const fetchReport = () => reportApi.lowStock()

/** Low ingredient stock (spec RPT-10..13): out of stock first, then the furthest below reorder level. */
export default function LowStockReportPage() {
  const { data, loading, error, reload } = useApi(fetchReport)

  const qty = (key) => ({
    key,
    className: 'text-right tabular-nums',
    cell: (r) => formatQty(r[key], r.unit),
  })

  const columns = [
    {
      key: 'name',
      header: 'Ingredient',
      cell: (r) => (
        <Link to={`/ingredients/${r.ingredientId}`} className="font-medium hover:underline">
          {r.name}
        </Link>
      ),
    },
    { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
    { ...qty('currentQuantity'), header: 'In stock' },
    { ...qty('reorderLevel'), header: 'Reorder level' },
    { ...qty('shortfall'), header: 'Shortfall' },
    { ...qty('suggestedOrderQuantity'), header: 'Suggested order', className: 'text-right font-medium tabular-nums' },
    { key: 'unitCost', header: 'Unit cost', className: 'text-right', cell: (r) => <MoneyText value={r.unitCost} /> },
    { key: 'estimatedCost', header: 'Est. cost', className: 'text-right', cell: (r) => <MoneyText value={r.estimatedCost} /> },
    { key: 'supplier', header: 'Supplier', cell: (r) => r.supplier || <span className="text-muted-foreground">—</span> },
    { key: 'lastPurchaseAt', header: 'Last purchase', cell: (r) => (r.lastPurchaseAt ? formatDate(r.lastPurchaseAt) : 'Never') },
  ]

  const footer = data && (
    <TableRow>
      <TableCell colSpan={7} className="font-semibold">
        Total estimated restock cost
      </TableCell>
      <TableCell className="text-right font-semibold">
        <MoneyText value={data.totalEstimatedCost} />
      </TableCell>
      <TableCell colSpan={2} />
    </TableRow>
  )

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Low stock"
        description="Active ingredients at or below their reorder level. Suggested order = reorder level × 2 − current quantity."
      />
      <ReportToolbar csvName="low-stock" rangeLabel={data && `As at ${formatDateTime(data.generatedAt)}`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Out of stock" value={data?.outCount ?? '—'} />
        <StatTile label="Low stock" value={data?.lowCount ?? '—'} />
        <StatTile label="Estimated restock cost" value={data ? formatMoney(data.totalEstimatedCost) : '—'} />
      </div>
      <DataTable
        rowKey="ingredientId"
        columns={columns}
        data={data?.rows}
        loading={loading}
        error={error}
        onRetry={reload}
        footer={footer}
        emptyTitle="All ingredients are above their reorder level"
      />
    </div>
  )
}
