import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import TextField from '@/components/common/form/TextField'
import { userApi } from '@/api/userApi'
import { handleFormError } from '@/lib/apiErrors'
import { resetPasswordSchema } from '@/schemas/userSchemas'

export default function ResetPasswordDialog({ open, onOpenChange, user }) {
  const form = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { newPassword: '' } })

  useEffect(() => {
    if (open) form.reset({ newPassword: '' })
  }, [open, form])

  const onSubmit = async ({ newPassword }) => {
    try {
      await userApi.resetPassword(user.id, newPassword)
      toast.success(`Password reset for ${user.username}`)
      onOpenChange(false)
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>{user?.fullName} will have to change it at the next login.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <TextField control={form.control} name="newPassword" label="New password" type="password" autoComplete="new-password" />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Reset password
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
