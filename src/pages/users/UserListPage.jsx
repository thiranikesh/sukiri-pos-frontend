import { useState } from 'react'
import { KeyRoundIcon, PencilIcon, PlusIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import DataTable from '@/components/common/DataTable'
import PageHeader from '@/components/common/PageHeader'
import StatusBadge from '@/components/common/StatusBadge'
import { userApi } from '@/api/userApi'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/lib/formatters'
import ResetPasswordDialog from '@/pages/users/components/ResetPasswordDialog'
import UserFormDialog from '@/pages/users/components/UserFormDialog'

export default function UserListPage() {
  const { user: me } = useAuth()
  const { data, loading, error, reload } = useApi(userApi.list, { initialData: [] })
  const [form, setForm] = useState({ open: false, user: null })
  const [reset, setReset] = useState({ open: false, user: null })

  const columns = [
    {
      key: 'username',
      header: 'Username',
      cell: (u) => (
        <span className="font-medium">
          {u.username} {u.id === me?.id && <span className="text-xs text-muted-foreground">(you)</span>}
        </span>
      ),
    },
    { key: 'fullName', header: 'Full name' },
    { key: 'role', header: 'Role', cell: (u) => <Badge variant={u.role === 'ADMIN' ? 'default' : 'secondary'}>{u.role}</Badge> },
    {
      key: 'status',
      header: 'Status',
      cell: (u) => (
        <div className="flex flex-wrap gap-1">
          <StatusBadge status={u.active ? 'ACTIVE' : 'INACTIVE'} />
          {u.mustChangePassword && <StatusBadge status="LOW" label="Must change password" />}
        </div>
      ),
    },
    { key: 'createdAt', header: 'Created', cell: (u) => formatDate(u.createdAt) },
    {
      key: 'actions',
      header: '',
      className: 'w-24 text-right',
      cell: (u) => (
        <div className="flex justify-end">
          <Button variant="ghost" size="icon" onClick={() => setForm({ open: true, user: u })} aria-label={`Edit ${u.username}`}>
            <PencilIcon className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setReset({ open: true, user: u })} aria-label={`Reset password of ${u.username}`}>
            <KeyRoundIcon className="size-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Users"
        description="Staff accounts. Users are deactivated, never deleted, so past orders keep their history."
        actions={
          <Button onClick={() => setForm({ open: true, user: null })}>
            <PlusIcon className="size-4" /> Add user
          </Button>
        }
      />
      <DataTable columns={columns} data={data} loading={loading} error={error} onRetry={reload} />
      <UserFormDialog
        open={form.open}
        user={form.user}
        onOpenChange={(open) => setForm((f) => ({ ...f, open }))}
        onSaved={() => reload()}
      />
      <ResetPasswordDialog open={reset.open} user={reset.user} onOpenChange={(open) => setReset((r) => ({ ...r, open }))} />
    </div>
  )
}
