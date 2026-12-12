import { useEffect, useMemo } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { BanknoteIcon, CreditCardIcon, PlusIcon, QrCodeIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import MoneyField from '@/components/common/form/MoneyField'
import TextField from '@/components/common/form/TextField'
import { orderApi } from '@/api/orderApi'
import { handleFormError } from '@/lib/apiErrors'
import { formatMoney } from '@/lib/formatters'
import { round2 } from '@/lib/orderCalc'
import { cn } from '@/lib/utils'
import { makePaymentSchema } from '@/schemas/orderSchemas'

const METHODS = [
  { value: 'CASH', label: 'Cash', icon: BanknoteIcon },
  { value: 'CARD', label: 'Card', icon: CreditCardIcon },
  { value: 'ONLINE', label: 'Online / QR', icon: QrCodeIcon },
]
const QUICK_CASH = [1000, 2000, 5000]

const entry = (method, amount) => ({ method, amount: amount > 0 ? String(amount) : '', tendered: '', reference: '' })

/** Settle an order with one or more payments (spec §4.7). */
export default function PaymentDialog({ open, onOpenChange, order, onPaid }) {
  const balance = Number(order?.balanceDue ?? 0)
  const schema = useMemo(() => makePaymentSchema(balance), [balance])
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { payments: [entry('CASH', balance)] } })
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'payments' })
  const payments = useWatch({ control: form.control, name: 'payments' }) ?? []

  useEffect(() => {
    if (open) form.reset({ payments: [entry('CASH', balance)] })
  }, [open, balance, form])

  const allocated = round2(payments.reduce((s, p) => s + (Number(p?.amount) || 0), 0))
  const remaining = round2(balance - allocated)
  const change = round2(
    payments.reduce((s, p) => s + (p?.method === 'CASH' && p.tendered ? Math.max(Number(p.tendered) - Number(p.amount || 0), 0) : 0), 0),
  )
  const arrayError = form.formState.errors.payments?.message || form.formState.errors.payments?.root?.message

  const submit = async (values) => {
    try {
      const updated = await orderApi.addPayments(
        order.id,
        values.payments.map((p) => ({
          method: p.method,
          amount: p.amount,
          tendered: p.method === 'CASH' ? (p.tendered ?? p.amount) : undefined,
          reference: p.method === 'CASH' ? undefined : p.reference || undefined,
        })),
      )
      onPaid(updated)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  if (!order) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Payment · {order.billNo}</DialogTitle>
          <DialogDescription>Split the bill across methods with “Add payment”.</DialogDescription>
        </DialogHeader>

        <div className="flex items-baseline justify-between rounded-lg bg-primary/10 px-4 py-3">
          <span className="text-sm font-medium">Amount due</span>
          <span className="text-2xl font-bold tabular-nums text-primary">{formatMoney(balance)}</span>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
            {fields.map((f, index) => {
              const p = payments[index] ?? f
              const amount = Number(p.amount) || 0
              return (
                <div key={f.id} className="space-y-3 rounded-lg border p-3">
                  <div className="flex items-center gap-2">
                    {METHODS.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => form.setValue(`payments.${index}.method`, m.value, { shouldValidate: form.formState.isSubmitted })}
                        className={cn(
                          'flex h-10 flex-1 items-center justify-center gap-2 rounded-md border text-sm font-medium',
                          p.method === m.value ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-accent',
                        )}
                      >
                        <m.icon className="size-4" /> {m.label}
                      </button>
                    ))}
                    {fields.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove payment">
                        <XIcon className="size-4" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <MoneyField control={form.control} name={`payments.${index}.amount`} label="Amount" />
                    {p.method === 'CASH' ? (
                      <MoneyField control={form.control} name={`payments.${index}.tendered`} label="Cash received" placeholder={amount ? String(amount) : ''} />
                    ) : (
                      <TextField
                        control={form.control}
                        name={`payments.${index}.reference`}
                        label={p.method === 'CARD' ? 'Card last 4 (optional)' : 'Reference (optional)'}
                      />
                    )}
                  </div>
                  {p.method === 'CASH' && (
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" size="sm" variant="secondary" onClick={() => form.setValue(`payments.${index}.tendered`, String(amount))}>
                        Exact
                      </Button>
                      {QUICK_CASH.filter((c) => c >= amount).map((c) => (
                        <Button key={c} type="button" size="sm" variant="secondary" onClick={() => form.setValue(`payments.${index}.tendered`, String(c))}>
                          {formatMoney(c)}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}

            {remaining > 0 && (
              <Button type="button" variant="outline" className="w-full" onClick={() => append(entry('CARD', remaining))}>
                <PlusIcon className="size-4" /> Add payment ({formatMoney(remaining)} left)
              </Button>
            )}

            <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
              <div className="flex justify-between"><span>Allocated</span><span className="tabular-nums">{formatMoney(allocated)}</span></div>
              {remaining !== 0 && (
                <div className={cn('flex justify-between', remaining < 0 && 'text-destructive')}>
                  <span>{remaining > 0 ? 'Still to pay' : 'Over by'}</span>
                  <span className="tabular-nums">{formatMoney(Math.abs(remaining))}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold">
                <span>Change to give</span>
                <span className="tabular-nums">{formatMoney(change)}</span>
              </div>
            </div>
            {arrayError && <p className="text-sm text-destructive">{arrayError}</p>}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Back
              </Button>
              <Button type="submit" className="h-11 min-w-40" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving…' : 'Complete & print'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
