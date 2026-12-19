import axios from 'axios';

const api = axios.create({
  baseURL: '/api/applications',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || 'Unable to reach the server. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const fetchApplications = (params) => api.get('/', { params });
export const fetchStats = () => api.get('/stats');
export const createApplication = (payload) => api.post('/', payload);
export const updateApplication = (id, payload) => api.put(`/${id}`, payload);
export const deleteApplication = (id) => api.delete(`/${id}`);
export const importApplications = (applications) => api.post('/import', { applications });