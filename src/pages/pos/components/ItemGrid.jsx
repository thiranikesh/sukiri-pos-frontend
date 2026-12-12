import EmptyState from '@/components/common/EmptyState'
import { formatMoney } from '@/lib/formatters'
import { cn } from '@/lib/utils'

/** Menu item tiles. Tapping adds one; sold-out items are greyed out (spec ORD-02, ITM-05). */
export default function ItemGrid({ items, onAdd, disabled }) {
  if (!items.length) return <EmptyState title="No items" description="Try another category or search." />
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
      {items.map((item) => {
        const soldOut = !item.available
        return (
          <button
            key={item.id}
            type="button"
            disabled={soldOut || disabled}
            onClick={() => onAdd(item)}
            className={cn(
              'flex h-24 flex-col justify-between rounded-xl border bg-card p-3 text-left shadow-xs transition-all',
              'hover:border-primary hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed',
              soldOut && 'opacity-45 hover:border-border hover:shadow-xs',
            )}
          >
            <span className="line-clamp-2 text-sm leading-tight font-medium">{item.name}</span>
            <span className={cn('text-sm font-semibold tabular-nums', soldOut ? 'text-muted-foreground' : 'text-primary')}>
              {soldOut ? 'Sold out' : formatMoney(item.sellingPrice)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
