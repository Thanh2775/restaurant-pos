import { useEffect } from 'react';
import { X, Layers, Hash, FileText, CheckCircle2, XCircle } from 'lucide-react';
import { useCategoryDetail } from '../hooks/useCategories';

export default function CategoryDetailModal({ categoryId, onClose, onEdit }) {
  const { data: category, isLoading } = useCategoryDetail(categoryId);

  useEffect(() => {
    if (!categoryId) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [categoryId, onClose]);

  if (!categoryId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-border bg-surface shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-base font-bold text-text-primary">Chi tiết danh mục</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {isLoading ? (
            <div className="py-8 text-center text-sm text-text-muted">
              Đang tải thông tin danh mục...
            </div>
          ) : category ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between rounded-xl bg-surface-muted p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <Layers size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-text-primary">{category.name}</p>
                    <p className="text-xs text-text-muted">ID: #{category.id}</p>
                  </div>
                </div>

                {category.isActive ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={14} />
                    Hoạt động
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-1 text-xs font-semibold text-text-secondary">
                    <XCircle size={14} />
                    Tạm ẩn
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-border p-3.5">
                  <span className="flex items-center gap-1.5 text-text-muted">
                    <Hash size={14} />
                    Thứ tự hiển thị
                  </span>
                  <p className="mt-1.5 text-sm font-bold text-text-primary">
                    #{category.displayOrder}
                  </p>
                </div>

                <div className="rounded-xl border border-border p-3.5">
                  <span className="text-text-muted">Hiển thị POS / QR</span>
                  <p className="mt-1.5 text-sm font-bold text-text-primary">
                    {category.isActive ? 'Đang mở bán' : 'Đang ẩn'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border p-3.5 text-xs">
                <span className="flex items-center gap-1.5 text-text-muted">
                  <FileText size={14} />
                  Mô tả danh mục
                </span>
                <p className="mt-1.5 leading-relaxed text-text-secondary">
                  {category.description || 'Chưa có mô tả cho danh mục này.'}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition-all hover:bg-surface-muted cursor-pointer"
          >
            Đóng
          </button>
          {category && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(category);
              }}
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-orange-600 cursor-pointer"
            >
              Chỉnh sửa
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
