import api from './axiosClient';
export const getBudgets = (year?: number, month?: number) =>
  api.get('/api/budgets', { params: { year, month } });
export const createBudget = (data: any) => api.post('/api/budgets', data);
export const updateBudget = (id: number, data: any) => api.put(`/api/budgets/${id}`, data);
export const deleteBudget = (id: number) => api.delete(`/api/budgets/${id}`);

