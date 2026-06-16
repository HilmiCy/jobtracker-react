import axios from 'axios';
import type { Application, Interview, Activity, DashboardStats } from '../types';

const API_BASE_URL = 'http://localhost/jobtracker/backend/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const applicationService = {
  getAll: () => api.get<Application[]>('/applications'),
  getById: (id: number) => api.get<Application>(`/applications/${id}`),
  create: (data: Partial<Application>) => api.post<{ id: number }>('/applications', data),
  update: (id: number, data: Partial<Application>) => api.put(`/applications/${id}`, data),
  delete: (id: number) => api.delete(`/applications/${id}`),
};

export const interviewService = {
  getAll: (applicationId?: number) => 
    api.get<Interview[]>(`/interviews${applicationId ? `?application_id=${applicationId}` : ''}`),
  create: (data: Partial<Interview>) => api.post<{ id: number }>('/interviews', data),
  update: (id: number, data: Partial<Interview>) => api.put(`/interviews/${id}`, data),
  delete: (id: number) => api.delete(`/interviews/${id}`),
};

export const activityService = {
  getAll: (applicationId?: number) => 
    api.get<Activity[]>(`/activities${applicationId ? `?application_id=${applicationId}` : ''}`),
};

export const dashboardService = {
  getStats: () => api.get<DashboardStats>('/dashboard'),
};

export const databaseService = {
  reset: () => api.delete('/database'),
};

export default api;
