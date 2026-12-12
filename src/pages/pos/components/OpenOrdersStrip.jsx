import { useCallback } from 'react'
import { orderApi } from '@/api/orderApi'
import { useApi } from '@/hooks/useApi'
import { formatMoney, formatTime } from '@/lib/formatters'
import { cn } from '@/lib/utils'

/**
 * Open takeaway / delivery orders, so a cashier can resume one.
 * The parent changes this component's `key` to reload the list.
 */
export default function OpenOrdersStrip({ type, currentOrderId, onSelect }) {
  const fetcher = useCallback(() => orderApi.search({ status: 'OPEN', type, size: 30 }), [type])
  const { data } = useApi(fetcher)
  const orders = data?.content ?? []
  if (!orders.length) return null

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <span className="shrink-0 text-xs font-medium text-muted-foreground">Open:</span>
      {orders.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onSelect(o.id)}
          className={cn(
            'shrink-0 rounded-md border px-3 py-1.5 text-left text-xs transition-colors hover:bg-accent',
            o.id === currentOrderId && 'border-primary bg-primary/10',
          )}
        >
          <p className="font-medium">{o.customerName || `#${o.billNo.slice(-4)}`}</p>
          <p className="tabular-nums text-muted-foreground">
            {formatTime(o.createdAt)} · {formatMoney(o.grandTotal)}
          </p>
        </button>
      ))}
    </div>
  )
}
