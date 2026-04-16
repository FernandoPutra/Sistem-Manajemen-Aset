import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Kirim token otomatis di setiap request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sima_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Untuk upload foto, jangan override Content-Type
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

// Jika 401, paksa logout
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sima_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;