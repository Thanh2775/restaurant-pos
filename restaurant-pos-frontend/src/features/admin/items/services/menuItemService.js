import axiosInstance from '../../../../lib/axiosInstance';

export async function getMenuItems({
  page = 1,
  pageSize = 6,
  name = '',
  categoryId,
  kitchenStation,
  isAvailable,
} = {}) {
  const params = {
    page,
    size: pageSize,
    ...(name.trim() ? { name: name.trim() } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(kitchenStation !== undefined && kitchenStation !== '' ? { kitchenStation } : {}),
    ...(typeof isAvailable === 'boolean' ? { isAvailable } : {}),
  };

  const { data } = await axiosInstance.get('/menu-items', { params });
  const paged = data?.result || {};

  const items = paged.data || paged.items || [];
  const currentPage = paged.page ?? paged.pageNumber ?? paged.currentPage ?? page;
  const size = paged.size ?? paged.pageSize ?? pageSize;
  const totalItems = paged.totalItems ?? paged.totalCount ?? items.length;
  const totalPages =
    paged.totalPages ?? paged.lastPage ?? (totalItems && size ? Math.ceil(totalItems / size) : 1);

  return {
    items,
    meta: {
      current_page: currentPage,
      last_page: totalPages,
      total: totalItems,
    },
  };
}

export async function getMenuItemById(id) {
  const { data } = await axiosInstance.get(`/menu-items/${id}`);
  return data?.result ?? data;
}

export async function createMenuItem(payload) {
  const { data } = await axiosInstance.post('/menu-items', payload);
  return data?.result ?? data;
}

export async function updateMenuItem({ id, payload }) {
  const { data } = await axiosInstance.put(`/menu-items/${id}`, payload);
  return data?.result ?? data;
}

export async function updateMenuItemStatus({ id, isAvailable }) {
  const { data } = await axiosInstance.patch(`/menu-items/${id}/status`, { isAvailable });
  return data?.result ?? data;
}

export async function deleteMenuItem(id) {
  const { data } = await axiosInstance.delete(`/menu-items/${id}`);
  return data?.result ?? data;
}
