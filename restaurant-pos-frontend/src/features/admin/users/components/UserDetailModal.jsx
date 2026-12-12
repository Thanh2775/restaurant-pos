import { X, Mail, Phone, Shield, ChefHat, Calendar, Clock } from 'lucide-react';
import { useUserDetail } from '../hooks/useUsers';

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function UserDetailModal({ isOpen, user, onClose }) {
  const { data: detail, isFetching } = useUserDetail(user?.id, isOpen);

  if (!isOpen || !user) return null;

  // Ưu tiên dữ liệu mới nhất từ GET /api/users/{id}, fallback sang row hiện tại
  const current = detail || user;
  const roles = current.roles?.length ? current.roles : user.roles || [];
  const isActive = current.status === 'ACTIVE';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Chi tiết người dùng</h3>
            <p className="text-xs text-slate-500 mt-0.5">Mã tài khoản: #{current.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Thông tin cơ bản */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div>
              <h4 className="text-sm font-bold text-slate-900">{current.fullName}</h4>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {current.email || 'Không có email'}
              </p>
            </div>

            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-200/70 text-slate-600'
              }`}
            >
              {isActive ? 'Hoạt động' : 'Ngừng hoạt động'}
            </span>
          </div>

          {/* Grid thông tin chi tiết */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="p-3 rounded-xl border border-slate-200/80">
              <p className="text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                Số điện thoại
              </p>
              <p className="font-semibold text-slate-800 mt-1">
                {current.phone || 'Chưa cập nhật'}
              </p>
            </div>

            <div className="p-3 rounded-xl border border-slate-200/80">
              <p className="text-slate-400 flex items-center gap-1.5">
                <ChefHat className="w-3.5 h-3.5" />
                Trạm bếp phụ trách
              </p>
              <p className="font-semibold text-slate-800 mt-1">
                {current.kitchenStation || 'Không áp dụng'}
              </p>
            </div>

            <div className="p-3 rounded-xl border border-slate-200/80">
              <p className="text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Ngày tạo
              </p>
              <p className="font-semibold text-slate-800 mt-1">
                {formatDateTime(current.createdAt)}
              </p>
            </div>

            <div className="p-3 rounded-xl border border-slate-200/80">
              <p className="text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Cập nhật lần cuối
              </p>
              <p className="font-semibold text-slate-800 mt-1">
                {formatDateTime(current.updatedAt)}
              </p>
            </div>
          </div>

          {/* Danh sách Assigned Roles */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-orange-500" />
                Vai trò được gán (Assigned Roles)
              </p>
              {isFetching && <span className="text-[11px] text-slate-400">Đang đồng bộ...</span>}
            </div>

            {roles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {roles.map((roleCode) => (
                  <span
                    key={roleCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 text-xs font-semibold"
                  >
                    <Shield className="w-3 h-3" />
                    {roleCode}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Người dùng này chưa được gán vai trò nào.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
