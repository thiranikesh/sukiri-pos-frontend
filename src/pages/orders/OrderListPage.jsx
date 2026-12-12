import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import Pagination from '@/components/common/Pagination'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { orderApi } from '@/api/orderApi'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { DEFAULT_PAGE_SIZE, ORDER_STATUSES, ORDER_TYPES } from '@/lib/constants'
import { formatDateTime, humanize, toIsoDate } from '@/lib/formatters'

const ALL = 'ALL'

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All</SelectItem>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {humanize(o)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

/** Order history with date, status and type filters (spec ORD-12). Defaults to today. */
export default function OrderListPage() {
  const navigate = useNavigate()
  const today = toIsoDate(new Date())
  const [filters, setFilters] = useState({ from: today, to: today, status: ALL, type: ALL })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const q = useDebounce(search)

  const fetcher = useCallback(
    () =>
      orderApi.search({
        from: filters.from || undefined,
        to: filters.to || undefined,
        status: filters.status === ALL ? undefined : filters.status,
        type: filters.type === ALL ? undefined : filters.type,
        q: q || undefined,
        page,
        size: DEFAULT_PAGE_SIZE,
      }),
    [filters, q, page],
  )
  const { data, loading, error, reload } = useApi(fetcher)

  const setFilter = (key) => (value) => {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(0)
  }

  const columns = [
    { key: 'billNo', header: 'Bill no', className: 'font-medium tabular-nums' },
    { key: 'createdAt', header: 'Created', cell: (o) => formatDateTime(o.createdAt) },
    {
      key: 'orderType',
      header: 'Type',
      cell: (o) => `${humanize(o.orderType)}${o.tableName ? ` · ${o.tableName}` : ''}`,
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (o) => o.customerName || <span className="text-muted-foreground">Walk-in</span>,
    },
    { key: 'createdByName', header: 'Cashier' },
    { key: 'status', header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
    { key: 'grandTotal', header: 'Total', className: 'text-right', cell: (o) => <MoneyText value={o.grandTotal} /> },
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Orders" description="Search past and open orders. Click an order to see its details." />

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="from" className="text-xs text-muted-foreground">
            From
          </Label>
          <Input
            id="from"
            type="date"
            className="w-40"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(e) => setFilter('from')(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="to" className="text-xs text-muted-foreground">
            To
          </Label>
          <Input
            id="to"
            type="date"
            className="w-40"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(e) => setFilter('to')(e.target.value)}
          />
        </div>
        <FilterSelect label="Status" value={filters.status} onChange={setFilter('status')} options={ORDER_STATUSES} />
        <FilterSelect label="Type" value={filters.type} onChange={setFilter('type')} options={ORDER_TYPES} />
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v)
            setPage(0)
          }}
          placeholder="Bill no or customer phone…"
          className="min-w-64 flex-1"
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.content}
        loading={loading}
        error={error}
        onRetry={reload}
        onRowClick={(o) => navigate(`/orders/${o.id}`)}
        emptyTitle="No orders found"
        emptyDescription="Try another date range or clear the filters."
      />
      {data && (
        <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
      )}
    </div>
  )
}
