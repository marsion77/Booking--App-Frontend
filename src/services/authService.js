import api from './api';

export const signup = (data) => api.post('/auth/signup', data);
export const login = (data) => api.post('/auth/login', data);
export const verifyOtp = (data) => api.post('/auth/verify-otp', data);
export const resendOtp = (data) => api.post('/auth/resend-otp', data);
export const forgotPassword = (data) => api.post('/auth/forgot-password', data);
export const verifyPasswordOtp = (data) => api.post('/auth/verify-password-otp', data);
export const resendPasswordOtp = (data) => api.post('/auth/resend-password-otp', data);
export const resetPassword = (data) => api.post('/auth/reset-password', data);
