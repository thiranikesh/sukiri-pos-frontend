import { Navigate, Outlet, useLocation } from 'react-router-dom'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useAuth } from '@/hooks/useAuth'

/** Requires a logged-in user. Forces a password change when the account requires it. */
export default function ProtectedRoute() {
  const { isAuthenticated, initializing, user } = useAuth()
  const location = useLocation()

  if (initializing) return <LoadingSpinner fullScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }
  return <Outlet />
}
