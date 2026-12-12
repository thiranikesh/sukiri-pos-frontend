import { formatMoney } from '@/lib/formatters'
import { cn } from '@/lib/utils'

function Line({ label, value, className }) {
  return (
    <div className={cn('flex justify-between gap-4 text-sm', className)}>
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  )
}

/** Totals block for an order (POS panel and order detail). */
export default function OrderTotals({ order, showPayments = false }) {
  if (!order) return null
  return (
    <div className="space-y-1">
      {Number(order.discountTotal) > 0 && (
        <Line label="Discounts" value={`− ${formatMoney(order.discountTotal)}`} className="text-success" />
      )}
      <Line label="Subtotal" value={formatMoney(order.subtotal)} />
      {Number(order.serviceCharge) > 0 && (
        <Line label={`Service charge (${Number(order.serviceChargeRate)}%)`} value={formatMoney(order.serviceCharge)} />
      )}
      {Number(order.deliveryFee) > 0 && <Line label="Delivery fee" value={formatMoney(order.deliveryFee)} />}
      {Number(order.taxAmount) > 0 && (
        <Line label={`${order.taxName} (${Number(order.taxRate)}%)`} value={formatMoney(order.taxAmount)} />
      )}
      <div className="flex items-baseline justify-between border-t pt-2">
        <span className="font-semibold">Total</span>
        <span className="text-xl font-bold tabular-nums">{formatMoney(order.grandTotal)}</span>
      </div>
      {showPayments && Number(order.paidTotal) > 0 && (
        <>
          <Line label="Paid" value={formatMoney(order.paidTotal)} />
          <Line label="Balance due" value={formatMoney(order.balanceDue)} className="font-medium" />
        </>
      )}
    </div>
  )
}
