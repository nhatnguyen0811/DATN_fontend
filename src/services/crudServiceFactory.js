import axiosClient from '../api/axiosClient';

export function createCrudService(basePath) {
  return {
    getAll: (params) => axiosClient.get(basePath, { params }),
    getById: (id) => axiosClient.get(`${basePath}/${id}`),
    getByCode: (code) => axiosClient.get(`${basePath}/code/${encodeURIComponent(code)}`),
    create: (payload) => axiosClient.post(basePath, payload),
    update: (id, payload) => axiosClient.put(`${basePath}/${id}`, payload),
    remove: (id) => axiosClient.delete(`${basePath}/${id}`),
  };
}

