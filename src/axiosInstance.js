import axios from "axios";
import { logout } from "./redux/slices/authSlice";

// Create axios instance
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
});

// Request interceptor - Add token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("userToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle 401 errors globally
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // ✅ FIXED: Import store dynamically to avoid circular dependency
      import("./redux/store").then((module) => {
        module.default.dispatch(logout());
        window.location.href = "/login";
        console.log("Session expired. Please log in again.");
      });
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;