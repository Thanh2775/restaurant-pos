import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { getRoles, createRole, updateRole } from '../services/roleService';

export const ROLE_QUERY_KEY = 'admin-roles';

export function useRoles(params) {
  return useQuery({
    queryKey: [ROLE_QUERY_KEY, params],
    queryFn: () => getRoles(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY] });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ROLE_QUERY_KEY] });
    },
  });
}
