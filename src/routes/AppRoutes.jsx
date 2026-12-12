import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage'
import LoginPage from '@/pages/auth/LoginPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import HomeRoute from '@/routes/HomeRoute'
import ProtectedRoute from '@/routes/ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
