import axios from "axios";

const apiClient = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const clientError = {
      message: error.response?.data?.error || "An unexpected system error occurred near the medical database.",
      detail: error.response?.data?.detail || null,
      status: error.response?.status || 500,
    };
    return Promise.reject(clientError);
  }
);

export default apiClient;
