import api from './axiosClient';
export const login = (email: string, password: string) =>
  api.post('/api/auth/login', { email, password });
export const register = (fullName: string, email: string, password: string, currency = 'USD') =>
  api.post('/api/auth/register', { fullName, email, password, currency });

