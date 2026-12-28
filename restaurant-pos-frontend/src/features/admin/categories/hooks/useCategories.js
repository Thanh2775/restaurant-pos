import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from '../services/categoryService';

export const CATEGORY_QUERY_KEY = 'admin-categories';

export function useCategories(params) {
  return useQuery({
    queryKey: [CATEGORY_QUERY_KEY, params],
    queryFn: () => getCategories(params),
    placeholderData: keepPreviousData,
  });
}

export function useCategoryCounts(name = '') {
  const trimmedName = name.trim();

  return useQuery({
    queryKey: [CATEGORY_QUERY_KEY, 'counts', trimmedName],
    queryFn: async () => {
      const [allRes, activeRes, inactiveRes] = await Promise.all([
        getCategories({ page: 1, pageSize: 1, name: trimmedName }),
        getCategories({ page: 1, pageSize: 1, name: trimmedName, isActive: true }),
        getCategories({ page: 1, pageSize: 1, name: trimmedName, isActive: false }),
      ]);

      return {
        all: allRes.meta.total ?? 0,
        active: activeRes.meta.total ?? 0,
        inactive: inactiveRes.meta.total ?? 0,
      };
    },
  });
}

export function useCategoryDetail(id) {
  return useQuery({
    queryKey: [CATEGORY_QUERY_KEY, 'detail', id],
    queryFn: () => getCategoryById(id),
    enabled: Boolean(id),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
    },
  });
}

export function useUpdateCategoryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCategoryStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CATEGORY_QUERY_KEY] });
    },
  });
}
