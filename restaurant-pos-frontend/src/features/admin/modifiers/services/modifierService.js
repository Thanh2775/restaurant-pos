import axiosInstance from '../../../../lib/axiosInstance';

export async function getModifierGroups({
  page = 1,
  pageSize = 5,
  name = '',
  menuItemId,
  isRequired,
} = {}) {
  const params = {
    page,
    size: pageSize,
    ...(name.trim() ? { name: name.trim() } : {}),
    ...(menuItemId ? { menuItemId } : {}),
    ...(typeof isRequired === 'boolean' ? { isRequired } : {}),
  };

  const { data } = await axiosInstance.get('/modifier-groups', { params });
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

export async function getModifierGroupById(id) {
  const { data } = await axiosInstance.get(`/modifier-groups/${id}`);
  return data?.result ?? data;
}

export async function createModifierGroup(payload) {
  const { data } = await axiosInstance.post('/modifier-groups', payload);
  return data?.result ?? data;
}

export async function updateModifierGroup({ id, payload }) {
  const { data } = await axiosInstance.put(`/modifier-groups/${id}`, payload);
  return data?.result ?? data;
}

export async function deleteModifierGroup(id) {
  const { data } = await axiosInstance.delete(`/modifier-groups/${id}`);
  return data?.result ?? data;
}

export async function createModifierOption({ groupId, payload }) {
  const { data } = await axiosInstance.post(`/modifier-groups/options/${groupId}`, payload);
  return data?.result ?? data;
}

export async function updateModifierOption({ optionId, payload }) {
  const { data } = await axiosInstance.put(`/modifier-groups/options/${optionId}`, payload);
  return data?.result ?? data;
}

export async function updateModifierOptionStatus({ optionId, isAvailable }) {
  const { data } = await axiosInstance.patch(`/modifier-groups/options/${optionId}/status`, {
    isAvailable,
  });
  return data?.result ?? data;
}

export async function deleteModifierOption(optionId) {
  const { data } = await axiosInstance.delete(`/modifier-groups/options/${optionId}`);
  return data?.result ?? data;
}
