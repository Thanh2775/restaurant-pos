import { NavLink } from 'react-router-dom';
import {
  UtensilsCrossed,
  LayoutGrid,
  ReceiptText,
  Armchair,
  ChefHat,
  Utensils,
  Layers,
  SlidersHorizontal,
  PackageOpen,
  Boxes,
  CreditCard,
  Users,
  ShieldCheck,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutGrid, end: true },
  { label: 'Orders', path: '/admin/orders', icon: ReceiptText },
  { label: 'Tables & Areas', path: '/admin/tables', icon: Armchair },
  { label: 'Kitchen Overview', path: '/admin/kitchen', icon: ChefHat },
  { label: 'Menu Items', path: '/admin/menu-items', icon: Utensils },
  { label: 'Categories', path: '/admin/categories', icon: Layers },
  { label: 'Modifiers', path: '/admin/modifiers', icon: SlidersHorizontal },
  { label: 'Ingredients', path: '/admin/ingredients', icon: PackageOpen },
  { label: 'Stock Management', path: '/admin/stock', icon: Boxes },
  { label: 'Billing & Payments', path: '/admin/billing', icon: CreditCard },
  { label: 'Staff Management', path: '/admin/staff', icon: Users },
  { label: 'Roles & Permissions', path: '/admin/roles', icon: ShieldCheck },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
      isActive
        ? 'bg-orange-50 text-orange-600 font-semibold'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`;

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-60 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand Logo */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white shadow-xs">
            <UtensilsCrossed className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-none">RestaurantPOS</p>
            <p className="text-[11px] font-medium text-slate-400 mt-1">Admin Panel</p>
          </div>
        </div>

        {/* Nút đóng trên mobile/tablet */}
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Danh sách 12 menu chính */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              className={navLinkClass}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
