import {
  BarChart3Icon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  PackageIcon,
  PercentIcon,
  SettingsIcon,
  ShoppingCartIcon,
  TrendingUpIcon,
  TriangleAlertIcon,
  UsersIcon,
  UserCogIcon,
  UtensilsCrossedIcon,
} from 'lucide-react'
import { ROLES } from '@/lib/constants'

const ALL = [ROLES.ADMIN, ROLES.CASHIER]
const ADMIN = [ROLES.ADMIN]

/** Sidebar menu. Each entry is shown only to the listed roles (the backend enforces the same rules). */
export const NAV_SECTIONS = [
  {
    title: 'Sales',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboardIcon, roles: ADMIN, end: true },
      { to: '/pos', label: 'POS', icon: ShoppingCartIcon, roles: ALL },
      { to: '/orders', label: 'Orders', icon: ClipboardListIcon, roles: ALL },
      { to: '/customers', label: 'Customers', icon: UsersIcon, roles: ALL },
    ],
  },
  {
    title: 'Menu & Stock',
    items: [
      { to: '/items', label: 'Menu Items', icon: UtensilsCrossedIcon, roles: ALL },
      { to: '/ingredients', label: 'Ingredients', icon: PackageIcon, roles: ALL },
    ],
  },
  {
    title: 'Reports',
    items: [
      { to: '/reports/revenue', label: 'Revenue & Profit', icon: TrendingUpIcon, roles: ADMIN },
      { to: '/reports/items', label: 'Item Sales', icon: BarChart3Icon, roles: ADMIN },
      { to: '/reports/discounts', label: 'Discounts', icon: PercentIcon, roles: ADMIN },
      { to: '/reports/low-stock', label: 'Low Stock', icon: TriangleAlertIcon, roles: ADMIN },
    ],
  },
  {
    title: 'Admin',
    items: [
      { to: '/users', label: 'Users', icon: UserCogIcon, roles: ADMIN },
      { to: '/settings', label: 'Settings', icon: SettingsIcon, roles: ADMIN },
    ],
  },
]
