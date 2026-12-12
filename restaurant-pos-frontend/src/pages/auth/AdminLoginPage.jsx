import { useNavigate, useLocation } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';
import LoginForm from '../../features/auth/components/LoginForm';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Lấy lại trang trước đó nếu bị redirect từ AdminProtectedRoute
  const from = location.state?.from?.pathname || '/admin';

  const handleLoginSuccess = () => {
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-center items-center p-4">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white shadow-xs">
          <UtensilsCrossed className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight">RestaurantPOS</h1>
          <p className="text-xs font-medium text-slate-500">Admin & Management Portal</p>
        </div>
      </div>

      {/* Form đăng nhập đã tích hợp Zod + useLogin + Toast */}
      <div className="w-full max-w-[400px]">
        <LoginForm onSuccess={handleLoginSuccess} />
      </div>

      <p className="mt-6 text-xs text-slate-400">
        Hệ thống quản lý vận hành nhà hàng & bếp • RestaurantPOS
      </p>
    </div>
  );
}
