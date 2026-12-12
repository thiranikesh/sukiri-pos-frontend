import { Navigate } from 'react-router-dom'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import { useAuth } from '@/hooks/useAuth'

/** "/" is the dashboard for admins and the POS screen for cashiers (spec §4.10.4). */
export default function HomeRoute() {
  const { isAdmin } = useAuth()
  return isAdmin ? <DashboardPage /> : <Navigate to="/pos" replace />
}
