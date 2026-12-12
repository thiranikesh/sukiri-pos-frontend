import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage'
import LoginPage from '@/pages/auth/LoginPage'
import CustomerDetailPage from '@/pages/customers/CustomerDetailPage'
import CustomerListPage from '@/pages/customers/CustomerListPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import ItemListPage from '@/pages/items/ItemListPage'
import SettingsPage from '@/pages/settings/SettingsPage'
import UserListPage from '@/pages/users/UserListPage'
import HomeRoute from '@/routes/HomeRoute'
import ProtectedRoute from '@/routes/ProtectedRoute'
import RoleRoute from '@/routes/RoleRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="customers" element={<CustomerListPage />} />
          <Route path="customers/:id" element={<CustomerDetailPage />} />
          <Route path="items" element={<ItemListPage />} />

          <Route element={<RoleRoute roles={['ADMIN']} />}>
            <Route path="users" element={<UserListPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
