import api from './axiosClient';
export const getExpenses = (params?: Record<string, any>) =>
  api.get('/api/expenses', { params });
export const createExpense = (data: any) => api.post('/api/expenses', data);
export const updateExpense = (id: number, data: any) => api.put(`/api/expenses/${id}`, data);
export const deleteExpense = (id: number) => api.delete(`/api/expenses/${id}`);

