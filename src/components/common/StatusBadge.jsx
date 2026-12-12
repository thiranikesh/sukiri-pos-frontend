import { Badge } from '@/components/ui/badge'
import { humanize } from '@/lib/formatters'
import { cn } from '@/lib/utils'

const STYLES = {
  OPEN: 'bg-chart-3/15 text-chart-3',
  PAID: 'bg-success/15 text-success',
  CANCELLED: 'bg-muted text-muted-foreground',
  VOIDED: 'bg-destructive/15 text-destructive',
  LOW: 'bg-warning/25 text-foreground',
  OUT: 'bg-destructive/15 text-destructive',
  ACTIVE: 'bg-success/15 text-success',
  INACTIVE: 'bg-muted text-muted-foreground',
  AVAILABLE: 'bg-success/15 text-success',
  SOLD_OUT: 'bg-warning/25 text-foreground',
  FREE: 'bg-success/15 text-success',
  OCCUPIED: 'bg-primary/15 text-primary',
}

export default function StatusBadge({ status, label, className }) {
  return (
    <Badge variant="outline" className={cn('border-transparent font-medium', STYLES[status], className)}>
      {label ?? humanize(status)}
    </Badge>
  )
}
