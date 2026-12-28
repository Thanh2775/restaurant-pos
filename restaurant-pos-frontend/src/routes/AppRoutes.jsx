// AppRoutes.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import AdminProtectedRoute from './AdminProtectedRoute';
import AdminLoginPage from '../pages/auth/AdminLoginPage';
import RolePage from '../pages/admin/RolePage';
import UserPage from '../pages/admin/UserPage';
import MenuPage from '../pages/admin/MenuPage';
// Import các page của RestaurantPOS...

export default function AppRoutes() {
  return (
    <Routes>
      {/* Điều hướng mặc định nếu chưa có trang POS/KDS */}
      <Route path="/" element={<Navigate to="/admin" replace />} />

      {/* Trang đăng nhập Admin độc lập */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Khung trang quản trị RestaurantPOS */}
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute allowedRoles={['ADMIN']}>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        {/* <Route index element={<DashboardPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="tables" element={<TablesAreasPage />} />
        <Route path="kitchen" element={<KitchenOverviewPage />} />

        <Route path="menu-items" element={<MenuItemsPage />} />
        <Route path="menu-items/new" element={<MenuItemFormPage />} />
        <Route path="menu-items/:id/edit" element={<MenuItemFormPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="modifiers" element={<ModifiersPage />} />
        <Route path="ingredients" element={<IngredientsPage />} />
        <Route path="stock" element={<StockManagementPage />} />

        <Route path="billing" element={<BillingPaymentsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="staff" element={<StaffManagementPage />} />
        <Route path="roles" element={<RolesPermissionsPage />} />
        <Route path="settings" element={<SettingsPage />} />*/}
        <Route path="roles" element={<RolePage />} />
        <Route path="staff" element={<UserPage />} />
        <Route path="menu" element={<MenuPage />} />
      </Route>

      {/* Fallback 404 */}
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
