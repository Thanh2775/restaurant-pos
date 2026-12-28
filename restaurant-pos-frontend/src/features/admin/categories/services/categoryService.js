import axiosInstance from '../../../../lib/axiosInstance';

export async function getCategories({ page = 1, pageSize = 10, name = '', isActive } = {}) {
  const params = {
    page,
    pageSize,
    ...(name.trim() ? { name: name.trim() } : {}),
    ...(typeof isActive === 'boolean' ? { isActive } : {}),
  };

  const { data } = await axiosInstance.get('/categories', { params });
  const paged = data?.result || {};

  const items = paged.items || paged.data || [];
  const currentPage = paged.page ?? paged.pageNumber ?? paged.currentPage ?? page;
  const totalPages =
    paged.totalPages ??
    paged.lastPage ??
    (paged.totalItems && paged.pageSize ? Math.ceil(paged.totalItems / paged.pageSize) : 1);

  return {
    items,
    meta: {
      current_page: currentPage,
      last_page: totalPages,
      total: paged.totalItems ?? paged.totalCount ?? items.length,
    },
  };
}

export async function getCategoryById(id) {
  const { data } = await axiosInstance.get(`/categories/${id}`);
  return data?.result ?? data;
}

export async function createCategory(payload) {
  const { data } = await axiosInstance.post('/categories', payload);
  return data;
}

export async function updateCategory({ id, payload }) {
  const { data } = await axiosInstance.put(`/categories/${id}`, payload);
  return data;
}

export async function updateCategoryStatus({ id, isActive }) {
  const { data } = await axiosInstance.patch(`/categories/${id}/status`, { isActive });
  return data;
}

export async function deleteCategory(id) {
  const { data } = await axiosInstance.delete(`/categories/${id}`);
  return data;
}
