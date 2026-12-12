import api from './api';

export const reportService = {
  getDashboard: async (params = {}) => {
    const { data } = await api.get('/reports/dashboard', { params });
    return data;
  },
  getWasteTypes: async (params = {}) => {
    const { data } = await api.get('/reports/waste-types', { params });
    return data;
  },
  getMonthly: async (params = {}) => {
    const { data } = await api.get('/reports/monthly', { params });
    return data;
  },
};
