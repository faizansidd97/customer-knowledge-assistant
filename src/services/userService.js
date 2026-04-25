import apiClient from "./apiClient";

/**
 * User management service.
 * All endpoints require a valid Bearer token (attached by the apiClient interceptor).
 *
 * Endpoints:
 *   GET    /api/management/users?page=0&size=10  — paginated list
 *   GET    /api/management/users/{id}
 *   POST   /api/management/users
 *   PUT    /api/management/users/{id}
 *   DELETE /api/management/users/{id}
 */
export const userService = {
  /**
   * @param {{ page?: number, size?: number }} params
   * @returns {Promise<{ content: User[], totalElements: number, totalPages: number } | User[]>}
   */
  getUsers({ page = 0, size = 10 } = {}) {
    return apiClient
      .get("/api/management/users", { params: { page, size } })
      .then((r) => r.data);
  },

  /** @returns {Promise<User>} */
  getUserById(id) {
    return apiClient.get(`/api/management/users/${id}`).then((r) => r.data);
  },

  /**
   * @param {{ username: string, password: string, role: string }} data
   * @returns {Promise<User>}
   */
  createUser(data) {
    return apiClient.post("/api/management/users", data).then((r) => r.data);
  },

  /**
   * @param {string|number} id
   * @param {{ username?: string, role?: string }} data
   * @returns {Promise<User>}
   */
  updateUser(id, data) {
    return apiClient.put(`/api/management/users/${id}`, data).then((r) => r.data);
  },

  /** @returns {Promise<void>} */
  deleteUser(id) {
    return apiClient.delete(`/api/management/users/${id}`).then((r) => r.data);
  },
};
