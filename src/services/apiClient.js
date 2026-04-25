import axios from "axios";

/**
 * Central Axios instance for all API calls.
 * Base URL is read from the environment — never hardcoded.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

// ─── Request interceptor ──────────────────────────────────────────────────────
// Attaches the JWT Bearer token from localStorage to every outgoing request.
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor ─────────────────────────────────────────────────────
// Normalises error shapes from Spring Boot and handles global 401 auto-logout.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const data   = error?.response?.data;

    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Only redirect if not already on the login page to avoid redirect loops.
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }

    // Spring Boot error bodies can be: { message }, { error }, or a plain string.
    const message =
      data?.message ||
      data?.error   ||
      (typeof data === "string" && data.length ? data : null) ||
      error.message ||
      "An unexpected error occurred. Please try again.";

    return Promise.reject(new Error(message));
  }
);

export default apiClient;
