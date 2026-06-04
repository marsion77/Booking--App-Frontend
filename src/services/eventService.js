import api from './api';

export const getApprovedEvents = () => api.get('/events/approved');
export const getEventById = (id) => api.get(`/events/${id}`);

// Organizer
export const createEvent = (data) => api.post('/events', data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getMyEvents = () => api.get('/events/organizer/my-events');
export const updateEvent = (id, data) => api.put(`/events/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteEvent = (id) => api.delete(`/events/${id}`);

// Admin
export const getAllEvents = (status) => api.get(`/events/admin/all${status ? `?status=${status}` : ''}`);
export const approveEvent = (id) => api.patch(`/events/${id}/approve`);
export const rejectEvent = (id) => api.patch(`/events/${id}/reject`);
