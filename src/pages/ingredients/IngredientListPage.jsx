import { useCallback, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PackagePlusIcon, PencilIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { ingredientApi } from '@/api/ingredientApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { notifyStockChanged } from '@/lib/events'
import { formatMoney, formatQty } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import IngredientFormDialog from '@/pages/ingredients/components/IngredientFormDialog'
import StockMovementDialog from '@/pages/ingredients/components/StockMovementDialog'

const STATUS_FILTERS = { active: true, inactive: false, all: undefined }

/** Ingredient stock levels (spec STK). Admins manage; cashiers see a read-only list without costs. */
export default function IngredientListPage() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const lowOnly = params.get('low') === '1'
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('active')
  const [form, setForm] = useState({ open: false, ingredient: null })
  const [movement, setMovement] = useState({ open: false, ingredient: null })
  const debouncedSearch = useDebounce(search)

  const fetcher = useCallback(
    () =>
      ingredientApi.list({
        search: debouncedSearch || undefined,
        active: isAdmin ? STATUS_FILTERS[statusFilter] : undefined,
        lowStock: lowOnly || undefined,
      }),
    [debouncedSearch, statusFilter, lowOnly, isAdmin],
  )
  const { data, loading, error, reload } = useApi(fetcher, { initialData: [] })

  const lowCount = data.filter((i) => i.active && i.stockStatus !== 'OK').length
  const stockValue = data.reduce((sum, i) => sum + Number(i.stockValue ?? 0), 0)

  const changed = () => {
    reload()
    notifyStockChanged()
  }

  const columns = [
    {
      key: 'name',
      header: 'Ingredient',
      cell: (i) => (
        <div>
          <p className="font-medium">{i.name}</p>
          {i.supplier && <p className="text-xs text-muted-foreground">{i.supplier}</p>}
        </div>
      ),
    },
    {
      key: 'currentQuantity',
      header: 'In stock',
      className: 'text-right tabular-nums',
      cell: (i) => (
        <span className={cn(i.stockStatus === 'OUT' && 'font-medium text-destructive')}>
          {formatQty(i.currentQuantity, i.unit)}
        </span>
      ),
    },
    {
      key: 'reorderLevel',
      header: 'Reorder level',
      className: 'text-right tabular-nums text-muted-foreground',
      cell: (i) => formatQty(i.reorderLevel, i.unit),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (i) =>
        !i.active ? (
          <StatusBadge status="INACTIVE" />
        ) : i.stockStatus === 'OK' ? (
          <StatusBadge status="ACTIVE" label="OK" />
        ) : (
          <StatusBadge status={i.stockStatus} />
        ),
    },
    ...(isAdmin
      ? [
          {
            key: 'unitCost',
            header: 'Unit cost',
            className: 'text-right',
            cell: (i) => <MoneyText value={i.unitCost} />,
          },
          {
            key: 'stockValue',
            header: 'Stock value',
            className: 'text-right',
            cell: (i) => <MoneyText value={i.stockValue} />,
          },
          {
            key: 'actions',
            header: '',
            className: 'w-28 text-right',
            cell: (i) => (
              <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={!i.active}
                  onClick={() => setMovement({ open: true, ingredient: i })}
                  aria-label={`Record stock for ${i.name}`}
                  title="Record stock"
                >
                  <PackagePlusIcon className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setForm({ open: true, ingredient: i })}
                  aria-label={`Edit ${i.name}`}
                  title="Edit"
                >
                  <PencilIcon className="size-4" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Ingredients"
        description={
          isAdmin
            ? 'Stock levels change only through recorded movements: purchases, usage, wastage and stock counts.'
            : 'Ingredient stock levels (read only).'
        }
        actions={
          isAdmin && (
            <Button onClick={() => setForm({ open: true, ingredient: null })}>
              <PlusIcon className="size-4" /> Add ingredient
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search ingredient or supplier…" />
        {isAdmin && (
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
        )}
        <Button
          variant={lowOnly ? 'default' : 'outline'}
          onClick={() => setParams(lowOnly ? {} : { low: '1' }, { replace: true })}
        >
          Low stock only
        </Button>
        <p className="ml-auto text-sm text-muted-foreground">
          {lowCount > 0 && <span className="font-medium text-destructive">{lowCount} low or out · </span>}
          {isAdmin && <>Stock value {formatMoney(stockValue)}</>}
        </p>
      </div>

      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        error={error}
        onRetry={reload}
        onRowClick={isAdmin ? (i) => navigate(`/ingredients/${i.id}`) : undefined}
        rowClassName={(i) => (i.active && i.stockStatus !== 'OK' ? 'bg-warning/10' : undefined)}
        emptyTitle={lowOnly ? 'Nothing is low on stock' : 'No ingredients found'}
      />

      {isAdmin && (
        <>
          <IngredientFormDialog
            open={form.open}
            ingredient={form.ingredient}
            onOpenChange={(open) => setForm((f) => ({ ...f, open }))}
            onSaved={changed}
          />
          <StockMovementDialog
            open={movement.open}
            ingredient={movement.ingredient}
            onOpenChange={(open) => setMovement((m) => ({ ...m, open }))}
            onSaved={changed}
          />
        </>
      )}
    </div>
  )
}
