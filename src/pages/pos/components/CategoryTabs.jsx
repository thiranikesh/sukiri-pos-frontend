import { cn } from '@/lib/utils'

export default function CategoryTabs({ categories, value, onChange }) {
  const tabs = [{ id: 'all', name: 'All' }, ...categories]
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {tabs.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(String(c.id))}
          className={cn(
            'h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors',
            value === String(c.id) ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-accent',
          )}
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}
