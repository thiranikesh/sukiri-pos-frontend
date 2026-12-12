import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { UtensilsIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import TextField from '@/components/common/form/TextField'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage } from '@/lib/apiErrors'
import { loginSchema } from '@/schemas/authSchemas'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { username: '', password: '' } })

  useEffect(() => {
    if (params.get('expired')) toast.info('Your session has expired. Please log in again.')
  }, [params])

  if (isAuthenticated) return <Navigate to="/" replace />

  const onSubmit = async ({ username, password }) => {
    try {
      const user = await login(username, password)
      const from = location.state?.from?.pathname
      if (user.mustChangePassword) navigate('/change-password', { replace: true })
      else navigate(from && from !== '/login' ? from : '/', { replace: true })
    } catch (error) {
      form.setError('root', { message: getErrorMessage(error, 'Login failed') })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100 p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="items-center text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <UtensilsIcon className="size-6" />
          </div>
          <CardTitle className="text-xl">Sukiri Hotel POS</CardTitle>
          <CardDescription>Sign in to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <TextField control={form.control} name="username" label="Username" autoComplete="username" autoFocus />
              <TextField
                control={form.control}
                name="password"
                label="Password"
                type="password"
                autoComplete="current-password"
              />
              {form.formState.errors.root && (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {form.formState.errors.root.message}
                </p>
              )}
              <Button type="submit" className="h-11 w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
