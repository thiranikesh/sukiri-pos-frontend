import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import { cn } from '@/lib/utils'

/**
 * columns: [{ key, header, cell?: (row) => node, className?, headerClassName? }]
 * Shows skeleton rows while loading, an error with retry, or an empty state.
 */
export default function DataTable({
  columns,
  data,
  loading,
  error,
  onRetry,
  rowKey = 'id',
  onRowClick,
  rowClassName,
  emptyTitle = 'No records found',
  emptyDescription,
  footer,
  skeletonRows = 5,
}) {
  if (error && !loading) return <ErrorState error={error} onRetry={onRetry} />

  const rows = data ?? []
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((c) => (
              <TableHead key={c.key} className={cn(c.headerClassName ?? c.className)}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading && !rows.length
            ? Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={`s-${i}`}>
                  {columns.map((c) => (
                    <TableCell key={c.key}>
                      <Skeleton className="h-4 w-full max-w-32" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : rows.map((row) => (
                <TableRow
                  key={row[rowKey]}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(onRowClick && 'cursor-pointer', loading && 'opacity-60', rowClassName?.(row))}
                >
                  {columns.map((c) => (
                    <TableCell key={c.key} className={c.className}>
                      {c.cell ? c.cell(row) : row[c.key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
          {!loading && !rows.length && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length}>
                <EmptyState title={emptyTitle} description={emptyDescription} />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {footer && rows.length > 0 && <TableFooter>{footer}</TableFooter>}
      </Table>
    </div>
  )
}
