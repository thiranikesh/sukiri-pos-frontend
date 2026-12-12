import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CustomerFormDialog from '@/components/common/CustomerFormDialog'
import DataTable from '@/components/common/DataTable'
import PageHeader from '@/components/common/PageHeader'
import Pagination from '@/components/common/Pagination'
import SearchInput from '@/components/common/SearchInput'
import { customerApi } from '@/api/customerApi'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'
import { DEFAULT_PAGE_SIZE } from '@/lib/constants'
import { formatDate } from '@/lib/formatters'

export default function CustomerListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [addOpen, setAddOpen] = useState(false)
  const debouncedSearch = useDebounce(search)

  const fetcher = useCallback(
    () => customerApi.search({ search: debouncedSearch || undefined, page, size: DEFAULT_PAGE_SIZE }),
    [debouncedSearch, page],
  )
  const { data, loading, error, reload } = useApi(fetcher)

  const handleSearch = (value) => {
    setSearch(value)
    setPage(0)
  }

  const columns = [
    { key: 'name', header: 'Name', className: 'font-medium' },
    { key: 'phone', header: 'Phone', className: 'tabular-nums' },
    { key: 'address', header: 'Address', cell: (c) => c.address || <span className="text-muted-foreground">—</span> },
    { key: 'createdAt', header: 'Added', cell: (c) => formatDate(c.createdAt) },
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Customers"
        description="Search by name or phone. Click a customer to see their order history."
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <PlusIcon className="size-4" /> Add customer
          </Button>
        }
      />
      <SearchInput value={search} onChange={handleSearch} placeholder="Name or phone…" />
      <DataTable
        columns={columns}
        data={data?.content}
        loading={loading}
        error={error}
        onRetry={reload}
        onRowClick={(c) => navigate(`/customers/${c.id}`)}
        emptyTitle="No customers found"
      />
      {data && (
        <Pagination page={data.page} totalPages={data.totalPages} totalElements={data.totalElements} onPageChange={setPage} />
      )}
      <CustomerFormDialog open={addOpen} onOpenChange={setAddOpen} onSaved={(c) => navigate(`/customers/${c.id}`)} />
    </div>
  )
}
