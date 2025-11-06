import axios from 'axios';
import type { User, Offer, Partner, DashboardStats } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 토큰 인터셉터
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: async (email: string, password: string, username: string) => {
    const response = await api.post('/auth/register', { email, password, username });
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  }
};

// User API
export const userAPI = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  }
};

// Offer API
export const offerAPI = {
  getAll: async (): Promise<{ offers: Offer[] }> => {
    const response = await api.get('/offers');
    return response.data;
  },

  getById: async (id: number): Promise<{ offer: Offer }> => {
    const response = await api.get(`/offers/${id}`);
    return response.data;
  },

  complete: async (id: number) => {
    const response = await api.post(`/offers/${id}/complete`);
    return response.data;
  },

  create: async (offer: Partial<Offer>) => {
    const response = await api.post('/offers', offer);
    return response.data;
  },

  update: async (id: number, offer: Partial<Offer>) => {
    const response = await api.put(`/offers/${id}`, offer);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/offers/${id}`);
    return response.data;
  }
};

// Partner API
export const partnerAPI = {
  create: async (data: { name: string; website_url: string; description?: string }) => {
    const response = await api.post('/partners', data);
    return response.data;
  },

  getMy: async (): Promise<{ partners: Partner[] }> => {
    const response = await api.get('/partners/my');
    return response.data;
  },

  getDashboard: async (id: number): Promise<DashboardStats> => {
    const response = await api.get(`/partners/${id}/dashboard`);
    return response.data;
  }
};

export default api;
