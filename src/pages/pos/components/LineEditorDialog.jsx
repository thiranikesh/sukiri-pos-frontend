import { useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MinusIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form'
import NumberField from '@/components/common/form/NumberField'
import TextField from '@/components/common/form/TextField'
import TextareaField from '@/components/common/form/TextareaField'
import { handleFormError } from '@/lib/apiErrors'
import { formatMoney } from '@/lib/formatters'
import { lineDiscountAmount, lineSubtotal } from '@/lib/orderCalc'
import { cn } from '@/lib/utils'
import { makeLineSchema } from '@/schemas/orderSchemas'

const DISCOUNT_OPTIONS = [
  { value: 'NONE', label: 'None' },
  { value: 'PERCENT', label: '%' },
  { value: 'FIXED', label: 'Rs.' },
]

function toFormValues(line) {
  return {
    quantity: String(line.quantity),
    note: line.note ?? '',
    discountType: line.discountType,
    discountValue: line.discountType === 'NONE' ? '' : String(Number(line.discountValue)),
    discountReason: line.discountReason ?? '',
    reason: '',
  }
}

/** Edit quantity, note and per-item discount of one order line, or remove it (spec ORD-04/05). */
export default function LineEditorDialog({ open, onOpenChange, line, onSave, onRemove }) {
  const schema = useMemo(
    () => makeLineSchema({ unitPrice: line?.unitPrice ?? 0, kotSentQty: line?.kotSentQty ?? 0 }),
    [line],
  )
  const form = useForm({ resolver: zodResolver(schema), defaultValues: line ? toFormValues(line) : {} })
  const [qty, type, value] = useWatch({ control: form.control, name: ['quantity', 'discountType', 'discountValue'] })

  useEffect(() => {
    if (open && line) form.reset(toFormValues(line))
  }, [open, line, form])

  if (!line) return null

  const quantity = Math.max(Number(qty) || 0, 0)
  const subtotal = lineSubtotal(line.unitPrice, quantity)
  const discount = Math.min(lineDiscountAmount(subtotal, type, value), subtotal)
  const reducingSent = quantity < line.kotSentQty
  const sent = line.kotSentQty > 0

  const step = (delta) => form.setValue('quantity', String(Math.min(Math.max(quantity + delta, 1), 999)), { shouldValidate: true })

  const submit = async (v) => {
    try {
      await onSave({
        quantity: v.quantity,
        note: v.note || null,
        discountType: v.discountType,
        discountValue: v.discountType === 'NONE' ? null : (v.discountValue ?? 0),
        discountReason: v.discountType === 'NONE' ? null : v.discountReason || null,
        reason: v.reason || null,
      })
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  const remove = async () => {
    const reason = form.getValues('reason')?.trim()
    if (sent && !(reason && reason.length >= 3)) {
      form.setError('reason', { message: 'This item was sent to the kitchen. Give a reason to remove it.' })
      return
    }
    try {
      await onRemove(reason || undefined)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{line.itemName}</DialogTitle>
          <DialogDescription>
            {formatMoney(line.unitPrice)} each{sent && ` · ${line.kotSentQty} sent to kitchen`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
            <div className="flex items-end gap-2">
              <Button type="button" variant="outline" size="icon" className="size-11" onClick={() => step(-1)} aria-label="Decrease">
                <MinusIcon className="size-4" />
              </Button>
              <NumberField control={form.control} name="quantity" label="Quantity" step="1" min="1" max="999" className="w-28" />
              <Button type="button" variant="outline" size="icon" className="size-11" onClick={() => step(1)} aria-label="Increase">
                <PlusIcon className="size-4" />
              </Button>
            </div>
            <TextField control={form.control} name="note" label="Note" placeholder="e.g. less spicy" />

            <div className="space-y-3 rounded-lg border p-3">
              <FormField
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount</FormLabel>
                    <FormControl>
                      <div className="inline-flex rounded-md border p-0.5">
                        {DISCOUNT_OPTIONS.map((o) => (
                          <button
                            key={o.value}
                            type="button"
                            onClick={() => field.onChange(o.value)}
                            className={cn(
                              'h-8 min-w-14 rounded px-3 text-sm font-medium',
                              field.value === o.value ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
                            )}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />
              {type !== 'NONE' && (
                <div className="grid grid-cols-2 gap-3">
                  <NumberField
                    control={form.control}
                    name="discountValue"
                    label={type === 'PERCENT' ? 'Percent' : 'Amount'}
                    prefix={type === 'FIXED' ? 'Rs.' : undefined}
                    suffix={type === 'PERCENT' ? '%' : undefined}
                    step="0.01"
                    min="0"
                  />
                  <TextField control={form.control} name="discountReason" label="Reason (optional)" />
                </div>
              )}
            </div>

            {(reducingSent || sent) && (
              <TextareaField
                control={form.control}
                name="reason"
                label={reducingSent ? 'Reason for reducing (required)' : 'Reason (needed only to remove)'}
                rows={2}
              />
            )}

            <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{formatMoney(subtotal)}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-success"><span>Discount</span><span className="tabular-nums">−{formatMoney(discount)}</span></div>
              )}
              <div className="flex justify-between font-semibold"><span>Line total</span><span className="tabular-nums">{formatMoney(subtotal - discount)}</span></div>
            </div>

            <DialogFooter className="gap-2 sm:justify-between">
              <Button type="button" variant="outline" className="text-destructive" onClick={remove} disabled={form.formState.isSubmitting}>
                <Trash2Icon className="size-4" /> Remove
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
