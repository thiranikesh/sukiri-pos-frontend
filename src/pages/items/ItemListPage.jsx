import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { FolderCogIcon, PencilIcon, PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import DataTable from '@/components/common/DataTable'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { categoryApi } from '@/api/categoryApi'
import { itemApi } from '@/api/itemApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce } from '@/hooks/useDebounce'
import { notifyError } from '@/lib/apiErrors'
import { formatPercent } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import CategoryManagerDialog from '@/pages/items/components/CategoryManagerDialog'
import ItemFormDialog from '@/pages/items/components/ItemFormDialog'

const STATUS_FILTERS = { active: true, inactive: false, all: undefined }

export default function ItemListPage() {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [statusFilter, setStatusFilter] = useState('active')
  const [dialog, setDialog] = useState({ open: false, item: null })
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const debouncedSearch = useDebounce(search)

  const fetchCategories = useCallback(() => categoryApi.list({ includeInactive: isAdmin }), [isAdmin])
  const categories = useApi(fetchCategories, { initialData: [] })

  const fetchItems = useCallback(
    () =>
      itemApi.list({
        search: debouncedSearch || undefined,
        categoryId: categoryId === 'all' ? undefined : categoryId,
        active: isAdmin ? STATUS_FILTERS[statusFilter] : undefined,
      }),
    [debouncedSearch, categoryId, statusFilter, isAdmin],
  )
  const items = useApi(fetchItems, { initialData: [] })

  const toggleAvailability = async (item, available) => {
    items.setData((list) => list.map((i) => (i.id === item.id ? { ...i, available } : i)))
    try {
      await itemApi.setAvailability(item.id, available)
      toast.success(`${item.name} is now ${available ? 'available' : 'sold out'}`)
    } catch (error) {
      items.setData((list) => list.map((i) => (i.id === item.id ? { ...i, available: !available } : i)))
      notifyError(error)
    }
  }

  const columns = [
    { key: 'code', header: 'Code', className: 'font-mono text-xs' },
    {
      key: 'name',
      header: 'Item',
      cell: (i) => (
        <div>
          <p className="font-medium">{i.name}</p>
          {!i.active && <StatusBadge status="INACTIVE" className="mt-1" />}
        </div>
      ),
    },
    { key: 'categoryName', header: 'Category' },
    { key: 'sellingPrice', header: 'Price', className: 'text-right', cell: (i) => <MoneyText value={i.sellingPrice} /> },
    ...(isAdmin
      ? [
          { key: 'costPrice', header: 'Cost', className: 'text-right', cell: (i) => <MoneyText value={i.costPrice} /> },
          {
            key: 'margin',
            header: 'Margin',
            className: 'text-right tabular-nums',
            cell: (i) => (
              <span className={cn(Number(i.marginPercent) < 0 && 'font-medium text-destructive')}>
                {formatPercent(i.marginPercent)}
              </span>
            ),
          },
        ]
      : []),
    {
      key: 'available',
      header: 'Available',
      cell: (i) =>
        isAdmin ? (
          <Switch
            checked={i.available}
            onCheckedChange={(v) => toggleAvailability(i, v)}
            aria-label={`Toggle availability of ${i.name}`}
          />
        ) : (
          <StatusBadge status={i.available ? 'AVAILABLE' : 'SOLD_OUT'} />
        ),
    },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            header: '',
            className: 'w-12',
            cell: (i) => (
              <Button variant="ghost" size="icon" onClick={() => setDialog({ open: true, item: i })} aria-label={`Edit ${i.name}`}>
                <PencilIcon className="size-4" />
              </Button>
            ),
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Menu items"
        description={isAdmin ? 'Manage the menu, prices and costs.' : 'Menu items and prices (read only).'}
        actions={
          isAdmin && (
            <>
              <Button variant="outline" onClick={() => setCategoriesOpen(true)}>
                <FolderCogIcon className="size-4" /> Categories
              </Button>
              <Button onClick={() => setDialog({ open: true, item: null })}>
                <PlusIcon className="size-4" /> Add item
              </Button>
            </>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name or code…" />
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.data.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
      </div>

      <DataTable
        columns={columns}
        data={items.data}
        loading={items.loading}
        error={items.error}
        onRetry={items.reload}
        emptyTitle="No items found"
        emptyDescription={isAdmin ? 'Try another filter, or add a new item.' : 'Try another filter.'}
      />

      {isAdmin && (
        <>
          <ItemFormDialog
            open={dialog.open}
            item={dialog.item}
            categories={categories.data}
            onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
            onSaved={() => items.reload()}
          />
          <CategoryManagerDialog
            open={categoriesOpen}
            onOpenChange={setCategoriesOpen}
            categories={categories.data}
            onChanged={async () => {
              await categories.reload()
              await items.reload()
            }}
          />
        </>
      )}
    </div>
  )
}
