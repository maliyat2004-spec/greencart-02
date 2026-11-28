// Green Cart API client for React components.
// Example: const products = await api.products({ category: 'Fruits' });
const token = () => { try { return localStorage.getItem('greencart-token') || ''; } catch (e) { return ''; } };

async function request(path, body) {
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token() ? { Authorization: 'Bearer ' + token() } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Server error');
  return data;
}

export const api = {
  health: () => request('/health'),
  login: (email, pw, role) => request('/auth/login', { email, pw, role }),
  register: (form) => request('/auth/register', form),
  me: () => request('/auth/me'),
  products: (filters = {}) => request('/products?' + new URLSearchParams(filters)),
  product: (id) => request('/products/' + id),
  orders: () => request('/orders'),
  order: (id) => request('/orders/' + id),
  payments: () => request('/payments'),
  farmerDashboard: () => request('/farmer/dashboard'),
  adminDashboard: () => request('/admin/dashboard'),
};
