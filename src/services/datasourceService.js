import apiClient from "./apiClient";

/**
 * Datasource management service.
 *
 * Endpoints:
 *   GET    /api/management/datasources
 *   GET    /api/management/datasources/{id}
 *   POST   /api/management/datasources
 *   PUT    /api/management/datasources/{id}
 *   DELETE /api/management/datasources/{id}
 */
export const datasourceService = {
  /** @returns {Promise<Datasource[]>} */
  getDatasources() {
    return apiClient.get("/api/management/datasources").then((r) => r.data);
  },

  /** @returns {Promise<Datasource>} */
  getDatasourceById(id) {
    return apiClient.get(`/api/management/datasources/${id}`).then((r) => r.data);
  },

  /**
   * @param {{ name: string, type: string, connectionUrl: string, accessToken?: string }} data
   * @returns {Promise<Datasource>}
   */
  createDatasource(data) {
    return apiClient.post("/api/management/datasources", data).then((r) => r.data);
  },

  /**
   * @param {string|number} id
   * @param {Partial<Datasource>} data
   * @returns {Promise<Datasource>}
   */
  updateDatasource(id, data) {
    return apiClient.put(`/api/management/datasources/${id}`, data).then((r) => r.data);
  },

  /** @returns {Promise<void>} */
  deleteDatasource(id) {
    return apiClient.delete(`/api/management/datasources/${id}`).then((r) => r.data);
  },
};
