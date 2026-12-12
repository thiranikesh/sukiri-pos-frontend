import { ArrowDownIcon, ArrowUpIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * A headline figure with an optional change against the previous period.
 * change: percent (or points when `points`), null = no comparison. inverse: a rise is bad (e.g. discounts).
 */
export default function StatTile({ label, value, change, points = false, inverse = false, hint, className }) {
  const hasChange = change !== undefined && change !== null
  const up = Number(change) > 0
  const good = inverse ? !up : up
  return (
    <div className={cn('rounded-lg border bg-card p-4 break-inside-avoid', className)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {hasChange ? (
        <p className={cn('mt-1 flex items-center gap-1 text-xs', Number(change) === 0 ? 'text-muted-foreground' : good ? 'text-success' : 'text-destructive')}>
          {Number(change) !== 0 && (up ? <ArrowUpIcon className="size-3" /> : <ArrowDownIcon className="size-3" />)}
          {Math.abs(Number(change)).toFixed(2)}
          {points ? ' pts' : '%'}
          <span className="text-muted-foreground">{hint ?? 'vs previous period'}</span>
        </p>
      ) : (
        hint !== undefined && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}
