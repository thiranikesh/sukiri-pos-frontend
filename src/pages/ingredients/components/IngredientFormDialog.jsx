import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import MoneyField from '@/components/common/form/MoneyField'
import NumberField from '@/components/common/form/NumberField'
import SelectField from '@/components/common/form/SelectField'
import SwitchField from '@/components/common/form/SwitchField'
import TextField from '@/components/common/form/TextField'
import { ingredientApi } from '@/api/ingredientApi'
import { handleFormError } from '@/lib/apiErrors'
import { UNITS } from '@/lib/constants'
import { ingredientSchema } from '@/schemas/ingredientSchemas'

const EMPTY = { name: '', unit: '', reorderLevel: '', unitCost: '', supplier: '', active: true, openingQuantity: '' }

function toFormValues(ingredient) {
  if (!ingredient) return EMPTY
  return {
    name: ingredient.name,
    unit: ingredient.unit,
    reorderLevel: String(Number(ingredient.reorderLevel)),
    unitCost: String(ingredient.unitCost),
    supplier: ingredient.supplier ?? '',
    active: ingredient.active,
    openingQuantity: '',
  }
}

/** Create (ingredient = null) or edit ingredient details. The quantity changes only through movements. */
export default function IngredientFormDialog({ open, onOpenChange, ingredient, onSaved }) {
  const form = useForm({ resolver: zodResolver(ingredientSchema), defaultValues: EMPTY })
  const unit = useWatch({ control: form.control, name: 'unit' })

  useEffect(() => {
    if (open) form.reset(toFormValues(ingredient))
  }, [open, ingredient, form])

  const onSubmit = async (values) => {
    const payload = { ...values, supplier: values.supplier || null }
    if (ingredient) delete payload.openingQuantity
    try {
      const saved = ingredient ? await ingredientApi.update(ingredient.id, payload) : await ingredientApi.create(payload)
      toast.success(ingredient ? 'Ingredient updated' : 'Ingredient added')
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
          <DialogTitle>{ingredient ? 'Edit ingredient' : 'Add ingredient'}</DialogTitle>
          <DialogDescription>
            {ingredient
              ? 'To change the quantity, record a stock movement instead.'
              : 'The opening quantity is recorded as the first stock movement.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-3 gap-4">
              <TextField control={form.control} name="name" label="Name" placeholder="Chicken" className="col-span-2" />
              <SelectField
                control={form.control}
                name="unit"
                label="Unit"
                options={UNITS.map((u) => ({ value: u, label: u }))}
                disabled={Boolean(ingredient)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <NumberField
                control={form.control}
                name="reorderLevel"
                label="Reorder level"
                suffix={unit || undefined}
                description="Low stock at or below this"
              />
              <MoneyField control={form.control} name="unitCost" label={`Unit cost${unit ? ` (per ${unit})` : ''}`} />
            </div>
            {!ingredient && (
              <NumberField
                control={form.control}
                name="openingQuantity"
                label="Opening quantity (optional)"
                suffix={unit || undefined}
              />
            )}
            <TextField control={form.control} name="supplier" label="Supplier (optional)" />
            <SwitchField control={form.control} name="active" label="Active" description="Off = hidden and not tracked" />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {ingredient ? 'Save changes' : 'Add ingredient'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
