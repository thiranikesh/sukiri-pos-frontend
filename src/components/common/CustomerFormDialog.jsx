import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import TextField from '@/components/common/form/TextField'
import TextareaField from '@/components/common/form/TextareaField'
import { customerApi } from '@/api/customerApi'
import { handleFormError } from '@/lib/apiErrors'
import { customerSchema } from '@/schemas/customerSchemas'

const EMPTY = { name: '', phone: '', address: '', notes: '' }

/**
 * Create (customer = null) or edit a customer. Used by the customers pages and by the POS
 * quick-add (spec CUS-03), where `initialPhone` pre-fills the phone that was searched.
 */
export default function CustomerFormDialog({ open, onOpenChange, customer, initialPhone, onSaved }) {
  const form = useForm({ resolver: zodResolver(customerSchema), defaultValues: EMPTY })

  useEffect(() => {
    if (!open) return
    form.reset(
      customer
        ? { name: customer.name, phone: customer.phone, address: customer.address ?? '', notes: customer.notes ?? '' }
        : { ...EMPTY, phone: initialPhone ?? '' },
    )
  }, [open, customer, initialPhone, form])

  const onSubmit = async (values) => {
    try {
      const saved = customer ? await customerApi.update(customer.id, values) : await customerApi.create(values)
      toast.success(customer ? 'Customer updated' : 'Customer added')
      onSaved?.(saved)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{customer ? 'Edit customer' : 'Add customer'}</DialogTitle>
          <DialogDescription>Phone number must be unique, e.g. 0771234567.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <TextField control={form.control} name="name" label="Name" autoFocus />
            <TextField control={form.control} name="phone" label="Phone" inputMode="tel" maxLength={10} />
            <TextareaField control={form.control} name="address" label="Address" rows={2} description="Needed for delivery orders" />
            <TextareaField control={form.control} name="notes" label="Notes" rows={2} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {customer ? 'Save changes' : 'Add customer'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
