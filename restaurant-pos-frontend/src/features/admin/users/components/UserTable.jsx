import { Eye, Pencil, Trash2, Users } from 'lucide-react';

const STATION_LABELS = {
  HOT_KITCHEN: 'Bếp nóng',
  COLD_KITCHEN: 'Bếp lạnh',
  DRINK_BAR: 'Quầy pha chế',
};

function isCustomerAccount(roles = []) {
  if (!Array.isArray(roles) || roles.length === 0) return false;
  return roles.every((r) => {
    const code = typeof r === 'string' ? r : r?.code;
    return code?.toUpperCase() === 'CUSTOMER';
  });
}

export default function UserTable({
  users = [],
  totalItems = 0,
  isLoading,
  togglingUserId,
  onToggleStatus,
  onViewDetail,
  onEdit,
  onDelete,
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Thanh thông tin tổng số kết quả lọc */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 bg-white">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">Kết quả danh sách</span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-50 text-orange-600 border border-orange-200/80">
            {isLoading ? '...' : `${totalItems} người`}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="divide-y divide-slate-100">
          {[...Array(5)].map((_, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-slate-100" />
                <div className="space-y-2">
                  <div className="h-3.5 w-36 bg-slate-100 rounded" />
                  <div className="h-3 w-48 bg-slate-100 rounded" />
                </div>
              </div>
              <div className="h-8 w-28 bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      ) : !users.length ? (
        <div className="p-10 text-center">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Users className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-800">Không tìm thấy người dùng nào</p>
          <p className="text-xs text-slate-500 mt-1">
            Thử thay đổi từ khóa họ tên, số điện thoại hoặc bộ lọc trạng thái.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 w-16">ID</th>
                <th className="py-3 px-4">Người dùng</th>
                <th className="py-3 px-4">Số điện thoại</th>
                <th className="py-3 px-4">Trạm bếp</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right w-40">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {users.map((user) => {
                const isActive = user.status === 'ACTIVE' || user.status === 0;
                const isCustomer = isCustomerAccount(user.roles);
                const initials = (user.fullName || user.email || 'U')
                  .split(' ')
                  .map((w) => w[0])
                  .slice(-2)
                  .join('')
                  .toUpperCase();

                return (
                  <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-400">#{user.id}</td>

                    {/* Cột Người dùng */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {user.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {user.email || (
                              <span className="italic text-slate-400">Không có email</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      {user.phone || <span className="text-slate-400 italic">Chưa cập nhật</span>}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {user.kitchenStation ? (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {STATION_LABELS[user.kitchenStation] || user.kitchenStation}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    {/* Cột Trạng thái: Customer chỉ hiển thị tĩnh, không bấm đổi được */}
                    <td className="py-3.5 px-4">
                      {isCustomer ? (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {isActive ? 'Hoạt động' : 'Ngừng hoạt động'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={togglingUserId === user.id}
                          onClick={() => onToggleStatus?.(user)}
                          title={
                            isActive ? 'Bấm để chuyển sang Ngừng hoạt động' : 'Bấm để Kích hoạt lại'
                          }
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer disabled:opacity-50 ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100/70'
                              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200/70'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {isActive ? 'Hoạt động' : 'Ngừng hoạt động'}
                        </button>
                      )}
                    </td>

                    {/* Cột Thao tác: Customer chỉ có Xem chi tiết + Xóa */}
                    {/* Cột Thao tác: hiện đủ Xem chi tiết, Chỉnh sửa, Xóa cho mọi role */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewDetail(user)}
                          title="Xem chi tiết"
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-600 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onEdit(user)}
                          title="Chỉnh sửa"
                          className="p-1.5 rounded-lg text-slate-600 hover:text-orange-600 hover:bg-orange-50 border border-slate-200/80 hover:border-orange-200 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(user)}
                          title="Xóa người dùng"
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200/80 hover:border-red-200 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
