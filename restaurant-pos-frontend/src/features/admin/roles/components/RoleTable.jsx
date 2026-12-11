import { Pencil, Shield } from 'lucide-react';

const ROLE_BADGE_STYLES = {
  ADMIN: 'bg-orange-50 text-orange-700 border-orange-200',
  MANAGER: 'bg-blue-50 text-blue-700 border-blue-200',
  CASHIER: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  KITCHEN: 'bg-amber-50 text-amber-700 border-amber-200',
  WAITER: 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function RoleTable({ roles = [], isLoading, onEdit }) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="divide-y divide-slate-100">
          {[...Array(5)].map((_, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-20 h-6 rounded-lg bg-slate-100" />
                <div className="space-y-2">
                  <div className="h-3.5 w-32 bg-slate-100 rounded" />
                  <div className="h-3 w-48 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-8 w-16 bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!roles.length) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
        <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <Shield className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-800">Chưa có vai trò nào</p>
        <p className="text-xs text-slate-500 mt-1">
          Không tìm thấy dữ liệu phù hợp hoặc chưa tạo vai trò trong hệ thống.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4 w-16">ID</th>
              <th className="py-3 px-4 w-44">Mã vai trò</th>
              <th className="py-3 px-4 w-52">Tên vai trò</th>
              <th className="py-3 px-4">Mô tả</th>
              <th className="py-3 px-4 text-right w-28">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {roles.map((role) => {
              const badgeClass =
                ROLE_BADGE_STYLES[role.code?.toUpperCase()] ||
                'bg-slate-100 text-slate-700 border-slate-200';

              return (
                <tr key={role.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-400">#{role.id}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${badgeClass}`}
                    >
                      <Shield className="w-3 h-3" />
                      {role.code}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-slate-800">{role.name}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 max-w-md">
                    {role.description || (
                      <span className="text-slate-400 italic">Không có mô tả</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onEdit(role)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-orange-50 hover:text-orange-600 border border-slate-200 hover:border-orange-200 transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Sửa
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
