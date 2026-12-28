import { useEffect, useState } from 'react';
import { Search, Plus, Eye, Pencil, Trash2, AlertCircle, X } from 'lucide-react';
import ConfirmModal from '../../../../components/ConfirmModal';
import Pagination from '../../../../components/Pagination';
import {
  useCategories,
  useCategoryCounts,
  useCreateCategory,
  useUpdateCategory,
  useUpdateCategoryStatus,
  useDeleteCategory,
} from '../hooks/useCategories';
import CategoryFormModal from './CategoryFormModal';
import CategoryDetailModal from './CategoryDetailModal';

const PAGE_SIZE = 10;

export default function CategoryTab({ onNotify }) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedName, setDebouncedName] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [viewingCategoryId, setViewingCategoryId] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [modalError, setModalError] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedName(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const isActiveParam =
    statusFilter === 'active' ? true : statusFilter === 'inactive' ? false : undefined;

  const { data: pagedData, isLoading } = useCategories({
    page,
    pageSize: PAGE_SIZE,
    name: debouncedName,
    isActive: isActiveParam,
  });

  const { data: counts = { all: 0, active: 0, inactive: 0 } } = useCategoryCounts(debouncedName);

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const toggleStatusMutation = useUpdateCategoryStatus();
  const deleteMutation = useDeleteCategory();

  const categories = pagedData?.items ?? [];

  const extractApiError = (err, fallback) =>
    err?.response?.data?.message || err?.response?.data?.detail || fallback;

  const handleOpenCreate = () => {
    setModalError('');
    setActionError('');
    setEditingCategory(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (category) => {
    setModalError('');
    setActionError('');
    setEditingCategory(category);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setModalError('');
    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({ id: editingCategory.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setFormOpen(false);
      onNotify?.({
        type: 'success',
        message: editingCategory ? 'Cập nhật danh mục thành công.' : 'Tạo danh mục thành công.',
      });
    } catch (err) {
      setModalError(extractApiError(err, 'Không thể lưu danh mục. Vui lòng thử lại.'));
    }
  };

  const handleToggleStatus = async (category) => {
    setActionError('');
    try {
      await toggleStatusMutation.mutateAsync({
        id: category.id,
        isActive: !category.isActive,
      });
      onNotify?.({ type: 'success', message: 'Cập nhật trạng thái danh mục thành công.' });
    } catch (err) {
      setActionError(extractApiError(err, 'Không thể cập nhật trạng thái danh mục.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setActionError('');
    try {
      await deleteMutation.mutateAsync(deletingCategory.id);
      setDeletingCategory(null);
      onNotify?.({ type: 'success', message: 'Xóa danh mục thành công.' });
      if (categories.length === 1 && page > 1) {
        setPage((p) => p - 1);
      }
    } catch (err) {
      setDeletingCategory(null);
      setActionError(
        extractApiError(
          err,
          'Danh mục đang chứa món ăn, không thể xóa. Vui lòng tắt trạng thái hoạt động thay thế.',
        ),
      );
    }
  };

  const filterOptions = [
    { key: 'all', label: 'Tất cả', count: counts.all },
    { key: 'active', label: 'Hoạt động', count: counts.active },
    { key: 'inactive', label: 'Tạm ẩn', count: counts.inactive },
  ];

  return (
    <div className="space-y-4">
      {/* Thông báo lỗi khi xóa hoặc đổi trạng thái thất bại */}
      {actionError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-error-bg px-4 py-3 text-xs font-medium text-error-text">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Đóng thông báo"
            className="rounded-lg p-1 hover:bg-red-200/40 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Thanh tìm kiếm, bộ lọc kèm số lượng & nút tạo mới */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên danh mục..."
              className="w-full rounded-xl border border-border bg-surface-muted/60 py-2 pl-9 pr-3.5 text-sm text-text-primary outline-none transition focus:border-orange-500 focus:bg-surface focus:ring-2 focus:ring-orange-500/15"
            />
          </div>

          {/* Filter pills hiển thị số lượng hiện có */}
          <div className="inline-flex rounded-xl border border-border bg-surface-muted p-1">
            {filterOptions.map((item) => {
              const active = statusFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(item.key);
                    setPage(1);
                  }}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      active
                        ? 'bg-orange-100 text-orange-600'
                        : 'bg-slate-200/70 text-text-secondary'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nút tạo mới */}
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-orange-600 active:scale-[0.98] cursor-pointer"
        >
          <Plus size={16} />
          <span>Thêm danh mục</span>
        </button>
      </div>

      {/* Bảng danh sách gọn ít cột */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-surface-muted/70 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                <th className="px-5 py-3.5">Danh mục</th>
                <th className="px-5 py-3.5">Thứ tự</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-text-muted">
                    Đang tải danh sách danh mục...
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-sm text-text-muted">
                    Không tìm thấy danh mục nào phù hợp.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat.id} className="transition-colors hover:bg-surface-muted/50">
                    {/* Tên danh mục */}
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => setViewingCategoryId(cat.id)}
                        className="text-left font-semibold text-text-primary transition-colors hover:text-orange-600 cursor-pointer"
                      >
                        {cat.name}
                      </button>
                    </td>

                    {/* Thứ tự hiển thị */}
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-semibold text-text-secondary">
                        #{cat.displayOrder}
                      </span>
                    </td>

                    {/* Toggle trạng thái IsActive */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={cat.isActive}
                          disabled={toggleStatusMutation.isPending}
                          onClick={() => handleToggleStatus(cat)}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-60 ${
                            cat.isActive ? 'bg-orange-500' : 'bg-slate-200'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                              cat.isActive ? 'translate-x-4.5' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <span
                          className={`text-xs font-semibold ${
                            cat.isActive ? 'text-blue-600' : 'text-text-muted'
                          }`}
                        >
                          {cat.isActive ? 'Hoạt động' : 'Tạm ẩn'}
                        </span>
                      </div>
                    </td>

                    {/* Thao tác: Xem chi tiết, Sửa, Xóa */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="Xem chi tiết"
                          onClick={() => setViewingCategoryId(cat.id)}
                          className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          title="Chỉnh sửa"
                          onClick={() => handleOpenEdit(cat)}
                          className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-orange-600 cursor-pointer"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          title="Xóa danh mục"
                          onClick={() => setDeletingCategory(cat)}
                          className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-error-bg hover:text-error-text cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Phân trang dùng chung */}
      <Pagination meta={pagedData?.meta} onPageChange={setPage} />

      {/* Modals */}
      <CategoryFormModal
        open={formOpen}
        initialData={editingCategory}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={modalError}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <CategoryDetailModal
        categoryId={viewingCategoryId}
        onClose={() => setViewingCategoryId(null)}
        onEdit={handleOpenEdit}
      />

      {deletingCategory && (
        <ConfirmModal
          title="Xóa danh mục"
          message={`Bạn có chắc chắn muốn xóa danh mục "${deletingCategory.name}" không? Hành động này không thể hoàn tác.`}
          confirmLabel="Xóa danh mục"
          loading={deleteMutation.isPending}
          onClose={() => setDeletingCategory(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
