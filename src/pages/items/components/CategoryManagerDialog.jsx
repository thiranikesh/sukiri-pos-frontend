import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { PencilIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { ScrollArea } from '@/components/ui/scroll-area'
import NumberField from '@/components/common/form/NumberField'
import SwitchField from '@/components/common/form/SwitchField'
import TextField from '@/components/common/form/TextField'
import StatusBadge from '@/components/common/StatusBadge'
import { categoryApi } from '@/api/categoryApi'
import { handleFormError } from '@/lib/apiErrors'
import { cn } from '@/lib/utils'
import { categorySchema } from '@/schemas/itemSchemas'

export default function CategoryManagerDialog({ open, onOpenChange, categories, onChanged }) {
  const [editing, setEditing] = useState(null)
  const nextOrder = categories.reduce((max, c) => Math.max(max, c.displayOrder), 0) + 1
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', displayOrder: String(nextOrder), active: true },
  })

  const startEdit = (category) => {
    setEditing(category)
    form.reset({ name: category.name, displayOrder: String(category.displayOrder), active: category.active })
  }

  const resetForm = (order = nextOrder) => {
    setEditing(null)
    form.reset({ name: '', displayOrder: String(order), active: true })
  }

  const onSubmit = async (values) => {
    try {
      if (editing) await categoryApi.update(editing.id, values)
      else await categoryApi.create(values)
      toast.success(editing ? 'Category updated' : 'Category added')
      await onChanged()
      resetForm(editing ? nextOrder : Math.max(nextOrder, values.displayOrder + 1))
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) resetForm()
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Menu categories</DialogTitle>
          <DialogDescription>Categories appear as tabs on the POS screen, sorted by order.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 rounded-lg border p-3" noValidate>
            <p className="text-sm font-medium">{editing ? `Edit "${editing.name}"` : 'Add a category'}</p>
            <div className="grid grid-cols-[1fr_100px] gap-3">
              <TextField control={form.control} name="name" label="Name" placeholder="e.g. Kottu" />
              <NumberField control={form.control} name="displayOrder" label="Order" step="1" min="0" />
            </div>
            <SwitchField control={form.control} name="active" label="Active" />
            <div className="flex justify-end gap-2">
              {editing && (
                <Button type="button" variant="outline" size="sm" onClick={() => resetForm()}>
                  Cancel edit
                </Button>
              )}
              <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
                {editing ? 'Save' : 'Add'}
              </Button>
            </div>
          </form>
        </Form>

        <ScrollArea className="max-h-72">
          <ul className="divide-y rounded-lg border">
            {categories.map((c) => (
              <li key={c.id} className={cn('flex items-center gap-3 px-3 py-2', editing?.id === c.id && 'bg-accent')}>
                <span className="w-8 text-sm text-muted-foreground tabular-nums">{c.displayOrder}</span>
                <span className="flex-1 font-medium">{c.name}</span>
                {!c.active && <StatusBadge status="INACTIVE" />}
                <Button variant="ghost" size="icon" onClick={() => startEdit(c)} aria-label={`Edit ${c.name}`}>
                  <PencilIcon className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
