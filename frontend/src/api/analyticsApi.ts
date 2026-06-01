import api from './axiosClient';
export const getDashboard = () => api.get('/api/analytics/dashboard');

