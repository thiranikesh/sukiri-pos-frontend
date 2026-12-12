import { InboxIcon } from 'lucide-react'

export default function EmptyState({ title = 'Nothing here yet', description, icon: Icon = InboxIcon, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <Icon className="size-10 text-muted-foreground/60" />
      <p className="font-medium">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}
