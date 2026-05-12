import axios from "axios";

// Base URL for backend API
const baseURL = "http://localhost:5000/api";

// Create an Axios instance
const api = axios.create({
  baseURL,
});

// Attach request interceptor to include Authorization header if token exists
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;
