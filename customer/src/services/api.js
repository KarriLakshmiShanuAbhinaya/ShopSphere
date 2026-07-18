const DEFAULT_API_URL = 'http://localhost:5000/api';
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
  const token = localStorage.getItem('customerToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const customerApi = {
  register: async (name, phone, email, password, confirmPassword) => {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, email, password, confirmPassword })
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Registration failed');
    return data;
  },

  login: async (phone, password) => {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password })
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Login failed');
    return data;
  },

  getProducts: async (search = '', category = '') => {
    const query = new URLSearchParams();
    if (search) query.append('search', search);
    if (category) query.append('category', category);
    
    const res = await fetch(`${API_URL}/products?${query.toString()}`);
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch products');
    return data;
  },

  getProductDetails: async (id) => {
    const res = await fetch(`${API_URL}/product/${id}`);
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch product details');
    return data;
  },

  addToCart: async (productId, quantity) => {
    const res = await fetch(`${API_URL}/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify({ productId, quantity })
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to add to cart');
    return data;
  },

  getCart: async () => {
    const res = await fetch(`${API_URL}/cart`, {
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch cart');
    return data;
  },

  updateCart: async (id, quantity) => {
    const res = await fetch(`${API_URL}/cart/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify({ quantity })
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to update quantity');
    return data;
  },

  deleteCart: async (id) => {
    const res = await fetch(`${API_URL}/cart/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to remove from cart');
    return data;
  },

  checkout: async (shippingDetails) => {
    const res = await fetch(`${API_URL}/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHeaders()
      },
      body: JSON.stringify(shippingDetails)
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to checkout');
    return data;
  },

  getOrders: async () => {
    const res = await fetch(`${API_URL}/orders`, {
      headers: getHeaders()
    });
    const data = await parseJsonResponse(res);
    if (!res.ok) throw new Error(data?.error || 'Failed to fetch orders');
    return data;
  }
};
