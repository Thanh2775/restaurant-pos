import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useRoles } from '../../features/admin/roles/hooks/useRoles';
import RoleTable from '../../features/admin/roles/components/RoleTable';
import RoleFormModal from '../../features/admin/roles/components/RoleFormModal';
import Pagination from '../../components/Pagination';
import Toast from '../../components/Toast';

export default function RolePage() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [codeFilter, setCodeFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [toast, setToast] = useState(null);

  const handleCloseToast = useCallback(() => setToast(null), []);

  // Debounce từ khóa tìm kiếm theo Code 400ms và đưa về trang 1
  useEffect(() => {
    const timer = setTimeout(() => {
      setCodeFilter(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError, error } = useRoles({
    page,
    pageSize,
    code: codeFilter,
  });

  const handleOpenCreate = () => {
    setEditingRole(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (role) => {
    setEditingRole(role);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <Toast toast={toast} onClose={handleCloseToast} />

      {/* Header + Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Danh sách vai trò</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý mã và tên các nhóm vai trò (Role) trong hệ thống.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Ô tìm kiếm theo Code */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value.toUpperCase())}
              placeholder="Tìm theo mã role (VD: ADMIN)..."
              className="w-full h-9 pl-9 pr-8 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 uppercase placeholder:normal-case placeholder:text-slate-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Nút thêm mới */}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="h-9 px-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs shrink-0 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm vai trò</span>
          </button>
        </div>
      </div>

      {/* Báo lỗi nếu gọi API thất bại */}
      {isError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-600">
          {error?.response?.data?.message || error?.message || 'Không thể tải danh sách vai trò.'}
        </div>
      )}

      {/* Bảng dữ liệu */}
      <RoleTable roles={data?.items || []} isLoading={isLoading} onEdit={handleOpenEdit} />

      {/* Phân trang */}
      <Pagination meta={data?.meta} onPageChange={setPage} />

      {/* Modal Thêm / Sửa (đã dùng Zod bên trong) */}
      <RoleFormModal
        isOpen={modalOpen}
        role={editingRole}
        onClose={() => setModalOpen(false)}
        onNotify={setToast}
      />
    </div>
  );
}
