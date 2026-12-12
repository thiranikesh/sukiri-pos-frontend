import { Link } from 'react-router-dom'
import { ShieldAlertIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ForbiddenPage() {
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
      <ShieldAlertIcon className="size-12 text-destructive" />
      <p className="text-lg font-semibold">Access denied</p>
      <p className="text-muted-foreground">You do not have permission to view this page.</p>
      <Button asChild variant="outline">
        <Link to="/">Go home</Link>
      </Button>
    </div>
  )
}
