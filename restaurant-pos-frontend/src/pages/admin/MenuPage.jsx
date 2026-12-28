import { useState, useCallback } from 'react';
import { Layers, Utensils, SlidersHorizontal } from 'lucide-react';
import Toast from '../../components/Toast';
import CategoryTab from '../../features/admin/categories/components/CategoryTab';
import { useCategoryCounts } from '../../features/admin/categories/hooks/useCategories';
import MenuItemTab from '../../features/admin/items/components/MenuItemTab';
import { useMenuItemTotalCount } from '../../features/admin/items/hooks/useMenuItems';
import { useModifierGroupTotalCount } from '../../features/admin/modifiers/hooks/useModifiers';
import ModifierTab from '../../features/admin/modifiers/components/ModifierTab';

export default function MenuPage() {
  const [activeTab, setActiveTab] = useState('categories');
  const [toast, setToast] = useState(null);

  const handleCloseToast = useCallback(() => setToast(null), []);
  const { data: categoryCounts } = useCategoryCounts();
  const { data: totalDishes } = useMenuItemTotalCount();
  const { data: totalModifierGroups } = useModifierGroupTotalCount();

  const tabs = [
    {
      key: 'categories',
      label: 'Danh mục',
      icon: Layers,
      count: categoryCounts?.all ?? 0,
    },
    {
      key: 'dishes',
      label: 'Món ăn',
      icon: Utensils,
      count: totalDishes ?? 0,
    },
    {
      key: 'modifiers',
      label: 'Topping / Tùy chọn',
      icon: SlidersHorizontal,
      count: totalModifierGroups ?? 0,
    },
  ];

  return (
    <div className="space-y-5">
      <Toast toast={toast} onClose={handleCloseToast} />

      {/* Header chuẩn theo RolePage */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">Quản lý thực đơn</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tổ chức danh mục, quản lý món ăn, giá bán và nhóm topping cho POS.
        </p>
      </div>

      {/* 3 Tabs điều hướng */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 border-b-2 pb-2.5 text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Nội dung từng Tab */}
      {activeTab === 'categories' && <CategoryTab onNotify={setToast} />}

      {activeTab === 'dishes' && <MenuItemTab onNotify={setToast} />}

      {activeTab === 'modifiers' && <ModifierTab onNotify={setToast} />}
    </div>
  );
}
