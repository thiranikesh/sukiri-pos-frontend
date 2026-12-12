import { Loader2Icon } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function LoadingSpinner({ fullScreen = false, className, label }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-2 text-muted-foreground',
        fullScreen ? 'h-screen w-full' : 'py-10',
        className,
      )}
    >
      <Loader2Icon className="size-5 animate-spin" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  )
}
