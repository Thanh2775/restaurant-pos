import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  updateMenuItemStatus,
  deleteMenuItem,
} from '../services/menuItemService';

export const MENU_ITEM_QUERY_KEY = 'admin-menu-items';

export function useMenuItems(params) {
  return useQuery({
    queryKey: [MENU_ITEM_QUERY_KEY, params],
    queryFn: () => getMenuItems(params),
    placeholderData: keepPreviousData,
  });
}

export function useMenuItemTotalCount() {
  return useQuery({
    queryKey: [MENU_ITEM_QUERY_KEY, 'total-count'],
    queryFn: async () => {
      const res = await getMenuItems({ page: 1, pageSize: 1 });
      return res.meta.total ?? 0;
    },
  });
}

export function useMenuItemDetail(id) {
  return useQuery({
    queryKey: [MENU_ITEM_QUERY_KEY, 'detail', id],
    queryFn: () => getMenuItemById(id),
    enabled: Boolean(id),
  });
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useUpdateMenuItemStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMenuItemStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MENU_ITEM_QUERY_KEY] });
    },
  });
}
