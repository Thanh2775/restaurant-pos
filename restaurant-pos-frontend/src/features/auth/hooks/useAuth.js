import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/authStore';
import { getMe, login, logout } from '../services/authService';

export function useLogin({ allowedRoles } = {}) {
  const setToken = useAuthStore((s) => s.setToken);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  return useMutation({
    mutationFn: async ({ email, password }) => {
      const data = await login(email, password);
      const accessToken = data?.result?.accessToken;

      if (!accessToken) {
        throw new Error(data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
      }

      setToken(accessToken);

      try {
        const user = await getMe(); // { id, email, roles }
        if (allowedRoles?.length) {
          const hasAccess = (user.roles || []).some((r) => allowedRoles.includes(r.toUpperCase()));
          if (!hasAccess) {
            throw new Error('Tài khoản không có quyền truy cập trang quản trị.');
          }
        }
        setAuth({ token: accessToken, user });
        return { accessToken, user };
      } catch (err) {
        clearAuth();
        throw err;
      }
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.clear();
    },
  });
}
