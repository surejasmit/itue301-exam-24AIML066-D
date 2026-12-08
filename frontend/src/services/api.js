import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error.response?.data?.message;
    const serverErrors = error.response?.data?.errors;

    const message = Array.isArray(serverErrors) && serverErrors.length > 0
      ? `${serverMessage} (${serverErrors.join(' ')})`
      : serverMessage || error.message || 'An unexpected network error occurred.';

    return Promise.reject(new Error(message));
  }
);

export default api;
