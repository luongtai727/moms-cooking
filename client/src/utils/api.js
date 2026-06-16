const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('admin_token');
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// Auth
export const authApi = {
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
  me: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) => request('/auth/change-password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  }),
};

// Categories
export const categoriesApi = {
  getAll: () => request('/categories'),
  getById: (id) => request(`/categories/${id}`),
  create: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/categories/${id}`, { method: 'DELETE' }),
};

// Menu Items
export const menuItemsApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/menu-items${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/menu-items/${id}`),
  create: (data) => request('/menu-items', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/menu-items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/menu-items/${id}`, { method: 'DELETE' }),
};

// Upload
export const uploadApi = {
  uploadImage: (file, gallery = false, caption = '', category = '') => {
    const formData = new FormData();
    formData.append('image', file);
    if (gallery) {
      formData.append('gallery', 'true');
      formData.append('caption', caption);
      formData.append('category', category);
    }
    return request('/upload', { method: 'POST', body: formData });
  },
  getGallery: () => request('/upload/gallery'),
  updateGallery: (id, data) => request(`/upload/gallery/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteImage: (filename) => request(`/upload/${filename}`, { method: 'DELETE' }),
};

// Construct full image URL
export function getImageUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return path; // Browser will resolve relative paths like /uploads/... correctly in both dev and prod
}
