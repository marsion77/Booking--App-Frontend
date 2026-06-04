import api from './api';

export const createOrganizer = (data) => api.post('/admin/organizer', data);
export const getOrganizers = () => api.get('/admin/organizers');
export const deleteOrganizer = (id) => api.delete(`/admin/organizer/${id}`);
export const getAdminDashboard = () => api.get('/dashboard/admin');
export const getAdminUsers = () => api.get('/dashboard/admin/users');
export const getOrganizerDashboard = () => api.get('/dashboard/organizer');
export const getUserDashboard = () => api.get('/dashboard/user');
