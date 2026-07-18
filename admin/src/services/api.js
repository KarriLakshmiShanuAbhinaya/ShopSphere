const DEFAULT_API_URL = 'http://localhost:5000/api/admin';
const API_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;

const parseJsonResponse = async (res) => {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid JSON response from server (${res.status})`);
  }
};

const getHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const adminApi = {
  login: async (username, password) => {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Login failed');
    return data;
  },

  getDashboard: async () => {
    const res = await fetch(`${API_URL}/dashboard`, {
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch dashboard stats');
    return data;
  },

  getProducts: async () => {
    const res = await fetch(`${API_URL}/products`, {
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch products');
    return data;
  },

  createProduct: async (formData) => {
    const res = await fetch(`${API_URL}/product`, {
      method: 'POST',
      headers: getHeaders(), // Note: Do not set Content-Type header when sending FormData; the browser sets it automatically with the boundary
      body: formData
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to create product');
    return data;
  },

  updateProduct: async (id, formData) => {
    const res = await fetch(`${API_URL}/product/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: formData
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to update product');
    return data;
  },

  deleteProduct: async (id) => {
    const res = await fetch(`${API_URL}/product/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to delete product');
    return data;
  },

  getOrders: async () => {
    const res = await fetch(`${API_URL}/orders`, {
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch orders');
    return data;
  },

  updateOrderStatus: async (id, status) => {
    const res = await fetch(`${API_URL}/order/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify({ status })
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to update status');
    return data;
  }
};
