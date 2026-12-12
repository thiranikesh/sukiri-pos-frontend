import { NavLink } from 'react-router-dom'
import { UtensilsIcon } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { NAV_SECTIONS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export default function Sidebar() {
  const { hasRole } = useAuth()

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground print:hidden">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <UtensilsIcon className="size-4" />
        </div>
        <div className="leading-tight">
          <p className="font-semibold">Sukiri Hotel</p>
          <p className="text-xs text-muted-foreground">Point of Sale</p>
        </div>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto p-3">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter((i) => hasRole(...i.roles))
          if (!items.length) return null
          return (
            <div key={section.title} className="space-y-1">
              <p className="px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{section.title}</p>
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent',
                      isActive && 'bg-sidebar-accent text-primary',
                    )
                  }
                >
                  <item.icon className="size-4" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
