// AdminProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function AdminProtectedRoute({ children, allowedRoles = ['ADMIN'] }) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const roles = user?.roles ?? [];
  const hasAccess = roles.some((r) => allowedRoles.includes(r.toUpperCase()));
  if (!hasAccess) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
