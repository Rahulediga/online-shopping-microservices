const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      `Cannot connect to API Gateway (${API_BASE}). Make sure discovery-server (8761), user-service (8082), and api-gateway (8080) are running.`
    );
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data.message ||
      (data.errors ? Object.values(data.errors).join(', ') : null) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  // Auth & Users
  login: (credentials) =>
    request('/api/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  register: (user) =>
    request('/api/users', {
      method: 'POST',
      body: JSON.stringify(user),
    }),
  getUsers: () => request('/api/users'),

  // Products
  getProducts: () => request('/api/products'),
  addProduct: (product) =>
    request('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (id, product) =>
    request(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  deleteProduct: (id) =>
    request(`/api/products/${id}`, {
      method: 'DELETE',
    }),

  // Orders & Payments
  getOrders: () => request('/api/orders'),
  placeOrder: (order) =>
    request('/api/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),
  updateOrderStatus: (id, status) =>
    request(`/api/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  getPayments: () => request('/api/payments'),
};
