import { useEffect, useState } from 'react';
import { Search, Plus, Eye, Pencil, Trash2, X, Utensils, RotateCcw } from 'lucide-react';
import ConfirmModal from '../../../../components/ConfirmModal';
import Pagination from '../../../../components/Pagination';
import { useCategories } from '../../categories/hooks/useCategories';
import {
  useMenuItems,
  useCreateMenuItem,
  useUpdateMenuItem,
  useUpdateMenuItemStatus,
  useDeleteMenuItem,
} from '../hooks/useMenuItems';
import MenuItemFormModal from './MenuItemFormModal';
import MenuItemDetailModal from './MenuItemDetailModal';

const PAGE_SIZE = 6;

const STATION_META = {
  HOT_KITCHEN: {
    label: 'HOT_KITCHEN',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/70',
  },
  COLD_KITCHEN: {
    label: 'COLD_KITCHEN',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/70',
  },
  BAR: {
    label: 'BAR',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/70',
  },
};

const formatVnd = (amount) => new Intl.NumberFormat('vi-VN').format(amount ?? 0) + 'đ';

export default function MenuItemTab({ onNotify }) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedName, setDebouncedName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [kitchenStation, setKitchenStation] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'available' | 'unavailable'

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItemId, setViewingItemId] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedName(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const isAvailableParam =
    statusFilter === 'available' ? true : statusFilter === 'unavailable' ? false : undefined;

  const {
    data: pagedData,
    isLoading,
    isError,
    error,
  } = useMenuItems({
    page,
    pageSize: PAGE_SIZE,
    name: debouncedName,
    categoryId: categoryId ? Number(categoryId) : undefined,
    kitchenStation: kitchenStation || undefined,
    isAvailable: isAvailableParam,
  });

  // Lấy danh sách danh mục cho dropdown lọc & form thêm/sửa
  const { data: categoryPaged } = useCategories({ page: 1, pageSize: 100 });
  const categories = categoryPaged?.items ?? [];

  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  const toggleStatusMutation = useUpdateMenuItemStatus();
  const deleteMutation = useDeleteMenuItem();

  const items = pagedData?.items ?? [];

  const hasActiveFilters =
    Boolean(debouncedName) ||
    Boolean(categoryId) ||
    Boolean(kitchenStation) ||
    statusFilter !== 'all';

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedName('');
    setCategoryId('');
    setKitchenStation('');
    setStatusFilter('all');
    setPage(1);
  };

  const extractApiError = (err, fallback) =>
    err?.response?.data?.message || err?.response?.data?.detail || fallback;

  const handleOpenCreate = () => {
    setModalError('');
    setEditingItem(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setModalError('');
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setModalError('');
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, payload });
        onNotify?.({ type: 'success', message: 'Cập nhật món ăn thành công.' });
      } else {
        await createMutation.mutateAsync(payload);
        onNotify?.({ type: 'success', message: 'Thêm món ăn mới thành công.' });
      }
      setFormOpen(false);
    } catch (err) {
      setModalError(extractApiError(err, 'Không thể lưu món ăn. Vui lòng thử lại.'));
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = !item.isAvailable;
    try {
      await toggleStatusMutation.mutateAsync({
        id: item.id,
        isAvailable: nextStatus,
      });
      onNotify?.({
        type: 'success',
        message: nextStatus
          ? `Đã mở bán lại món "${item.name}".`
          : `Đã tạm ngưng món "${item.name}".`,
      });
    } catch (err) {
      onNotify?.({
        type: 'error',
        message: extractApiError(err, 'Không thể cập nhật trạng thái món ăn.'),
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem.id);
      onNotify?.({ type: 'success', message: `Đã xóa món "${deletingItem.name}".` });
      setDeletingItem(null);
      if (items.length === 1 && page > 1) {
        setPage((p) => p - 1);
      }
    } catch (err) {
      setDeletingItem(null);
      onNotify?.({
        type: 'error',
        message: extractApiError(
          err,
          'Món ăn đã phát sinh đơn hàng hoặc công thức, không thể xóa.',
        ),
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar lọc & thêm mới */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {/* Tìm theo tên món */}
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên món ăn..."
              className="h-9 w-full rounded-xl border border-border bg-surface-muted/50 pl-9 pr-8 text-xs text-text-primary placeholder:text-text-muted outline-none transition focus:border-orange-500 focus:bg-surface focus:ring-2 focus:ring-orange-500/15"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Lọc theo Danh mục */}
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-text-primary outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 cursor-pointer"
          >
            <option value="">Danh mục: Tất cả</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Lọc theo Trạm bếp */}
          <select
            value={kitchenStation}
            onChange={(e) => {
              setKitchenStation(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-text-primary outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 cursor-pointer"
          >
            <option value="">Trạm bếp: Tất cả</option>
            <option value="HOT_KITCHEN">Bếp nóng (HOT_KITCHEN)</option>
            <option value="COLD_KITCHEN">Bếp lạnh (COLD_KITCHEN)</option>
            <option value="BAR">Quầy Bar (BAR)</option>
          </select>

          {/* Lọc theo Trạng thái bán */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-text-primary outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 cursor-pointer"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="available">Đang bán</option>
            <option value="unavailable">Tạm ngưng</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              title="Đặt lại bộ lọc"
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-border px-2.5 text-xs font-medium text-text-secondary hover:bg-surface-muted hover:text-text-primary cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>

        {/* Nút thêm món mới */}
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-orange-600 active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm món ăn</span>
        </button>
      </div>

      {/* Báo lỗi API */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-error-bg p-4 text-xs font-medium text-error-text">
          {error?.response?.data?.message || error?.message || 'Không thể tải danh sách món ăn.'}
        </div>
      )}

      {/* Lưới Card mặc định (6 card / trang) */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-border bg-surface p-4"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface py-14 text-center text-xs text-text-muted">
          Không tìm thấy món ăn nào phù hợp.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const station = STATION_META[item.kitchenStation] || {
              label: item.kitchenStation,
              badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
            };

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 transition-all hover:border-orange-200 hover:shadow-sm"
              >
                {/* Phần trên: Ảnh + Tên món + Danh mục + Trạm bếp */}
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => setViewingItemId(item.id)}
                    className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-muted cursor-pointer"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                      />
                    ) : (
                      <Utensils className="h-6 w-6 text-text-muted" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide ${station.badgeClass}`}
                      >
                        {station.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setViewingItemId(item.id)}
                      className="mt-1.5 block truncate text-left text-sm font-bold text-text-primary transition-colors hover:text-orange-600 cursor-pointer"
                      title={item.name}
                    >
                      {item.name}
                    </button>

                    <p className="mt-0.5 truncate text-xs text-text-muted">{item.categoryName}</p>
                  </div>
                </div>

                {/* Phần dưới: Giá bán + Toggle trạng thái + Xem / Sửa / Xóa */}
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-sm font-bold text-text-primary">
                    {formatVnd(item.basePrice)}
                  </span>

                  <div className="flex items-center gap-2">
                    {/* Bật / tắt trạng thái bán */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.isAvailable}
                      disabled={toggleStatusMutation.isPending}
                      onClick={() => handleToggleStatus(item)}
                      title={
                        item.isAvailable
                          ? 'Đang bán (bấm để tạm ngưng)'
                          : 'Tạm ngưng (bấm để mở bán)'
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-60 ${
                        item.isAvailable ? 'bg-orange-500' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          item.isAvailable ? 'translate-x-4.5' : 'translate-x-1'
                        }`}
                      />
                    </button>

                    {/* Xem chi tiết */}
                    <button
                      type="button"
                      title="Xem chi tiết"
                      onClick={() => setViewingItemId(item.id)}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    {/* Sửa */}
                    <button
                      type="button"
                      title="Chỉnh sửa"
                      onClick={() => handleOpenEdit(item)}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-orange-600 cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {/* Xóa */}
                    <button
                      type="button"
                      title="Xóa món ăn"
                      onClick={() => setDeletingItem(item)}
                      className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-error-bg hover:text-error-text cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Phân trang dùng chung (6 card / trang) */}
      <Pagination meta={pagedData?.meta} onPageChange={setPage} />

      {/* Modals */}
      <MenuItemFormModal
        open={formOpen}
        initialData={editingItem}
        categories={categories}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={modalError}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <MenuItemDetailModal
        itemId={viewingItemId}
        onClose={() => setViewingItemId(null)}
        onEdit={handleOpenEdit}
      />

      {deletingItem && (
        <ConfirmModal
          title="Xóa món ăn"
          message={`Bạn có chắc chắn muốn xóa món "${deletingItem.name}" không? Hành động này không thể hoàn tác.`}
          confirmLabel="Xóa món ăn"
          loading={deleteMutation.isPending}
          onClose={() => setDeletingItem(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}
