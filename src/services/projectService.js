import apiClient from "./apiClient";

/**
 * Project management service.
 *
 * Endpoints:
 *   GET    /api/management/projects
 *   GET    /api/management/projects/{id}
 *   POST   /api/management/projects
 *   PUT    /api/management/projects/{id}
 *   DELETE /api/management/projects/{id}
 */
export const projectService = {
  /** @returns {Promise<Project[]>} */
  getProjects() {
    return apiClient.get("/api/management/projects").then((r) => r.data);
  },

  /** @returns {Promise<Project>} */
  getProjectById(id) {
    return apiClient.get(`/api/management/projects/${id}`).then((r) => r.data);
  },

  /**
   * @param {{ name: string, description?: string, status?: string }} data
   * @returns {Promise<Project>}
   */
  createProject(data) {
    return apiClient.post("/api/management/projects", data).then((r) => r.data);
  },

  /**
   * @param {string|number} id
   * @param {{ name?: string, description?: string, status?: string }} data
   * @returns {Promise<Project>}
   */
  updateProject(id, data) {
    return apiClient.put(`/api/management/projects/${id}`, data).then((r) => r.data);
  },

  /** @returns {Promise<void>} */
  deleteProject(id) {
    return apiClient.delete(`/api/management/projects/${id}`).then((r) => r.data);
  },
};
