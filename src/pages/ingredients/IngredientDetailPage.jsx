import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon, PackagePlusIcon, PencilIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import DataTable from '@/components/common/DataTable'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import Pagination from '@/components/common/Pagination'
import StatusBadge from '@/components/common/StatusBadge'
import { ingredientApi } from '@/api/ingredientApi'
import { useApi } from '@/hooks/useApi'
import { DEFAULT_PAGE_SIZE, MOVEMENT_TYPES } from '@/lib/constants'
import { notifyStockChanged } from '@/lib/events'
import { formatDateTime, formatMoney, formatQty, humanize } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import IngredientFormDialog from '@/pages/ingredients/components/IngredientFormDialog'
import StockMovementDialog from '@/pages/ingredients/components/StockMovementDialog'

const ALL = 'ALL'

function Stat({ label, children, className }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn('mt-1 text-xl font-semibold tabular-nums', className)}>{children}</p>
    </div>
  )
}

/** One ingredient with its movement history, filterable by date and type (spec STK-06). */
export default function IngredientDetailPage() {
  const { id } = useParams()
  const [filters, setFilters] = useState({ from: '', to: '', type: ALL })
  const [page, setPage] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [movementOpen, setMovementOpen] = useState(false)

  const fetchIngredient = useCallback(() => ingredientApi.get(id), [id])
  const ingredient = useApi(fetchIngredient)

  const fetchMovements = useCallback(
    () =>
      ingredientApi.movements(id, {
        from: filters.from || undefined,
        to: filters.to || undefined,
        type: filters.type === ALL ? undefined : filters.type,
        page,
        size: DEFAULT_PAGE_SIZE,
      }),
    [id, filters, page],
  )
  const movements = useApi(fetchMovements)

  const setFilter = (key, value) => {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(0)
  }

  if (ingredient.error)
    return (
      <div className="p-6">
        <ErrorState error={ingredient.error} onRetry={ingredient.reload} />
      </div>
    )
  if (!ingredient.data) return <LoadingSpinner className="py-24" />

  const ing = ingredient.data
  const changed = (updated) => {
    ingredient.setData(updated?.ingredient ?? updated)
    movements.reload()
    notifyStockChanged()
  }

  const columns = [
    { key: 'createdAt', header: 'Date', cell: (m) => formatDateTime(m.createdAt) },
    { key: 'type', header: 'Type', cell: (m) => humanize(m.type) },
    {
      key: 'quantityChange',
      header: 'Change',
      className: 'text-right tabular-nums',
      cell: (m) => (
        <span className={cn(Number(m.quantityChange) < 0 ? 'text-destructive' : 'text-success')}>
          {Number(m.quantityChange) > 0 ? '+' : ''}
          {formatQty(m.quantityChange, ing.unit)}
        </span>
      ),
    },
    {
      key: 'quantityAfter',
      header: 'Balance',
      className: 'text-right tabular-nums',
      cell: (m) => formatQty(m.quantityAfter, ing.unit),
    },
    {
      key: 'unitCost',
      header: 'Unit cost',
      className: 'text-right',
      cell: (m) => (m.unitCost != null ? <MoneyText value={m.unitCost} /> : <span className="text-muted-foreground">—</span>),
    },
    { key: 'note', header: 'Note', cell: (m) => m.note || <span className="text-muted-foreground">—</span> },
    { key: 'createdByName', header: 'By' },
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {ing.name}
            {!ing.active ? (
              <StatusBadge status="INACTIVE" />
            ) : (
              ing.stockStatus !== 'OK' && <StatusBadge status={ing.stockStatus} />
            )}
          </span>
        }
        description={ing.supplier ? `Supplier: ${ing.supplier}` : 'No supplier set'}
        actions={
          <>
            <Button variant="ghost" asChild>
              <Link to="/ingredients">
                <ArrowLeftIcon className="size-4" /> Ingredients
              </Link>
            </Button>
            <Button variant="outline" onClick={() => setFormOpen(true)}>
              <PencilIcon className="size-4" /> Edit
            </Button>
            <Button onClick={() => setMovementOpen(true)} disabled={!ing.active}>
              <PackagePlusIcon className="size-4" /> Record stock
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="In stock" className={cn(ing.stockStatus === 'OUT' && 'text-destructive')}>
          {formatQty(ing.currentQuantity, ing.unit)}
        </Stat>
        <Stat label="Reorder level">{formatQty(ing.reorderLevel, ing.unit)}</Stat>
        <Stat label={`Unit cost (per ${ing.unit})`}>{formatMoney(ing.unitCost)}</Stat>
        <Stat label="Stock value">{formatMoney(ing.stockValue)}</Stat>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Movement history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="from" className="text-xs text-muted-foreground">
                From
              </Label>
              <Input id="from" type="date" className="w-40" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="to" className="text-xs text-muted-foreground">
                To
              </Label>
              <Input id="to" type="date" className="w-40" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Type</Label>
              <Select value={filters.type} onValueChange={(v) => setFilter('type', v)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All types</SelectItem>
                  {MOVEMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {humanize(t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DataTable
            columns={columns}
            data={movements.data?.content}
            loading={movements.loading}
            error={movements.error}
            onRetry={movements.reload}
            emptyTitle="No movements found"
          />
          {movements.data && movements.data.totalPages > 1 && (
            <Pagination
              page={movements.data.page}
              totalPages={movements.data.totalPages}
              totalElements={movements.data.totalElements}
              onPageChange={setPage}
            />
          )}
        </CardContent>
      </Card>

      <IngredientFormDialog open={formOpen} onOpenChange={setFormOpen} ingredient={ing} onSaved={changed} />
      <StockMovementDialog open={movementOpen} onOpenChange={setMovementOpen} ingredient={ing} onSaved={changed} />
    </div>
  )
}
