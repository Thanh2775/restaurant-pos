import axiosInstance from '../../../lib/axiosInstance';
import { useAuthStore } from '../../../store/authStore';

export async function login(email, password) {
  const { data } = await axiosInstance.post('/auths/login', { email, password });
  return data; // { code: 200, message: "...", result: { accessToken: "..." } }
}

export async function getMe() {
  const { data } = await axiosInstance.get('/auths/me');
  return data.result; // { id, email, roles }
}

export async function logout() {
  try {
    await axiosInstance.post('/auths/logout');
  } catch {
    // Vẫn clear state local nếu request thất bại
  } finally {
    useAuthStore.getState().clearAuth();
  }
}
