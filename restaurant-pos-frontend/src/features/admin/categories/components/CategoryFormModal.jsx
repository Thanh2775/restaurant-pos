import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên danh mục')
    .min(2, 'Tên danh mục phải có ít nhất 2 ký tự')
    .max(100, 'Tên danh mục không được vượt quá 100 ký tự'),
  displayOrder: z.coerce
    .number({ message: 'Thứ tự hiển thị phải là số' })
    .int('Thứ tự hiển thị phải là số nguyên')
    .min(0, 'Thứ tự hiển thị không được nhỏ hơn 0'),
  description: z
    .string()
    .trim()
    .max(500, 'Mô tả không được vượt quá 500 ký tự')
    .optional()
    .or(z.literal('')),
});

export default function CategoryFormModal({
  open,
  initialData,
  isSubmitting = false,
  errorMessage = '',
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(initialData);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      displayOrder: 0,
      description: '',
    },
  });

  const descriptionValue = useWatch({ control, name: 'description' }) || '';

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      reset({
        name: initialData.name ?? '',
        displayOrder: initialData.displayOrder ?? 0,
        description: initialData.description ?? '',
      });
    } else {
      reset({
        name: '',
        displayOrder: 0,
        description: '',
      });
    }
  }, [open, initialData, reset]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const handleFormSubmit = (values) => {
    onSubmit({
      name: values.name,
      displayOrder: values.displayOrder,
      description: values.description ? values.description : null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl border border-border bg-surface shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-base font-bold text-text-primary">
            {isEdit ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary disabled:opacity-60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4 p-6">
          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-error-bg px-3.5 py-2.5 text-xs font-medium text-error-text">
              {errorMessage}
            </div>
          )}

          {/* Tên danh mục */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">
              Tên danh mục <span className="text-error-text">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="Ví dụ: Đồ uống, Món chính..."
              className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                errors.name
                  ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                  : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-error-text">{errors.name.message}</p>}
          </div>

          {/* Thứ tự hiển thị */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">
              Thứ tự hiển thị trên POS
            </label>
            <input
              type="number"
              min={0}
              step={1}
              {...register('displayOrder')}
              className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                errors.displayOrder
                  ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                  : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.displayOrder ? (
              <p className="mt-1 text-xs text-error-text">{errors.displayOrder.message}</p>
            ) : (
              <p className="mt-1 text-[11px] text-text-muted">
                Số nhỏ hơn sẽ ưu tiên hiển thị trước trên màn hình gọi món.
              </p>
            )}
          </div>

          {/* Mô tả */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold text-text-primary">Mô tả</label>
              <span className="text-[11px] text-text-muted">{descriptionValue.length}/500</span>
            </div>
            <textarea
              rows={3}
              {...register('description')}
              placeholder="Mô tả ngắn gọn về nhóm món này (không bắt buộc)..."
              className={`w-full resize-none rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                errors.description
                  ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                  : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-error-text">{errors.description.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition-all hover:bg-surface-muted disabled:opacity-60 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-orange-600 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo danh mục'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
