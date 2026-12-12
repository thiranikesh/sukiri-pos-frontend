import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon, BanIcon, MonitorIcon, PrinterIcon, XCircleIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import MoneyText from '@/components/common/MoneyText'
import OrderTotals from '@/components/common/OrderTotals'
import PageHeader from '@/components/common/PageHeader'
import ReasonDialog from '@/components/common/ReasonDialog'
import StatusBadge from '@/components/common/StatusBadge'
import { orderApi } from '@/api/orderApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { notifyError } from '@/lib/apiErrors'
import { formatDateTime, formatMoney, humanize } from '@/lib/formatters'
import { printBill } from '@/lib/print'

function Info({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium">{children || '—'}</dd>
    </div>
  )
}

/** One order with its lines, totals, payments and audit trail (spec ORD-12, PAY, PRN-03). */
export default function OrderDetailPage() {
  const { id } = useParams()
  const { isAdmin } = useAuth()
  const fetcher = useCallback(() => orderApi.get(id), [id])
  const { data: order, setData, loading, error, reload } = useApi(fetcher)
  const [dialog, setDialog] = useState(null) // 'cancel' | 'void' | null

  if (error)
    return (
      <div className="p-6">
        <ErrorState error={error} onRetry={reload} />
      </div>
    )
  if (loading || !order) return <LoadingSpinner className="py-24" />

  const isOpen = order.status === 'OPEN'
  const canCancel = isOpen && (isAdmin || order.kotCount === 0) && Number(order.paidTotal) === 0
  const canVoid = isAdmin && order.status === 'PAID'

  const runAction = async (reason) => {
    try {
      const updated =
        dialog === 'void' ? await orderApi.voidOrder(order.id, reason) : await orderApi.cancel(order.id, reason)
      setData(updated)
      toast.success(`Order ${order.billNo} ${dialog === 'void' ? 'voided' : 'cancelled'}`)
    } catch (e) {
      notifyError(e)
      throw e
    }
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {order.billNo} <StatusBadge status={order.status} />
          </span>
        }
        description={`${humanize(order.orderType)}${order.tableName ? ` · Table ${order.tableName}` : ''} · ${formatDateTime(order.createdAt)}`}
        actions={
          <>
            <Button variant="ghost" asChild>
              <Link to="/orders">
                <ArrowLeftIcon className="size-4" /> Orders
              </Link>
            </Button>
            {isOpen && (
              <Button variant="outline" asChild>
                <Link to={`/pos/orders/${order.id}`}>
                  <MonitorIcon className="size-4" /> Open in POS
                </Link>
              </Button>
            )}
            {order.lines.length > 0 && order.status !== 'CANCELLED' && (
              <Button variant="outline" onClick={() => printBill(order.id, isOpen ? 'prebill' : 'copy')}>
                <PrinterIcon className="size-4" /> {isOpen ? 'Pre-bill' : 'Reprint bill'}
              </Button>
            )}
            {canCancel && (
              <Button variant="outline" className="text-destructive" onClick={() => setDialog('cancel')}>
                <XCircleIcon className="size-4" /> Cancel order
              </Button>
            )}
            {canVoid && (
              <Button variant="destructive" onClick={() => setDialog('void')}>
                <BanIcon className="size-4" /> Void
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Unit price</TableHead>
                  <TableHead className="text-right">Discount</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.lines.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell>
                      <p className="font-medium">{l.itemName}</p>
                      {l.note && <p className="text-xs text-muted-foreground">Note: {l.note}</p>}
                      {l.discountReason && (
                        <p className="text-xs text-muted-foreground">
                          Discount: {l.discountReason}
                          {l.discountByName && ` (${l.discountByName})`}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{l.quantity}</TableCell>
                    <TableCell className="text-right">
                      <MoneyText value={l.unitPrice} />
                    </TableCell>
                    <TableCell className="text-right">
                      {Number(l.discountAmount) > 0 ? (
                        <span className="text-success tabular-nums">
                          − {formatMoney(l.discountAmount)}
                          {l.discountType === 'PERCENT' && ` (${Number(l.discountValue)}%)`}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      <MoneyText value={l.lineTotal} />
                    </TableCell>
                  </TableRow>
                ))}
                {!order.lines.length && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                      No items
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Totals</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTotals order={order} showPayments />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4">
                <Info label="Customer">
                  {order.customerId ? (
                    <Link to={`/customers/${order.customerId}`} className="text-primary hover:underline">
                      {order.customerName}
                    </Link>
                  ) : (
                    'Walk-in'
                  )}
                </Info>
                <Info label="Phone">{order.customerPhone}</Info>
                {order.orderType === 'DELIVERY' && (
                  <div className="col-span-2">
                    <Info label="Delivery address">{order.deliveryAddress}</Info>
                  </div>
                )}
                <Info label="Created by">{order.createdByName}</Info>
                <Info label="KOTs sent">{order.kotCount}</Info>
                {order.paidAt && <Info label="Paid at">{formatDateTime(order.paidAt)}</Info>}
                {order.settledByName && <Info label="Settled by">{order.settledByName}</Info>}
                {(order.cancelledAt || order.voidedAt) && (
                  <>
                    <Info label={order.voidedAt ? 'Voided at' : 'Cancelled at'}>
                      {formatDateTime(order.voidedAt ?? order.cancelledAt)}
                    </Info>
                    <Info label="By">{order.cancelVoidByName}</Info>
                    <div className="col-span-2">
                      <Info label="Reason">{order.cancelVoidReason}</Info>
                    </div>
                  </>
                )}
              </dl>
            </CardContent>
          </Card>

          {order.payments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Payments</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {order.payments.map((p) => (
                  <div key={p.id} className="flex items-start justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium">{humanize(p.method)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(p.createdAt)} · {p.receivedByName}
                        {p.reference && ` · Ref ${p.reference}`}
                      </p>
                      {p.method === 'CASH' && p.tendered != null && (
                        <p className="text-xs text-muted-foreground">
                          Tendered {formatMoney(p.tendered)} · Change {formatMoney(p.changeGiven)}
                        </p>
                      )}
                    </div>
                    <MoneyText value={p.amount} className="font-medium" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ReasonDialog
        open={Boolean(dialog)}
        onOpenChange={(o) => !o && setDialog(null)}
        title={dialog === 'void' ? `Void order ${order.billNo}?` : `Cancel order ${order.billNo}?`}
        description={
          dialog === 'void'
            ? 'The paid order is kept for audit but removed from sales and reports. This cannot be undone.'
            : 'The order is kept for audit but excluded from sales.'
        }
        confirmLabel={dialog === 'void' ? 'Void order' : 'Cancel order'}
        destructive
        onConfirm={runAction}
      />
    </div>
  )
}
