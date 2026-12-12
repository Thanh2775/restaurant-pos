import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, AlertCircle, Save } from 'lucide-react';
import { useCreateUser, useUpdateUser } from '../hooks/useUsers';
import { useRoles } from '../../roles/hooks/useRoles';

const EMPTY_ROLES = [];
const EMPTY_ROLE_IDS = [];

const KITCHEN_STATIONS = [
  { value: '', label: 'Không phân trạm bếp' },
  { value: 'HOT_KITCHEN', label: 'Bếp nóng (HOT_KITCHEN)' },
  { value: 'COLD_KITCHEN', label: 'Bếp lạnh (COLD_KITCHEN)' },
  { value: 'DRINK_BAR', label: 'Quầy pha chế (DRINK_BAR)' },
];

const baseUserSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Họ và tên không được để trống.')
    .min(2, 'Họ và tên phải có ít nhất 2 ký tự.')
    .max(160, 'Họ và tên tối đa 160 ký tự.'),
  phone: z.string().trim().max(30, 'Số điện thoại tối đa 30 ký tự.').optional().or(z.literal('')),
  roleIds: z.array(z.number()).min(1, 'Vui lòng chọn ít nhất 1 vai trò.'),
});

const buildCreateUserSchema = (availableRoles) =>
  baseUserSchema
    .extend({
      email: z.string().trim().optional().or(z.literal('')),
      password: z.string().optional().or(z.literal('')),
    })
    .superRefine((data, ctx) => {
      const selectedRoles = availableRoles.filter((r) => data.roleIds.includes(r.id));
      const isCustomerOnly =
        selectedRoles.length > 0 &&
        selectedRoles.every((r) => r.code?.toUpperCase() === 'CUSTOMER');

      if (!isCustomerOnly) {
        if (!data.email || !data.email.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['email'],
            message: 'Email không được để trống.',
          });
        } else if (!z.string().email().safeParse(data.email.trim()).success) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['email'],
            message: 'Email không đúng định dạng.',
          });
        }

        if (!data.password) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['password'],
            message: 'Mật khẩu không được để trống.',
          });
        } else if (data.password.length < 6) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['password'],
            message: 'Mật khẩu phải có ít nhất 6 ký tự.',
          });
        }
      }
    });

const updateUserSchema = baseUserSchema.extend({
  email: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  kitchenStation: z.string().optional().or(z.literal('')),
});

