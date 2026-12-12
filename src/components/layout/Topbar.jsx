import { useNavigate } from 'react-router-dom'
import { KeyRoundIcon, LogOutIcon, UserIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import LowStockBadge from '@/components/layout/LowStockBadge'
import { useAuth } from '@/hooks/useAuth'

export default function Topbar({ children }) {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const initials = (user?.fullName || user?.username || '?')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-end gap-3 border-b bg-background px-4 print:hidden">
      {children}
      {isAdmin && <LowStockBadge />}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-10 gap-2 px-2">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <div className="text-left leading-tight">
              <p className="text-sm font-medium">{user?.fullName}</p>
              <Badge variant="secondary" className="h-4 px-1 text-[10px]">
                {user?.role}
              </Badge>
            </div>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="flex items-center gap-2">
            <UserIcon className="size-4" /> {user?.username}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate('/change-password')}>
            <KeyRoundIcon className="size-4" /> Change password
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout} variant="destructive">
            <LogOutIcon className="size-4" /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
