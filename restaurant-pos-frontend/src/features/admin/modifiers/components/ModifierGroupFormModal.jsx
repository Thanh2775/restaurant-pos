import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Info } from 'lucide-react';

const modifierGroupSchema = z
  .object({
    menuItemId: z.coerce.number({ message: 'Vui lòng chọn món ăn' }).min(1, 'Vui lòng chọn món ăn'),
    name: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tên nhóm tùy chọn')
      .min(2, 'Tên nhóm phải có ít nhất 2 ký tự')
      .max(100, 'Tên nhóm không được vượt quá 100 ký tự'),
    isRequired: z.boolean(),
    minSelect: z.coerce
      .number({ message: 'Số lượng tối thiểu phải là số' })
      .int('Số lượng tối thiểu phải là số nguyên')
      .min(0, 'Số lượng tối thiểu không được nhỏ hơn 0')
      .max(100, 'Tối đa 100'),
    maxSelect: z.coerce
      .number({ message: 'Số lượng tối đa phải là số' })
      .int('Số lượng tối đa phải là số nguyên')
      .min(1, 'Số lượng tối đa phải ít nhất là 1')
      .max(100, 'Tối đa 100'),
  })
  .superRefine((data, ctx) => {
    if (data.minSelect > data.maxSelect) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minSelect'],
        message: 'Số lượng tối thiểu không được lớn hơn tối đa',
      });
    }

    if (data.isRequired && data.minSelect < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minSelect'],
        message: 'Nhóm bắt buộc phải chọn tối thiểu ít nhất 1 tùy chọn',
      });
    }

    if (!data.isRequired && data.minSelect > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['minSelect'],
        message: 'Nhóm không bắt buộc phải có số lượng tối thiểu bằng 0',
      });
    }
  });

export default function ModifierGroupFormModal({
  open,
  initialData,
  menuItems = [],
  defaultMenuItemId = '',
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
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(modifierGroupSchema),
    defaultValues: {
      menuItemId: '',
      name: '',
      isRequired: false,
      minSelect: 0,
      maxSelect: 1,
    },
  });

  const isRequiredValue = useWatch({ control, name: 'isRequired' });
  const minSelectValue = useWatch({ control, name: 'minSelect' });
  const maxSelectValue = useWatch({ control, name: 'maxSelect' });

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      reset({
        menuItemId: initialData.menuItemId ?? '',
        name: initialData.name ?? '',
        isRequired: Boolean(initialData.isRequired),
        minSelect: initialData.minSelect ?? 0,
        maxSelect: initialData.maxSelect ?? 1,
      });
    } else {
      reset({
        menuItemId: defaultMenuItemId || menuItems[0]?.id || '',
        name: '',
        isRequired: false,
        minSelect: 0,
        maxSelect: 1,
      });
    }
  }, [open, initialData, defaultMenuItemId, menuItems, reset]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const handleToggleRequired = () => {
    const nextRequired = !isRequiredValue;
    setValue('isRequired', nextRequired, { shouldValidate: true });

    if (nextRequired) {
      const nextMin = Math.max(1, Number(minSelectValue) || 1);
      setValue('minSelect', nextMin, { shouldValidate: true });
      if ((Number(maxSelectValue) || 1) < nextMin) {
        setValue('maxSelect', nextMin, { shouldValidate: true });
      }
    } else {
      setValue('minSelect', 0, { shouldValidate: true });
    }
  };

  const handleFormSubmit = (values) => {
    if (isEdit) {
      onSubmit({
        name: values.name,
        isRequired: values.isRequired,
        minSelect: values.minSelect,
        maxSelect: values.maxSelect,
      });
    } else {
      onSubmit({
        menuItemId: values.menuItemId,
        name: values.name,
        isRequired: values.isRequired,
        minSelect: values.minSelect,
        maxSelect: values.maxSelect,
      });
    }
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
          <h3 className="text-base font-bold text-slate-900">
            {isEdit ? 'Cập nhật nhóm tùy chọn' : 'Thêm nhóm tùy chọn'}
          </h3>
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

          {/* Món ăn */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Món ăn áp dụng <span className="text-red-500">*</span>
            </label>
            <select
              {...register('menuItemId')}
              disabled={isEdit}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                isEdit
                  ? 'bg-slate-100 text-slate-500 border-slate-200 cursor-not-allowed'
                  : errors.menuItemId
                    ? 'bg-white text-slate-900 border-red-400 focus:ring-2 focus:ring-red-500/15'
                    : 'bg-white text-slate-900 border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            >
              <option value="">-- Chọn món ăn --</option>
              {menuItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {errors.menuItemId && (
              <p className="mt-1 text-xs text-red-500">{errors.menuItemId.message}</p>
            )}
          </div>

          {/* Tên nhóm */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tên nhóm tùy chọn <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="Ví dụ: Chọn Size, Mức đường, Topping thêm..."
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition ${
                errors.name
                  ? 'border-red-400 focus:ring-2 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Bắt buộc chọn */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3">
            <div>
              <p className="text-xs font-semibold text-slate-800">Bắt buộc chọn</p>
              <p className="text-[11px] text-slate-500">
                Khách phải chọn ít nhất 1 tùy chọn trước khi đặt món.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(isRequiredValue)}
              onClick={handleToggleRequired}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                isRequiredValue ? 'bg-orange-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  isRequiredValue ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Chọn tối thiểu / tối đa */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Chọn tối thiểu
              </label>
              <input
                type="number"
                min={isRequiredValue ? 1 : 0}
                max={100}
                step={1}
                disabled={!isRequiredValue}
                {...register('minSelect')}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                  !isRequiredValue
                    ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    : errors.minSelect
                      ? 'border-red-400 bg-white text-slate-900 focus:ring-2 focus:ring-red-500/15'
                      : 'border-slate-200 bg-white text-slate-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                }`}
              />
              {errors.minSelect && (
                <p className="mt-1 text-xs text-red-500">{errors.minSelect.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Chọn tối đa <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={100}
                step={1}
                {...register('maxSelect')}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition ${
                  errors.maxSelect
                    ? 'border-red-400 focus:ring-2 focus:ring-red-500/15'
                    : 'border-slate-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                }`}
              />
              {errors.maxSelect && (
                <p className="mt-1 text-xs text-red-500">{errors.maxSelect.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[11px] text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              {isRequiredValue
                ? `Khách bắt buộc phải chọn từ ${Number(minSelectValue) || 1} đến ${Number(maxSelectValue) || 1} tùy chọn.`
                : `Khách có thể bỏ qua hoặc chọn tối đa ${Number(maxSelectValue) || 1} tùy chọn. Vì không bắt buộc nên tối thiểu luôn là 0.`}
            </span>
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
              {isSubmitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo nhóm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
