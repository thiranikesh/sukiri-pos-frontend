import { BikeIcon, ShoppingBagIcon, UtensilsIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const TYPES = [
  { value: 'DINE_IN', label: 'Dine-in', icon: UtensilsIcon },
  { value: 'TAKEAWAY', label: 'Takeaway', icon: ShoppingBagIcon },
  { value: 'DELIVERY', label: 'Delivery', icon: BikeIcon },
]

export default function OrderTypeSelector({ value, onChange, disabled }) {
  return (
    <div className="inline-flex rounded-lg border bg-muted p-1" role="radiogroup" aria-label="Order type">
      {TYPES.map((t) => (
        <button
          key={t.value}
          type="button"
          role="radio"
          aria-checked={value === t.value}
          disabled={disabled && value !== t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            'flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium transition-colors disabled:opacity-40',
            value === t.value ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <t.icon className="size-4" />
          {t.label}
        </button>
      ))}
    </div>
  )
}
