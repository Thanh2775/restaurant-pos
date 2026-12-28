import { useMutation, useQueryClient, keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getModifierGroups,
  getModifierGroupById,
  createModifierGroup,
  updateModifierGroup,
  deleteModifierGroup,
  createModifierOption,
  updateModifierOption,
  updateModifierOptionStatus,
  deleteModifierOption,
} from '../services/modifierService';

export const MODIFIER_QUERY_KEY = 'admin-modifier-groups';
export const MENU_ITEM_QUERY_KEY = 'admin-menu-items';

export function useModifierGroups(params) {
  return useQuery({
    queryKey: [MODIFIER_QUERY_KEY, params],
    queryFn: () => getModifierGroups(params),
    placeholderData: keepPreviousData,
  });
}

export function useModifierGroupTotalCount() {
  return useQuery({
    queryKey: [MODIFIER_QUERY_KEY, 'total-count'],
    queryFn: async () => {
      const res = await getModifierGroups({ page: 1, pageSize: 1 });
      return res.meta.total ?? 0;
    },
  });
}

export function useModifierGroupDetail(id) {
  return useQuery({
    queryKey: [MODIFIER_QUERY_KEY, 'detail', id],
    queryFn: () => getModifierGroupById(id),
    enabled: Boolean(id),
  });
}

export function useCreateModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createModifierGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useUpdateModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateModifierGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useDeleteModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteModifierGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useCreateModifierOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createModifierOption,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useUpdateModifierOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateModifierOption,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useUpdateModifierOptionStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateModifierOptionStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
    },
  });
}

export function useDeleteModifierOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteModifierOption,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MODIFIER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}
