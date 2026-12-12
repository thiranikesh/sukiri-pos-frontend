import { useCallback, useState } from 'react'
import { UserPlusIcon, UserIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CustomerFormDialog from '@/components/common/CustomerFormDialog'
import SearchInput from '@/components/common/SearchInput'
import { customerApi } from '@/api/customerApi'
import { useApi } from '@/hooks/useApi'
import { useDebounce } from '@/hooks/useDebounce'

/** Find a customer by phone or name, or quick-add one without leaving the order (spec CUS-03). */
export default function CustomerPicker({ customer, onSelect, required, disabled }) {
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const debounced = useDebounce(query.trim(), 250)
  const searching = debounced.length >= 2

  const fetcher = useCallback(
    () => (searching ? customerApi.search({ search: debounced, size: 6 }) : Promise.resolve(null)),
    [debounced, searching],
  )
  const { data, loading } = useApi(fetcher)
  const results = data?.content ?? []

  const choose = (c) => {
    setQuery('')
    onSelect(c)
  }

  if (customer) {
    return (
      <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2">
        <UserIcon className="size-4 text-muted-foreground" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-medium">{customer.name}</p>
          <p className="text-xs tabular-nums text-muted-foreground">{customer.phone}</p>
        </div>
        {!disabled && (
          <Button variant="ghost" size="icon" className="size-8" onClick={() => onSelect(null)} aria-label="Remove customer">
            <XIcon className="size-4" />
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder={required ? 'Customer phone or name (required)' : 'Customer phone or name (optional)'}
          className="max-w-none flex-1"
        />
        <Button variant="outline" size="icon" onClick={() => setAddOpen(true)} disabled={disabled} aria-label="New customer">
          <UserPlusIcon className="size-4" />
        </Button>
      </div>
      {searching && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-lg border bg-popover shadow-lg">
          {loading && !results.length ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">Searching…</p>
          ) : results.length ? (
            results.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => choose(c)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
              >
                <span className="font-medium">{c.name}</span>
                <span className="tabular-nums text-muted-foreground">{c.phone}</span>
              </button>
            ))
          ) : (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
            >
              <UserPlusIcon className="size-4" /> No match. Add &quot;{debounced}&quot; as a new customer
            </button>
          )}
        </div>
      )}
      <CustomerFormDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        initialPhone={/^\d+$/.test(debounced) ? debounced : ''}
        onSaved={choose}
      />
    </div>
  )
}
