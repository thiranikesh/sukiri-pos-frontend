import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeftIcon, MapPinIcon, PencilIcon, PhoneIcon, StickyNoteIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import CustomerFormDialog from '@/components/common/CustomerFormDialog'
import ErrorState from '@/components/common/ErrorState'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import MoneyText from '@/components/common/MoneyText'
import PageHeader from '@/components/common/PageHeader'
import { customerApi } from '@/api/customerApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { notifyError } from '@/lib/apiErrors'
import CustomerOrderHistory from '@/pages/customers/components/CustomerOrderHistory'

export default function CustomerDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const fetcher = useCallback(() => customerApi.get(id), [id])
  const { data: customer, loading, error, reload } = useApi(fetcher)

  if (loading && !customer) return <LoadingSpinner />
  if (error) return <ErrorState error={error} onRetry={reload} />
  if (!customer) return null

  const handleDelete = async () => {
    try {
      await customerApi.remove(customer.id)
      toast.success('Customer deleted')
      navigate('/customers', { replace: true })
    } catch (err) {
      notifyError(err)
      throw err
    }
  }

  return (
    <div className="space-y-6 p-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/customers">
          <ArrowLeftIcon className="size-4" /> Customers
        </Link>
      </Button>
      <PageHeader
        title={customer.name}
        actions={
          <>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <PencilIcon className="size-4" /> Edit
            </Button>
            {isAdmin && (
              <Button variant="outline" className="text-destructive" onClick={() => setDeleteOpen(true)} disabled={customer.orderCount > 0}>
                <Trash2Icon className="size-4" /> Delete
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="flex items-center gap-2"><PhoneIcon className="size-4 text-muted-foreground" /> {customer.phone}</p>
            <p className="flex items-start gap-2"><MapPinIcon className="mt-0.5 size-4 text-muted-foreground" /> {customer.address || '—'}</p>
            <p className="flex items-start gap-2"><StickyNoteIcon className="mt-0.5 size-4 text-muted-foreground" /> {customer.notes || '—'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Paid orders</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold tabular-nums">{customer.orderCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Total spent</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            <MoneyText value={customer.totalSpent} />
          </CardContent>
        </Card>
      </div>

      <CustomerOrderHistory customerId={customer.id} />

      <CustomerFormDialog open={editOpen} onOpenChange={setEditOpen} customer={customer} onSaved={() => reload()} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete customer?"
        description={`${customer.name} (${customer.phone}) will be permanently deleted.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  )
}
