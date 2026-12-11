import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Bell, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLogout } from '../../features/auth/hooks/useAuth';

const PAGE_TITLES = {
  '/admin': 'Dashboard',
  '/admin/orders': 'Orders',
  '/admin/tables': 'Tables & Areas',
  '/admin/kitchen': 'Kitchen Overview',
  '/admin/menu-items': 'Menu Items',
  '/admin/categories': 'Categories',
  '/admin/modifiers': 'Modifiers',
  '/admin/ingredients': 'Ingredients',
  '/admin/stock': 'Stock Management',
  '/admin/billing': 'Billing & Payments',
  '/admin/staff': 'Staff Management',
  '/admin/roles': 'Roles & Permissions',
};

export default function AdminTopbar({ onOpenSidebar }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const { mutate: doLogout, isPending: isLoggingOut } = useLogout();

  const handleLogout = () => {
    doLogout(undefined, {
      onSettled: () => navigate('/admin/login', { replace: true }),
    });
  };

  const currentTitle =
    Object.entries(PAGE_TITLES)
      .sort((a, b) => b[0].length - a[0].length)
      .find(([path]) =>
        path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path),
      )?.[1] || 'Admin Panel';

  const displayName = user?.email ? user.email.split('@')[0] : 'Admin';
  const displayRole = user?.roles?.[0] || 'ADMIN';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 md:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-base font-semibold text-slate-800">{currentTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-500 ring-2 ring-white" />
        </button>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          title="Logout"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 disabled:opacity-50 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Logout</span>
        </button>

        <div className="flex items-center gap-2.5 pl-1">
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={displayName}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-800 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}

          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-slate-900 leading-tight">{displayName}</p>
            <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{displayRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
