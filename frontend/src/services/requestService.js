import api from './api';

export const requestService = {
  create: async (formData) => {
    const { data } = await api.post('/requests', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getMy: async (params = {}) => {
    const { data } = await api.get('/requests/my', { params });
    return data;
  },
  getAll: async (params = {}) => {
    const { data } = await api.get('/requests', { params });
    return data;
  },
  getCollectorRequests: async (params = {}) => {
    const { data } = await api.get('/collector/requests', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/requests/${id}`);
    return data;
  },
  cancel: async (id, remarks = '') => {
    const { data } = await api.put(`/requests/${id}/cancel`, { remarks });
    return data;
  },
  approve: async (id, remarks = '') => {
    const { data } = await api.put(`/requests/${id}/approve`, { remarks });
    return data;
  },
  reject: async (id, remarks = '') => {
    const { data } = await api.put(`/requests/${id}/reject`, { remarks });
    return data;
  },
  assignCollector: async (id, collectorId, remarks = '') => {
    const { data } = await api.put(`/requests/${id}/assign`, {
      collectorId,
      remarks,
    });
    return data;
  },
  schedulePickup: async (id, payload) => {
    const { data } = await api.put(`/requests/${id}/schedule`, payload);
    return data;
  },
  updateStatus: async (id, status, remarks = '') => {
    const { data } = await api.put(`/requests/${id}/status`, { status, remarks });
    return data;
  },
  deleteRequest: async (id) => {
    const { data } = await api.delete(`/requests/${id}`);
    return data;
  },
};
