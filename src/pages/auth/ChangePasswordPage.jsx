import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import TextField from '@/components/common/form/TextField'
import { authApi } from '@/api/authApi'
import { useAuth } from '@/hooks/useAuth'
import { handleFormError } from '@/lib/apiErrors'
import { changePasswordSchema } from '@/schemas/authSchemas'

export default function ChangePasswordPage() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      await authApi.changePassword({ currentPassword, newPassword })
      await refreshUser()
      toast.success('Password changed')
      navigate('/', { replace: true })
    } catch (error) {
      handleFormError(form, error)
    }
  }

  return (
    <div className="flex justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            {user?.mustChangePassword
              ? 'You must set a new password before continuing.'
              : 'Choose a new password of at least 6 characters.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <TextField control={form.control} name="currentPassword" label="Current password" type="password" autoComplete="current-password" />
              <TextField control={form.control} name="newPassword" label="New password" type="password" autoComplete="new-password" />
              <TextField control={form.control} name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                Save password
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
