import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

// Automatically attach stored JWT token to outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("sweetbite_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
