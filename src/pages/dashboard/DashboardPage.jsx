import PageHeader from '@/components/common/PageHeader'
import { useAuth } from '@/hooks/useAuth'

export default function DashboardPage() {
  const { user } = useAuth()
  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Dashboard" description={`Welcome, ${user?.fullName}`} />
    </div>
  )
}
