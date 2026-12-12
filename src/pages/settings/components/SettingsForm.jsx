import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import MoneyField from '@/components/common/form/MoneyField'
import NumberField from '@/components/common/form/NumberField'
import TextField from '@/components/common/form/TextField'
import TextareaField from '@/components/common/form/TextareaField'
import { settingsApi } from '@/api/settingsApi'
import { useSettings } from '@/hooks/useSettings'
import { handleFormError } from '@/lib/apiErrors'
import { settingsSchema } from '@/schemas/settingsSchemas'

function toFormValues(s) {
  return {
    hotelName: s?.hotelName ?? '',
    address: s?.address ?? '',
    phone: s?.phone ?? '',
    taxRegistrationNo: s?.taxRegistrationNo ?? '',
    taxName: s?.taxName ?? 'VAT',
    taxRate: s ? String(s.taxRate) : '',
    serviceChargeRate: s ? String(s.serviceChargeRate) : '',
    defaultDeliveryFee: s ? String(s.defaultDeliveryFee) : '',
    billFooter: s?.billFooter ?? '',
  }
}

export default function SettingsForm() {
  const { settings, setSettings } = useSettings()
  const form = useForm({ resolver: zodResolver(settingsSchema), defaultValues: toFormValues(settings) })

  useEffect(() => {
    if (settings) form.reset(toFormValues(settings))
  }, [settings, form])

  const onSubmit = async (values) => {
    try {
      const saved = await settingsApi.update(values)
      setSettings(saved)
      toast.success('Settings saved. New rates apply to new orders only.')
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Bill header</CardTitle>
            <CardDescription>Printed at the top and bottom of every customer bill.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <TextField control={form.control} name="hotelName" label="Hotel name" />
            <TextField control={form.control} name="phone" label="Phone" />
            <TextField control={form.control} name="address" label="Address" className="md:col-span-2" />
            <TextField control={form.control} name="taxRegistrationNo" label="Tax registration no." description="Optional. Printed if set." />
            <TextareaField control={form.control} name="billFooter" label="Bill footer" rows={2} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Charges</CardTitle>
            <CardDescription>Orders keep the rates that applied when they were created.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-4">
            <TextField control={form.control} name="taxName" label="Tax name" />
            <NumberField control={form.control} name="taxRate" label="Tax rate" suffix="%" step="0.01" min="0" max="100" description="0 turns tax off" />
            <NumberField control={form.control} name="serviceChargeRate" label="Service charge (dine-in)" suffix="%" step="0.01" min="0" max="100" />
            <MoneyField control={form.control} name="defaultDeliveryFee" label="Default delivery fee" />
          </CardContent>
        </Card>
        <div className="flex justify-end">
          <Button type="submit" disabled={form.formState.isSubmitting || !settings}>
            Save settings
          </Button>
        </div>
      </form>
    </Form>
  )
}
