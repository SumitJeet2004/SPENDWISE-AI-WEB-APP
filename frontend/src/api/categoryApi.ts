import api from './axiosClient';
export const getCategories = () => api.get('/api/categories');

