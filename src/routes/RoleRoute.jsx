import { Outlet } from 'react-router-dom'
import ForbiddenPage from '@/pages/errors/ForbiddenPage'
import { useAuth } from '@/hooks/useAuth'

/** Shows the 403 page when the user's role is not in `roles`. The backend enforces the same rules. */
export default function RoleRoute({ roles }) {
  const { hasRole } = useAuth()
  return hasRole(...roles) ? <Outlet /> : <ForbiddenPage />
}
