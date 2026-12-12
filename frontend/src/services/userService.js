import api from './api';

export const userService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/users', { params });
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/users', payload);
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/users/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },
};
