import axiosInstance from '../../../../lib/axiosInstance';

export async function getUsers({
  page = 1,
  size = 10,
  fullName = '',
  phone = '',
  status = '',
  roleCode = '',
} = {}) {
  const params = {
    page,
    size,
    ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
    ...(phone.trim() ? { phone: phone.trim() } : {}),
    ...(status ? { status } : {}),
    ...(roleCode ? { roleCode } : {}),
  };

  const { data } = await axiosInstance.get('/users', { params });
  // Hỗ trợ cả PaginatedResponse trực tiếp lẫn bọc trong ApiResponse
  const paged = data?.result ?? data ?? {};

  const items = paged.data || paged.items || [];
  const currentPage = paged.page ?? page;
  const totalItems = paged.totalItems ?? items.length;
  const totalPages = paged.totalPages ?? (size > 0 ? Math.ceil(totalItems / size) : 1);

  return {
    items,
    meta: {
      current_page: currentPage,
      last_page: totalPages,
      total: totalItems,
    },
  };
}

export async function getUserById(id) {
  const { data } = await axiosInstance.get(`/users/${id}`);
  return data?.result ?? data;
}

export async function getUserStats() {
  try {
    const { data } = await axiosInstance.get('/users/stats');
    return data?.result ?? data;
  } catch {
    // Fallback an toàn khi backend chưa bổ sung endpoint /users/stats
    return {
      totalUsers: 0,
      deletedUsers: 0,
      customerUsers: 0,
      staffUsers: 0,
    };
  }
}

export async function createUser(payload) {
  const { data } = await axiosInstance.post('/users', payload);
  return data;
}

export async function updateUser({ id, payload }) {
  const { data } = await axiosInstance.put(`/users/${id}`, payload);
  return data;
}

export async function deleteUser(id) {
  const { data } = await axiosInstance.delete(`/users/${id}`);
  return data;
}

export async function updateUserStatus({ id, status }) {
  const { data } = await axiosInstance.patch(`/users/${id}/status`, { status });
  return data;
}
