import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

axiosClient.interceptors.request.use(
  (config) => {
    const rawUser = localStorage.getItem('qltv_user');
    if (rawUser) {
      try {
        const user = JSON.parse(rawUser);
        if (user?.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch {
        localStorage.removeItem('qltv_user');
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Không thể kết nối tới máy chủ Backend.';
    const err = new Error(message);
    err.status = error?.response?.status;
    err.code = error?.response?.data?.code;
    return Promise.reject(err);
  }
);

export default axiosClient;

