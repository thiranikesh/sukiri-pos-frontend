import { useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import MoneyField from '@/components/common/form/MoneyField'
import NumberField from '@/components/common/form/NumberField'
import TextareaField from '@/components/common/form/TextareaField'
import { ingredientApi } from '@/api/ingredientApi'
import { handleFormError } from '@/lib/apiErrors'
import { MOVEMENT_TYPES } from '@/lib/constants'
import { formatQty } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { makeMovementSchema } from '@/schemas/ingredientSchemas'

const TYPE_INFO = {
  PURCHASE: { label: 'Purchase', hint: 'Stock received from a supplier (adds).', qtyLabel: 'Quantity received' },
  USAGE: { label: 'Usage', hint: 'Issued to the kitchen (removes).', qtyLabel: 'Quantity used' },
  WASTAGE: { label: 'Wastage', hint: 'Spoiled or damaged (removes).', qtyLabel: 'Quantity wasted' },
  ADJUSTMENT: { label: 'Stock count', hint: 'Set the quantity to what was counted.', qtyLabel: 'Counted quantity' },
}

/** Records a stock movement for one ingredient (spec STK-02..05). */
export default function StockMovementDialog({ open, onOpenChange, ingredient, initialType = 'PURCHASE', onSaved }) {
  const schema = useMemo(() => makeMovementSchema(ingredient?.currentQuantity ?? 0), [ingredient])
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { type: initialType, quantity: '', unitCost: '', note: '' },
  })
  const [type, quantity] = useWatch({ control: form.control, name: ['type', 'quantity'] })

  useEffect(() => {
    if (open && ingredient) {
      form.reset({ type: initialType, quantity: '', unitCost: String(ingredient.unitCost ?? ''), note: '' })
    }
  }, [open, ingredient, initialType, form])

  if (!ingredient) return null

  const current = Number(ingredient.currentQuantity)
  const qty = quantity === '' ? null : Number(quantity)
  const after =
    qty === null || Number.isNaN(qty)
      ? null
      : type === 'PURCHASE'
        ? current + qty
        : type === 'ADJUSTMENT'
          ? qty
          : current - qty

  const onSubmit = async (values) => {
    const payload = { ...values, unitCost: values.type === 'PURCHASE' ? values.unitCost : undefined }
    try {
      const movement = await ingredientApi.recordMovement(ingredient.id, payload)
      toast.success(`${TYPE_INFO[values.type].label} recorded · ${ingredient.name} now ${formatQty(movement.quantityAfter, ingredient.unit)}`)
      onSaved(movement)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record stock · {ingredient.name}</DialogTitle>
          <DialogDescription>In stock: {formatQty(current, ingredient.unit)}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">
              {MOVEMENT_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => form.setValue('type', t, { shouldValidate: form.formState.isSubmitted })}
                  className={cn(
                    'h-9 rounded-md text-sm font-medium transition-colors',
                    type === t ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {TYPE_INFO[t].label}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{TYPE_INFO[type].hint}</p>

            <div className="grid grid-cols-2 gap-4">
              <NumberField
                control={form.control}
                name="quantity"
                label={TYPE_INFO[type].qtyLabel}
                suffix={ingredient.unit}
                autoFocus
              />
              {type === 'PURCHASE' && (
                <MoneyField control={form.control} name="unitCost" label={`Unit cost (per ${ingredient.unit})`} />
              )}
            </div>
            <TextareaField control={form.control} name="note" label="Note (optional)" rows={2} />

            {after !== null && (
              <p className={cn('rounded-md bg-muted px-3 py-2 text-sm', after < 0 && 'bg-destructive/10 text-destructive')}>
                After this: <span className="font-medium tabular-nums">{formatQty(after, ingredient.unit)}</span>
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Record
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
