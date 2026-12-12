import { MinusIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/formatters'
import { cn } from '@/lib/utils'

export default function OrderLineRow({ line, onOpen, onIncrement, onDecrement, disabled }) {
  const hasDiscount = line.discountType !== 'NONE' && Number(line.discountAmount) > 0
  return (
    <div className="group flex items-start gap-2 border-b px-1 py-2 last:border-b-0">
      <button type="button" onClick={onOpen} disabled={disabled} className="min-w-0 flex-1 text-left">
        <p className="truncate text-sm font-medium">{line.itemName}</p>
        <p className="text-xs tabular-nums text-muted-foreground">
          {line.quantity} × {formatMoney(line.unitPrice)}
          {line.unsentQty > 0 && line.kotSentQty > 0 && <span className="ml-1 text-primary">(+{line.unsentQty} new)</span>}
          {line.unsentQty > 0 && line.kotSentQty === 0 && <span className="ml-1 text-primary">· not sent</span>}
        </p>
        {hasDiscount && (
          <p className="text-xs text-success">
            Discount {line.discountType === 'PERCENT' ? `${Number(line.discountValue)}%` : ''} −{formatMoney(line.discountAmount)}
          </p>
        )}
        {line.note && <p className="truncate text-xs italic text-muted-foreground">&gt; {line.note}</p>}
      </button>
      {!disabled && (
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="size-8" onClick={onDecrement} aria-label={`Less ${line.itemName}`}>
            <MinusIcon className="size-3" />
          </Button>
          <span className="w-6 text-center text-sm font-semibold tabular-nums">{line.quantity}</span>
          <Button variant="outline" size="icon" className="size-8" onClick={onIncrement} aria-label={`More ${line.itemName}`}>
            <PlusIcon className="size-3" />
          </Button>
        </div>
      )}
      <span className={cn('w-20 text-right text-sm font-semibold tabular-nums', hasDiscount && 'text-success')}>
        {formatMoney(line.lineTotal)}
      </span>
    </div>
  )
}