export default function UserFormModal({ isOpen, user, onClose, onNotify }) {
  const isEdit = Boolean(user?.id);

  const { data: roleData } = useRoles({ page: 1, pageSize: 100 });
  const availableRoles = roleData?.items ?? EMPTY_ROLES;

  const { mutate: createMutate, isPending: isCreating } = useCreateUser();
  const { mutate: updateMutate, isPending: isUpdating } = useUpdateUser();
  const isPending = isCreating || isUpdating;

  const formSchema = useMemo(
    () => (isEdit ? updateUserSchema : buildCreateUserSchema(availableRoles)),
    [isEdit, availableRoles],
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      fullName: '',
      phone: '',
      status: 'ACTIVE',
      kitchenStation: '',
      roleIds: EMPTY_ROLE_IDS,
    },
  });

  const watchedRoleIds = useWatch({ control, name: 'roleIds' });
  const selectedRoleIds = watchedRoleIds ?? EMPTY_ROLE_IDS;

  const isCustomerOnly = useMemo(() => {
    if (selectedRoleIds.length > 0 && availableRoles.length > 0) {
      const selected = availableRoles.filter((r) => selectedRoleIds.includes(r.id));
      if (selected.length > 0) {
        return selected.every((r) => r.code?.toUpperCase() === 'CUSTOMER');
      }
    }
    if (isEdit && user?.roles?.length) {
      return user.roles.every((code) => code?.toUpperCase() === 'CUSTOMER');
    }
    return false;
  }, [availableRoles, selectedRoleIds, isEdit, user]);

  // Reset thông tin cơ bản khi mở modal hoặc đổi user đang sửa
  useEffect(() => {
    if (!isOpen) return;

    reset({
      email: user?.email || '',
      password: '',
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      status: user?.status || 'ACTIVE',
      kitchenStation: user?.kitchenStation || '',
      roleIds: EMPTY_ROLE_IDS,
    });
  }, [isOpen, user, reset]);

  // Đồng bộ roleIds từ user.roles khi mở form chỉnh sửa
  useEffect(() => {
    if (!isOpen || !isEdit || isDirty) return;
    if (user?.roles?.length && availableRoles.length && selectedRoleIds.length === 0) {
      const matchedIds = availableRoles.filter((r) => user.roles.includes(r.code)).map((r) => r.id);
      if (matchedIds.length > 0) {
        setValue('roleIds', matchedIds, { shouldDirty: false });
      }
    }
  }, [isOpen, isEdit, isDirty, user, availableRoles, selectedRoleIds.length, setValue]);

  if (!isOpen) return null;

  const toggleRole = (id) => {
    const nextIds = selectedRoleIds.includes(id)
      ? selectedRoleIds.filter((item) => item !== id)
      : [...selectedRoleIds, id];

    setValue('roleIds', nextIds, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = (values) => {
    const callbacks = {
      onSuccess: (res) => {
        onNotify?.({
          type: 'success',
          message:
            res?.message ||
            (isEdit ? 'Cập nhật người dùng thành công.' : 'Tạo người dùng mới thành công.'),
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
      updateMutate(
        {
          id: user.id,
          payload: {
            fullName: values.fullName.trim(),
            phone: values.phone?.trim() || null,
            status: isCustomerOnly ? 'INACTIVE' : values.status,
            kitchenStation: isCustomerOnly ? null : values.kitchenStation || null,
            roleIds: values.roleIds,
          },
        },
        callbacks,
      );
    } else {
      createMutate(
        {
          fullName: values.fullName.trim(),
          phone: values.phone?.trim() || null,
          email: isCustomerOnly ? null : values.email?.trim() || null,
          password: isCustomerOnly ? null : values.password || null,
          roleIds: values.roleIds,
        },
        callbacks,
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200/80 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {isEdit ? 'Cập nhật người dùng' : 'Thêm người dùng mới'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit
                ? `Chỉnh sửa thông tin tài khoản #${user.id}`
                : 'Tạo tài khoản và gán vai trò truy cập hệ thống.'}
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

        {/* Form Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="p-6 space-y-4 overflow-y-auto"
        >
          {/* Chọn vai trò (RoleIds) - chỉ hiển thị Code */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Gán vai trò (Roles) <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {availableRoles.map((r) => {
                const checked = selectedRoleIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggleRole(r.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-semibold uppercase transition cursor-pointer ${
                      checked
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-orange-300'
                    }`}
                  >
                    {r.code}
                  </button>
                );
              })}
            </div>

            {isCustomerOnly && (
              <p className="mt-2 text-[11px] text-amber-600 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1.5">
                {isEdit
                  ? 'Tài khoản khách hàng (CUSTOMER) chỉ cho phép chỉnh sửa họ tên và số điện thoại.'
                  : 'Tài khoản khách hàng (CUSTOMER) chỉ cần nhập họ tên, số điện thoại và mặc định ở trạng thái Ngừng hoạt động (INACTIVE).'}
              </p>
            )}

            {errors.roleIds && (
              <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle size={12} />
                {errors.roleIds.message}
              </p>
            )}
          </div>

          {/* Họ và tên & Số điện thoại */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Họ và tên <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="VD: Nguyễn Văn An"
                {...register('fullName')}
                className={`w-full h-10 px-3.5 rounded-xl border bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 transition ${
                  errors.fullName
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
                }`}
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Số điện thoại
              </label>
              <input
                type="text"
                placeholder="0901234567"
                {...register('phone')}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 transition"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          {/* Email & Mật khẩu: chỉ hiện khi KHÔNG phải CUSTOMER */}
          {!isCustomerOnly && (
            <div className={`grid grid-cols-1 ${!isEdit ? 'sm:grid-cols-2' : ''} gap-3.5`}>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  disabled={isEdit}
                  placeholder="staff@restaurantpos.vn"
                  {...register('email')}
                  className={`w-full h-10 px-3.5 rounded-xl border bg-slate-50/70 disabled:bg-slate-100 disabled:text-slate-500 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 transition ${
                    errors.email
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                      : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.email.message}
                  </p>
                )}
              </div>

              {!isEdit && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mật khẩu khởi tạo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    placeholder="Tối thiểu 6 ký tự"
                    {...register('password')}
                    className={`w-full h-10 px-3.5 rounded-xl border bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 transition ${
                      errors.password
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                        : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
                    }`}
                  />
                  {errors.password && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {errors.password.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Trạng thái & Trạm bếp: chỉ hiện khi chỉnh sửa tài khoản KHÔNG phải CUSTOMER */}
          {isEdit && !isCustomerOnly && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Trạng thái
                </label>
                <select
                  {...register('status')}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500"
                >
                  <option value="ACTIVE">Hoạt động (ACTIVE)</option>
                  <option value="INACTIVE">Ngừng hoạt động (INACTIVE)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Trạm bếp
                </label>
                <select
                  {...register('kitchenStation')}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-orange-500"
                >
                  {KITCHEN_STATIONS.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Footer Actions */}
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
              {isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo người dùng'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
