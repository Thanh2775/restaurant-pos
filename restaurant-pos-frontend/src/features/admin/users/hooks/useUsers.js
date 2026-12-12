import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
  getUsers,
  getUserById,
  getUserStats,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
} from '../services/userService';

export const USER_QUERY_KEY = 'admin-users';
export const USER_STATS_QUERY_KEY = 'admin-user-stats';

export function useUsers(params) {
  return useQuery({
    queryKey: [USER_QUERY_KEY, params],
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
  });
}

export function useUserDetail(id, enabled = true) {
  return useQuery({
    queryKey: [USER_QUERY_KEY, 'detail', id],
    queryFn: () => getUserById(id),
    enabled: Boolean(id) && enabled,
  });
}

export function useUserStats() {
  return useQuery({
    queryKey: [USER_STATS_QUERY_KEY],
    queryFn: getUserStats,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_STATS_QUERY_KEY] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUser,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [USER_QUERY_KEY, 'detail', variables.id],
      });
      queryClient.invalidateQueries({ queryKey: [USER_STATS_QUERY_KEY] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [USER_STATS_QUERY_KEY] });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserStatus,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });
      queryClient.invalidateQueries({
        queryKey: [USER_QUERY_KEY, 'detail', variables.id],
      });
    },
  });
}
