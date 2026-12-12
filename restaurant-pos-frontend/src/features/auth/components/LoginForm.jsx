import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useLogin } from '../hooks/useAuth';
import Toast from '../../../components/Toast';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email không được để trống.')
    .email('Email không đúng định dạng.'),
  password: z
    .string()
    .min(1, 'Mật khẩu không được để trống.')
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự.'),
});

export default function LoginForm({ onSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState(null);

  const { mutate: doLogin, isPending } = useLogin({ allowedRoles: ['ADMIN'] });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (values) => {
    doLogin(values, {
      onSuccess: (result) => onSuccess?.(result),
      onError: (err) => {
        const msg = err.response?.data?.message || err.message || 'Đăng nhập thất bại.';
        setToast({ type: 'error', message: msg });
      },
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Đăng nhập quản trị</h2>
        <p className="text-sm text-slate-500 mt-1">
          Nhập email và mật khẩu tài khoản quản lý để tiếp tục.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="admin@restaurantpos.vn"
            aria-invalid={!!errors.email}
            {...register('email')}
            className={`w-full h-11 px-3.5 rounded-xl border bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition ${
              errors.email
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Mật khẩu
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              aria-invalid={!!errors.password}
              {...register('password')}
              className={`w-full h-11 pl-3.5 pr-11 rounded-xl border bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 transition ${
                errors.password
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15'
                  : 'border-slate-200 focus:border-orange-500 focus:ring-orange-500/15'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle size={12} />
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full h-11 mt-2 rounded-xl font-semibold text-sm text-white bg-orange-500 hover:bg-orange-600 flex items-center justify-center gap-2 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {isPending ? (
            'Đang đăng nhập...'
          ) : (
            <>
              <LogIn size={17} />
              Đăng nhập
            </>
          )}
        </button>
      </form>
    </div>
  );
}
