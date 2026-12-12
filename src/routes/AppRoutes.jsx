import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import PrintLayout from '@/components/layout/PrintLayout'
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage'
import LoginPage from '@/pages/auth/LoginPage'
import CustomerDetailPage from '@/pages/customers/CustomerDetailPage'
import CustomerListPage from '@/pages/customers/CustomerListPage'
import NotFoundPage from '@/pages/errors/NotFoundPage'
import IngredientDetailPage from '@/pages/ingredients/IngredientDetailPage'
import IngredientListPage from '@/pages/ingredients/IngredientListPage'
import ItemListPage from '@/pages/items/ItemListPage'
import OrderDetailPage from '@/pages/orders/OrderDetailPage'
import OrderListPage from '@/pages/orders/OrderListPage'
import PosPage from '@/pages/pos/PosPage'
import PrintBillPage from '@/pages/print/PrintBillPage'
import PrintKotPage from '@/pages/print/PrintKotPage'
import DiscountReportPage from '@/pages/reports/DiscountReportPage'
import ItemSalesReportPage from '@/pages/reports/ItemSalesReportPage'
import LowStockReportPage from '@/pages/reports/LowStockReportPage'
import RevenueReportPage from '@/pages/reports/RevenueReportPage'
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
        {/* 80mm receipts, loaded in a hidden iframe by lib/print.js */}
        <Route path="print" element={<PrintLayout />}>
          <Route path="bill/:id" element={<PrintBillPage />} />
          <Route path="kot/:key" element={<PrintKotPage />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="pos" element={<PosPage />} />
          <Route path="pos/orders/:orderId" element={<PosPage />} />
          <Route path="orders" element={<OrderListPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="customers" element={<CustomerListPage />} />
          <Route path="customers/:id" element={<CustomerDetailPage />} />
          <Route path="items" element={<ItemListPage />} />
          <Route path="ingredients" element={<IngredientListPage />} />

          <Route element={<RoleRoute roles={['ADMIN']} />}>
            <Route path="ingredients/:id" element={<IngredientDetailPage />} />
            <Route path="reports/revenue" element={<RevenueReportPage />} />
            <Route path="reports/items" element={<ItemSalesReportPage />} />
            <Route path="reports/discounts" element={<DiscountReportPage />} />
            <Route path="reports/low-stock" element={<LowStockReportPage />} />
            <Route path="users" element={<UserListPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
