import axiosInstance from '../../../../lib/axiosInstance';

export async function getRoles({ page = 1, pageSize = 10, code = '' } = {}) {
  const params = {
    page,
    pageSize,
    ...(code.trim() ? { code: code.trim() } : {}),
  };

  const { data } = await axiosInstance.get('/roles', { params });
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

export async function createRole(payload) {
  const { data } = await axiosInstance.post('/roles', payload);
  return data;
}

export async function updateRole({ id, payload }) {
  const { data } = await axiosInstance.put(`/roles/${id}`, payload);
  return data;
}
