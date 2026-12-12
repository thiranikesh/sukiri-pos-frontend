import { formatMoney } from '@/lib/formatters'
import { cn } from '@/lib/utils'

export default function MoneyText({ value, className }) {
  return <span className={cn('tabular-nums whitespace-nowrap', className)}>{formatMoney(value)}</span>
}
