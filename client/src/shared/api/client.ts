import axios from "axios";

export const apiClient = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common error cases
    if (error.response?.status === 401) {
      // 401 is expected when user is not authenticated - don't log as warning
      // Just silently handle it
    } else if (error.response?.status === 403) {
      // Handle forbidden
      console.warn("Forbidden access detected");
    } else if (error.response?.status >= 500) {
      // Handle server errors
      console.error("Server error:", error.response.status);
    }

    return Promise.reject(error);
  }
);
export default apiClient;
