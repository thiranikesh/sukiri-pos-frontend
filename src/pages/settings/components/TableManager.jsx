import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { Switch } from '@/components/ui/switch'
import TextField from '@/components/common/form/TextField'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import StatusBadge from '@/components/common/StatusBadge'
import { tableApi } from '@/api/tableApi'
import { useApi } from '@/hooks/useApi'
import { handleFormError, notifyError } from '@/lib/apiErrors'
import { tableSchema } from '@/schemas/settingsSchemas'

const fetchAllTables = () => tableApi.list({ includeInactive: true })

export default function TableManager() {
  const tables = useApi(fetchAllTables, { initialData: [] })
  const [busyId, setBusyId] = useState(null)
  const form = useForm({ resolver: zodResolver(tableSchema), defaultValues: { name: '', active: true } })

  const onAdd = async (values) => {
    try {
      await tableApi.create(values)
      toast.success(`Table ${values.name.toUpperCase()} added`)
      form.reset({ name: '', active: true })
      tables.reload()
    } catch (error) {
      handleFormError(form, error)
    }
  }

  const toggleActive = async (table, active) => {
    setBusyId(table.id)
    try {
      await tableApi.update(table.id, { name: table.name, active })
      await tables.reload()
    } catch (error) {
      notifyError(error)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dine-in tables</CardTitle>
        <CardDescription>Inactive tables are hidden from the POS screen.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onAdd)} className="flex items-start gap-2" noValidate>
            <TextField control={form.control} name="name" placeholder="e.g. T11" className="w-40" />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              <PlusIcon className="size-4" /> Add table
            </Button>
          </form>
        </Form>
        {tables.loading && !tables.data.length ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {tables.data.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="font-semibold">{t.name}</p>
                  {t.occupied ? <StatusBadge status="OCCUPIED" /> : !t.active && <StatusBadge status="INACTIVE" />}
                </div>
                <Switch
                  checked={t.active}
                  disabled={busyId === t.id}
                  onCheckedChange={(v) => toggleActive(t, v)}
                  aria-label={`Table ${t.name} active`}
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
