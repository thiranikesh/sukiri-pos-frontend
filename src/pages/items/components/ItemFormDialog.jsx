import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { TriangleAlertIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import MoneyField from '@/components/common/form/MoneyField'
import SelectField from '@/components/common/form/SelectField'
import SwitchField from '@/components/common/form/SwitchField'
import TextField from '@/components/common/form/TextField'
import { itemApi } from '@/api/itemApi'
import { handleFormError } from '@/lib/apiErrors'
import { itemSchema } from '@/schemas/itemSchemas'

const EMPTY = { code: '', name: '', categoryId: '', sellingPrice: '', costPrice: '', available: true, active: true }

function toFormValues(item) {
  if (!item) return EMPTY
  return {
    code: item.code,
    name: item.name,
    categoryId: String(item.categoryId),
    sellingPrice: String(item.sellingPrice),
    costPrice: String(item.costPrice),
    available: item.available,
    active: item.active,
  }
}

/** Create (item = null) or edit an item. */
export default function ItemFormDialog({ open, onOpenChange, item, categories, onSaved }) {
  const form = useForm({ resolver: zodResolver(itemSchema), defaultValues: EMPTY })
  const [selling, cost] = useWatch({ control: form.control, name: ['sellingPrice', 'costPrice'] })
  const costAbovePrice = Number(cost) > 0 && Number(selling) > 0 && Number(cost) > Number(selling)

  useEffect(() => {
    if (open) form.reset(toFormValues(item))
  }, [open, item, form])

  const onSubmit = async (values) => {
    const payload = { ...values, categoryId: Number(values.categoryId) }
    try {
      const saved = item ? await itemApi.update(item.id, payload) : await itemApi.create(payload)
      toast.success(item ? 'Item updated' : 'Item created')
      onSaved(saved)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit item' : 'Add item'}</DialogTitle>
          <DialogDescription>
            {item ? 'Price changes apply to new orders only.' : 'Each variant (e.g. Chicken / Cheese Kottu) is a separate item.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-3 gap-4">
              <TextField control={form.control} name="code" label="Code" placeholder="KT-CHK" className="col-span-1" />
              <TextField control={form.control} name="name" label="Name" placeholder="Chicken Kottu" className="col-span-2" />
            </div>
            <SelectField
              control={form.control}
              name="categoryId"
              label="Category"
              options={categories.map((c) => ({ value: c.id, label: c.active ? c.name : `${c.name} (inactive)` }))}
            />
            <div className="grid grid-cols-2 gap-4">
              <MoneyField control={form.control} name="sellingPrice" label="Selling price" />
              <MoneyField control={form.control} name="costPrice" label="Cost price" />
            </div>
            {costAbovePrice && (
              <p className="flex items-center gap-2 rounded-md bg-warning/20 px-3 py-2 text-sm">
                <TriangleAlertIcon className="size-4 shrink-0" />
                Cost price is higher than the selling price. You can still save.
              </p>
            )}
            <div className="grid grid-cols-2 gap-4">
              <SwitchField control={form.control} name="available" label="Available" description="Off = sold out today" />
              <SwitchField control={form.control} name="active" label="Active" description="Off = hidden from menu" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {item ? 'Save changes' : 'Add item'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
