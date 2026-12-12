import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import SelectField from '@/components/common/form/SelectField'
import SwitchField from '@/components/common/form/SwitchField'
import TextField from '@/components/common/form/TextField'
import { userApi } from '@/api/userApi'
import { handleFormError } from '@/lib/apiErrors'
import { userCreateSchema, userUpdateSchema } from '@/schemas/userSchemas'

const ROLE_OPTIONS = [
  { value: 'CASHIER', label: 'Cashier — takes orders and prints bills' },
  { value: 'ADMIN', label: 'Admin — full access including reports' },
]

/** Create a user (user = null) or edit name, role and active status. */
export default function UserFormDialog({ open, onOpenChange, user, onSaved }) {
  const isEdit = Boolean(user)
  const form = useForm({
    resolver: zodResolver(isEdit ? userUpdateSchema : userCreateSchema),
    defaultValues: {},
  })

  useEffect(() => {
    if (!open) return
    form.reset(
      isEdit
        ? { fullName: user.fullName, role: user.role, active: user.active }
        : { username: '', fullName: '', role: 'CASHIER', password: '' },
    )
  }, [open, isEdit, user, form])

  const onSubmit = async (values) => {
    try {
      const saved = isEdit ? await userApi.update(user.id, values) : await userApi.create(values)
      toast.success(isEdit ? 'User updated' : 'User created. They must change the password on first login.')
      onSaved(saved)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit ${user.username}` : 'Add user'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Deactivated users cannot log in.' : 'The user will be asked to change this password on first login.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {!isEdit && <TextField control={form.control} name="username" label="Username" autoComplete="off" />}
            <TextField control={form.control} name="fullName" label="Full name" />
            <SelectField control={form.control} name="role" label="Role" options={ROLE_OPTIONS} />
            {!isEdit && (
              <TextField control={form.control} name="password" label="Initial password" type="password" autoComplete="new-password" />
            )}
            {isEdit && <SwitchField control={form.control} name="active" label="Active" description="Allow this user to log in" />}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {isEdit ? 'Save changes' : 'Create user'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
