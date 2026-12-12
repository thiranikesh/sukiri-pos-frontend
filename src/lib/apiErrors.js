import { toast } from 'sonner'

/** The best human-readable message for an axios error (backend ErrorResponse, spec §7.3). */
export function getErrorMessage(error, fallback = 'Something went wrong') {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.request && !error?.response) return 'Cannot reach server'
  return fallback
}

/** Copies backend fieldErrors onto a React Hook Form form. Returns true if any were applied. */
export function applyFieldErrors(form, error) {
  const fieldErrors = error?.response?.data?.fieldErrors
  if (!fieldErrors?.length) return false
  fieldErrors.forEach(({ field, message }) => form.setError(field, { type: 'server', message }))
  return true
}

/** Toast an error unless the axios interceptor already showed one. */
export function notifyError(error, fallback) {
  if (error?.handled) return
  toast.error(getErrorMessage(error, fallback))
}

/** For form submits: field errors go under the inputs, anything else becomes a toast. */
export function handleFormError(form, error) {
  if (!applyFieldErrors(form, error)) notifyError(error)
}
