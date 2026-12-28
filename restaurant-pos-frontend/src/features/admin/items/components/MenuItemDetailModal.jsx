import { useEffect } from 'react';
import {
  X,
  Utensils,
  Layers,
  Flame,
  Hash,
  FileText,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useMenuItemDetail } from '../hooks/useMenuItems';

const STATION_LABELS = {
  HOT_KITCHEN: 'Bếp nóng',
  COLD_KITCHEN: 'Bếp lạnh',
  BAR: 'Quầy Bar',
};

const formatVnd = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount ?? 0);

const formatAdditionalPrice = (amount) => {
  const value = Number(amount ?? 0);
  if (value <= 0) return 'Miễn phí';
  return `+${new Intl.NumberFormat('vi-VN').format(value)}đ`;
};

export default function MenuItemDetailModal({ itemId, onClose, onEdit }) {
  const { data: item, isLoading } = useMenuItemDetail(itemId);

  useEffect(() => {
    if (!itemId) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [itemId, onClose]);

  if (!itemId) return null;

  const modifierGroups = item?.modifierGroups ?? [];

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
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-border bg-surface shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4 shrink-0">
          <h3 className="text-base font-bold text-text-primary">Chi tiết món ăn</h3>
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
        <div className="p-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="py-8 text-center text-sm text-text-muted">
              Đang tải thông tin món ăn...
            </div>
          ) : item ? (
            <div className="space-y-4">
              {/* Ảnh & Tên món */}
              <div className="flex items-start gap-4 rounded-xl bg-surface-muted p-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Utensils size={26} className="text-orange-500" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-bold text-text-primary leading-snug">
                    {item.name}
                  </h4>

                  <p className="mt-1 text-base font-bold text-orange-600">
                    {formatVnd(item.basePrice)}
                  </p>

                  <div className="mt-2">
                    {item.isAvailable ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={13} />
                        Đang bán
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-text-secondary">
                        <XCircle size={13} />
                        Tạm ngưng
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Thông số chính */}
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-xl border border-border p-3">
                  <span className="flex items-center gap-1 text-text-muted">
                    <Layers size={13} />
                    Danh mục
                  </span>
                  <p className="mt-1 truncate font-bold text-text-primary">
                    {item.categoryName || '—'}
                  </p>
                </div>

                <div className="rounded-xl border border-border p-3">
                  <span className="flex items-center gap-1 text-text-muted">
                    <Flame size={13} />
                    Trạm bếp
                  </span>
                  <p className="mt-1 font-bold text-text-primary">
                    {STATION_LABELS[item.kitchenStation] || item.kitchenStation}
                  </p>
                </div>

                <div className="rounded-xl border border-border p-3">
                  <span className="flex items-center gap-1 text-text-muted">
                    <Hash size={13} />
                    Thứ tự
                  </span>
                  <p className="mt-1 font-bold text-text-primary">#{item.displayOrder}</p>
                </div>
              </div>

              {/* Mô tả */}
              <div className="rounded-xl border border-border p-3.5 text-xs">
                <span className="flex items-center gap-1.5 text-text-muted">
                  <FileText size={14} />
                  Mô tả món ăn
                </span>
                <p className="mt-1.5 leading-relaxed text-text-secondary">
                  {item.description || 'Chưa có mô tả cho món ăn này.'}
                </p>
              </div>

              {/* Nhóm tùy chọn / Topping */}
              <div className="rounded-xl border border-border p-3.5 text-xs">
                <span className="flex items-center gap-1.5 text-text-muted">
                  <SlidersHorizontal size={14} />
                  Tùy chọn / Topping ({modifierGroups.length})
                </span>

                {modifierGroups.length === 0 ? (
                  <p className="mt-2 text-text-muted">
                    Món ăn này chưa cấu hình nhóm tùy chọn nào.
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-2.5">
                    {modifierGroups.map((group) => {
                      const options = group.options ?? [];

                      return (
                        <div
                          key={group.id}
                          className="rounded-xl border border-border bg-surface-muted/40 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-text-primary">{group.name}</p>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  group.isRequired
                                    ? 'bg-orange-100 text-orange-700'
                                    : 'bg-blue-50 text-blue-700'
                                }`}
                              >
                                {group.isRequired ? 'Bắt buộc' : 'Không bắt buộc'}
                              </span>
                              <span className="text-[10px] font-medium text-text-muted">
                                Chọn {group.minSelect}–{group.maxSelect}
                              </span>
                            </div>
                          </div>

                          {options.length === 0 ? (
                            <p className="mt-2 text-[11px] text-text-muted italic">
                              Chưa có tùy chọn nào trong nhóm này.
                            </p>
                          ) : (
                            <ul className="mt-2 divide-y divide-border/60 border-t border-border/60">
                              {options.map((opt) => (
                                <li
                                  key={opt.id}
                                  className="flex items-center justify-between gap-2 py-1.5 text-[11px]"
                                >
                                  <span
                                    className={
                                      opt.isAvailable
                                        ? 'font-medium text-text-primary'
                                        : 'text-text-muted line-through'
                                    }
                                  >
                                    {opt.name}
                                    {!opt.isAvailable && (
                                      <span className="ml-1.5 no-underline rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-text-secondary">
                                        Tạm ngưng
                                      </span>
                                    )}
                                  </span>
                                  <span
                                    className={
                                      opt.isAvailable
                                        ? 'font-semibold text-orange-600'
                                        : 'text-text-muted'
                                    }
                                  >
                                    {formatAdditionalPrice(opt.additionalPrice)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition-all hover:bg-surface-muted cursor-pointer"
          >
            Đóng
          </button>
          {item && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(item);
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
