import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import Pagination from '@/components/common/Pagination'
import StatusBadge from '@/components/common/StatusBadge'
import { customerApi } from '@/api/customerApi'
import { useApi } from '@/hooks/useApi'
import { formatDateTime, humanize } from '@/lib/formatters'

/** A customer's orders, newest first (spec CUS-04). */
export default function CustomerOrderHistory({ customerId }) {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const fetcher = useCallback(() => customerApi.orders(customerId, { page, size: 10 }), [customerId, page])
  const { data, loading, error, reload } = useApi(fetcher)

  const columns = [
    { key: 'billNo', header: 'Bill no', className: 'font-medium tabular-nums' },
    { key: 'createdAt', header: 'Date', cell: (o) => formatDateTime(o.paidAt ?? o.createdAt) },
    { key: 'orderType', header: 'Type', cell: (o) => humanize(o.orderType) },
    { key: 'status', header: 'Status', cell: (o) => <StatusBadge status={o.status} /> },
    {
      key: 'grandTotal',
      header: 'Total',
      className: 'text-right',
      cell: (o) => <MoneyText value={o.grandTotal} />,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Order history</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <DataTable
          columns={columns}
          data={data?.content}
          loading={loading}
          error={error}
          onRetry={reload}
          onRowClick={(o) => navigate(`/orders/${o.id}`)}
          emptyTitle="No orders yet"
          skeletonRows={3}
        />
        {data && data.totalPages > 1 && (
          <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
        )}
      </CardContent>
    </Card>
  )
}
