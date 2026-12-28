import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';

const optionalNullableNumber = (message) =>
  z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
    z.number({ message }).nullable(),
  );

const modifierOptionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tên tùy chọn')
      .max(120, 'Tên tùy chọn không được vượt quá 120 ký tự'),
    additionalPrice: z.coerce
      .number({ message: 'Giá cộng thêm phải là số' })
      .min(0, 'Giá cộng thêm không được âm')
      .max(999999999, 'Giá không hợp lệ'),
    ingredientId: optionalNullableNumber('Mã nguyên liệu phải là số').refine(
      (val) => val === null || (Number.isInteger(val) && val >= 1),
      'Mã nguyên liệu phải là số nguyên dương',
    ),
    ingredientQuantityDelta: optionalNullableNumber('Định lượng thay đổi phải là số').refine(
      (val) => val === null || val !== 0,
      'Định lượng thay đổi phải khác 0',
    ),
  })
  .superRefine((data, ctx) => {
    const hasIngredient = data.ingredientId !== null;
    const hasDelta = data.ingredientQuantityDelta !== null;

    if (hasIngredient && !hasDelta) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ingredientQuantityDelta'],
        message: 'Vui lòng nhập định lượng thay đổi khi đã gắn nguyên liệu',
      });
    }

    if (!hasIngredient && hasDelta) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ingredientId'],
        message: 'Vui lòng nhập mã nguyên liệu khi đã nhập định lượng thay đổi',
      });
    }
  });

export default function ModifierOptionFormModal({
  open,
  groupName = '',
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
    formState: { errors },
  } = useForm({
    resolver: zodResolver(modifierOptionSchema),
    defaultValues: {
      name: '',
      additionalPrice: 0,
      ingredientId: '',
      ingredientQuantityDelta: '',
    },
  });

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      reset({
        name: initialData.name ?? '',
        additionalPrice: initialData.additionalPrice ?? 0,
        ingredientId: initialData.ingredientId ?? '',
        ingredientQuantityDelta: initialData.ingredientQuantityDelta ?? '',
      });
    } else {
      reset({
        name: '',
        additionalPrice: 0,
        ingredientId: '',
        ingredientQuantityDelta: '',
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
      additionalPrice: values.additionalPrice,
      ingredientId: values.ingredientId,
      ingredientQuantityDelta: values.ingredientQuantityDelta,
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
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {isEdit ? 'Cập nhật tùy chọn' : 'Thêm tùy chọn mới'}
            </h3>
            {groupName && <p className="mt-0.5 text-xs text-slate-500">Nhóm: {groupName}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4 p-6">
          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
              {errorMessage}
            </div>
          )}

          {/* Tên tùy chọn */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tên tùy chọn <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="Ví dụ: Size L, Trân châu trắng, Thêm trứng..."
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition ${
                errors.name
                  ? 'border-red-400 focus:ring-2 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Giá cộng thêm */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Giá cộng thêm (VNĐ) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={0}
              step="1000"
              {...register('additionalPrice')}
              placeholder="0"
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition ${
                errors.additionalPrice
                  ? 'border-red-400 focus:ring-2 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.additionalPrice ? (
              <p className="mt-1 text-xs text-red-500">{errors.additionalPrice.message}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-400">Nhập 0 nếu tùy chọn này miễn phí.</p>
            )}
          </div>

          {/* Liên kết kho (Tùy chọn) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Liên kết nguyên liệu kho (không bắt buộc)
              </p>
              <p className="text-[11px] text-slate-500">
                Để trống cả 2 ô nếu chưa gắn kho. Nhập số dương để trừ thêm hoặc số âm để giảm bớt.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Mã nguyên liệu (ID)
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  {...register('ingredientId')}
                  placeholder="Để trống"
                  className={`w-full rounded-xl border bg-white px-3 py-2 text-xs text-slate-900 outline-none transition ${
                    errors.ingredientId
                      ? 'border-red-400 focus:ring-2 focus:ring-red-500/15'
                      : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                  }`}
                />
                {errors.ingredientId && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.ingredientId.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Định lượng thay đổi
                </label>
                <input
                  type="number"
                  step="any"
                  {...register('ingredientQuantityDelta')}
                  placeholder="VD: 30 hoặc -10"
                  className={`w-full rounded-xl border bg-white px-3 py-2 text-xs text-slate-900 outline-none transition ${
                    errors.ingredientQuantityDelta
                      ? 'border-red-400 focus:ring-2 focus:ring-red-500/15'
                      : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                  }`}
                />
                {errors.ingredientQuantityDelta && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.ingredientQuantityDelta.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm tùy chọn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
