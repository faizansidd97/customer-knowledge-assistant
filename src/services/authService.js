import apiClient from "./apiClient";

/**
 * Auth service — thin wrapper around the auth-related API endpoints.
 * All methods return the unwrapped response.data so callers work with plain objects.
 *
 * Endpoints (Swagger):
 *   POST /api/auth/login    → { token, username, role }
 *   POST /api/auth/register → (201, no body / { message })
 *   GET  /api/users/me      → current user profile
 */
export const authService = {
  /**
   * Authenticate a user and receive a JWT.
   * @param {{ username: string, password: string }} credentials
   * @returns {Promise<{ token: string, username: string, role: string }>}
   */
  login(credentials) {
    return apiClient
      .post("/api/auth/login", credentials)
      .then((res) => res.data);
  },

  /**
   * Register a new user account.
   * @param {{ username: string, password: string, role: string }} payload
   * @returns {Promise<any>}
   */
  register(payload) {
    return apiClient
      .post("/api/auth/register", payload)
      .then((res) => res.data);
  },

  /**
   * Fetch the profile of the currently authenticated user.
   * Requires a valid Bearer token (attached automatically by the interceptor).
   * @returns {Promise<any>}
   */
  getCurrentUser() {
    return apiClient.get("/api/users/me").then((res) => res.data);
  },
};
