import api from './api';

export const taskService = {
  getTasks: (params) => api.get('/tasks', { params }),
  getTask: (id) => api.get(`/tasks/${id}`),
  createTask: (formData) =>
    api.post('/tasks', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateTask: (id, formData) =>
    api.put(`/tasks/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
};
