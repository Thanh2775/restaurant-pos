import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Phone, RotateCcw } from 'lucide-react';
import {
  useUsers,
  useUserStats,
  useUpdateUserStatus,
  useDeleteUser,
} from '../../features/admin/users/hooks/useUsers';
import { useRoles } from '../../features/admin/roles/hooks/useRoles';
import UserStatsCards from '../../features/admin/users/components/UserStatsCards';
import UserTable from '../../features/admin/users/components/UserTable';
import UserDetailModal from '../../features/admin/users/components/UserDetailModal';
import UserFormModal from '../../features/admin/users/components/UserFormModal';
import ConfirmModal from '../../components/ConfirmModal';
import Pagination from '../../components/Pagination';
import Toast from '../../components/Toast';

export default function UserPage() {
  const [page, setPage] = useState(1);
  const [size] = useState(10);

  const [fullNameInput, setFullNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [filters, setFilters] = useState({
    fullName: '',
    phone: '',
    roleCode: '',
    status: '',
  });

  const [detailUser, setDetailUser] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [toast, setToast] = useState(null);

  const handleCloseToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters({
        fullName: fullNameInput,
        phone: phoneInput,
        roleCode: roleFilter,
        status: statusFilter,
      });
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [fullNameInput, phoneInput, roleFilter, statusFilter]);

  const { data, isLoading, isError, error } = useUsers({
    page,
    size,
    ...filters,
  });

  const { data: stats, isLoading: isStatsLoading } = useUserStats();
  const { data: roleData } = useRoles({ page: 1, pageSize: 100 });
  const roles = roleData?.items || [];

  const {
    mutate: updateStatusMutate,
    variables: statusVars,
    isPending: isTogglingStatus,
  } = useUpdateUserStatus();

  const { mutate: deleteMutate, isPending: isDeleting } = useDeleteUser();

  const handleResetFilters = () => {
    setFullNameInput('');
    setPhoneInput('');
    setRoleFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const hasActiveFilters = Boolean(fullNameInput || phoneInput || roleFilter || statusFilter);

  const handleToggleStatus = (user) => {
    const nextStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    updateStatusMutate(
      { id: user.id, status: nextStatus },
      {
        onSuccess: (res) => {
          setToast({
            type: 'success',
            message:
              res?.message ||
              `Đã chuyển "${user.fullName}" sang ${
                nextStatus === 'ACTIVE' ? 'Hoạt động' : 'Ngừng hoạt động'
              }.`,
          });
        },
        onError: (err) => {
          setToast({
            type: 'error',
            message: err.response?.data?.message || err.message || 'Không thể cập nhật trạng thái.',
          });
        },
      },
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    deleteMutate(deletingUser.id, {
      onSuccess: (res) => {
        setToast({
          type: 'success',
          message: res?.message || `Đã xóa người dùng "${deletingUser.fullName}".`,
        });
        setDeletingUser(null);
      },
      onError: (err) => {
        setToast({
          type: 'error',
          message: err.response?.data?.message || err.message || 'Không thể xóa người dùng này.',
        });
      },
    });
  };

  return (
    <div className="space-y-5">
      <Toast toast={toast} onClose={handleCloseToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Quản lý người dùng</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý tài khoản nhân viên, khách hàng, trạng thái hoạt động và phân công trạm bếp.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setFormOpen(true);
          }}
          className="h-9 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs self-start sm:self-auto transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm người dùng</span>
        </button>
      </div>

      {/* 4 Card thống kê */}
      <UserStatsCards stats={stats} isLoading={isStatsLoading} />

      {/* Thanh bộ lọc */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Lọc họ tên */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={fullNameInput}
              onChange={(e) => setFullNameInput(e.target.value)}
              placeholder="Tìm theo họ và tên..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition"
            />
          </div>

          {/* Lọc số điện thoại */}
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Tìm theo số điện thoại..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition"
            />
          </div>

          {/* Lọc theo Role Code */}
          <div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition"
            >
              <option value="">Tất cả vai trò</option>
              {roles.map((r) => (
                <option key={r.id} value={r.code}>
                  {r.code}
                </option>
              ))}
            </select>
          </div>

          {/* Lọc theo trạng thái */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động (ACTIVE)</option>
              <option value="INACTIVE">Ngừng hoạt động (INACTIVE)</option>
            </select>
          </div>

          {/* Nút đặt lại bộ lọc */}
          <div className="flex items-center">
            <button
              type="button"
              disabled={!hasActiveFilters}
              onClick={handleResetFilters}
              className="w-full lg:w-auto h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại bộ lọc
            </button>
          </div>
        </div>
      </div>

      {/* Báo lỗi API nếu có */}
      {isError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-600">
          {error?.response?.data?.message ||
            error?.message ||
            'Không thể tải danh sách người dùng.'}
        </div>
      )}

      {/* Bảng dữ liệu */}
      <UserTable
        users={data?.items || []}
        totalItems={data?.meta?.total ?? 0}
        isLoading={isLoading}
        togglingUserId={isTogglingStatus ? statusVars?.id : null}
        onToggleStatus={handleToggleStatus}
        onViewDetail={(u) => setDetailUser(u)}
        onEdit={(u) => {
          setEditingUser(u);
          setFormOpen(true);
        }}
        onDelete={(u) => setDeletingUser(u)}
      />

      {/* Phân trang */}
      <Pagination meta={data?.meta} onPageChange={setPage} />

      {/* Modals */}
      <UserDetailModal
        isOpen={Boolean(detailUser)}
        user={detailUser}
        onClose={() => setDetailUser(null)}
      />

      <UserFormModal
        isOpen={formOpen}
        user={editingUser}
        onClose={() => setFormOpen(false)}
        onNotify={setToast}
      />

      {deletingUser && (
        <ConfirmModal
          title="Xác nhận xóa người dùng"
          message={`Bạn có chắc chắn muốn xóa tài khoản "${deletingUser.fullName}" (${
            deletingUser.email || deletingUser.phone || 'không có email'
          })? Thao tác này sẽ thu hồi quyền truy cập hệ thống của tài khoản.`}
          confirmLabel="Xóa tài khoản"
          loading={isDeleting}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeletingUser(null)}
        />
      )}
    </div>
  );
}
