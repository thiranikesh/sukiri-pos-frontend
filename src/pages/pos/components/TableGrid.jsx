import { tableApi } from '@/api/tableApi'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useApi } from '@/hooks/useApi'
import { formatMoney } from '@/lib/formatters'
import { cn } from '@/lib/utils'

const fetchTables = () => tableApi.list()

/** Dine-in tables, free or occupied (spec TBL-03). */
export default function TableGrid({ onSelectFree, onSelectOccupied }) {
  const { data: tables, loading, error, reload } = useApi(fetchTables, { initialData: [] })

  if (loading && !tables.length) return <LoadingSpinner />
  if (error) return <ErrorState error={error} onRetry={reload} />
  if (!tables.length) return <EmptyState title="No tables" description="An admin can add tables in Settings." />

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Choose a table to start or continue a dine-in order.</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3">
        {tables.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => (t.occupied ? onSelectOccupied(t) : onSelectFree(t))}
            className={cn(
              'flex h-24 flex-col items-center justify-center rounded-xl border-2 bg-card text-center transition-colors hover:shadow-md',
              t.occupied ? 'border-primary bg-primary/5' : 'border-success/50 hover:border-success',
            )}
          >
            <span className="text-xl font-bold">{t.name}</span>
            {t.occupied ? (
              <>
                <span className="text-xs font-medium text-primary">Occupied</span>
                <span className="text-xs tabular-nums text-muted-foreground">{formatMoney(t.openOrderTotal)}</span>
              </>
            ) : (
              <span className="text-xs font-medium text-success">Free</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
