import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null, // { id: number, email: string, roles: string[] }

      setAuth: ({ token, user }) => set({ token, user }),

      setToken: (token) => set({ token }),

      clearAuth: () => set({ token: null, user: null }),
    }),
    {
      name: 'restaurant-pos-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    },
  ),
);
