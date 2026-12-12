import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, AlertCircle, Save } from 'lucide-react';
import { useCreateRole, useUpdateRole } from '../hooks/useRoles';

const roleSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Mã vai trò không được để trống.')
    .min(2, 'Mã vai trò phải từ 2 đến 50 ký tự.')
    .max(50, 'Mã vai trò phải từ 2 đến 50 ký tự.')
    .regex(/^[A-Z]+$/, 'Code chỉ được chứa chữ in hoa (A-Z), không dấu và không khoảng trắng.'),
  name: z
    .string()
    .trim()
    .min(1, 'Tên vai trò không được để trống.')
    .min(2, 'Tên vai trò phải từ 2 đến 100 ký tự.')
    .max(100, 'Tên vai trò phải từ 2 đến 100 ký tự.'),
  description: z.string().max(255, 'Mô tả tối đa 255 ký tự.').optional().or(z.literal('')),
});

export default function RoleFormModal({ isOpen, role, onClose, onNotify }) {
  const isEdit = Boolean(role?.id);

  const { mutate: createMutate, isPending: isCreating } = useCreateRole();
  const { mutate: updateMutate, isPending: isUpdating } = useUpdateRole();
  const isPending = isCreating || isUpdating;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      code: '',
      name: '',
      description: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        code: role?.code || '',
        name: role?.name || '',
        description: role?.description || '',
      });
    }
  }, [isOpen, role, reset]);

  if (!isOpen) return null;

  const onSubmit = (values) => {
    const payload = {
      code: values.code.trim().toUpperCase(),
      name: values.name.trim(),
      description: values.description?.trim() || null,
    };

    const callbacks = {
      onSuccess: (res) => {
        onNotify?.({
          type: 'success',
          message:
            res?.message ||
            (isEdit ? 'Cập nhật vai trò thành công.' : 'Tạo vai trò mới thành công.'),
        });
        onClose();
      },
      onError: (err) => {
        const msg =
          err.response?.data?.message || err.message || 'Có lỗi xảy ra, vui lòng thử lại.';
        onNotify?.({ type: 'error', message: msg });
      },
    };

    if (isEdit) {
      updateMutate({ id: role.id, payload }, callbacks);
    } else {
      createMutate(payload, callbacks);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {isEdit ? 'Cập nhật vai trò' : 'Thêm vai trò mới'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit
                ? `Chỉnh sửa thông tin cho vai trò #${role.id}`
                : 'Khai báo mã và tên vai trò để phân quyền cho nhân viên.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="p-6 space-y-4">
          {/* Code */}
          <div>
            <label
              htmlFor="role-code"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Mã vai trò (Code) <span className="text-red-500">*</span>
            </label>
            <input
              id="role-code"
              type="text"
              placeholder="VD: CASHIER, KITCHEN, MANAGER"
              aria-invalid={!!errors.code}
              {...register('code', {
                onChange: (e) => {
                  e.target.value = e.target.value.toUpperCase();
                },
              })}
              className={`w-full h-10 px-3.5 rounded-xl border bg-slate-50/70 text-sm font-medium text-slate-900 uppercase placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition ${
                errors.code
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
              }`}
            />
            {errors.code && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.code.message}
              </p>
            )}
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="role-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Tên hiển thị <span className="text-red-500">*</span>
            </label>
            <input
              id="role-name"
              type="text"
              placeholder="VD: Thu ngân, Nhân viên bếp, Quản lý"
              aria-invalid={!!errors.name}
              {...register('name')}
              className={`w-full h-10 px-3.5 rounded-xl border bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition ${
                errors.name
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="role-desc"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Mô tả chức năng
            </label>
            <textarea
              id="role-desc"
              rows={3}
              placeholder="Mô tả ngắn gọn phạm vi trách nhiệm của vai trò này..."
              aria-invalid={!!errors.description}
              {...register('description')}
              className={`w-full p-3.5 rounded-xl border bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition resize-none ${
                errors.description
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
              }`}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200/80 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo vai trò'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
