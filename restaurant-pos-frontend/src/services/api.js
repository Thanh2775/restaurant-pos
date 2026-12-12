import { API_BASE } from '../config/constants';

export { API_BASE };

export async function apiFetch(path, options = {}) {
  const { headers, ...rest } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
  return res.json();
}
