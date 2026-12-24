import axiosInstance from './axiosInstance.js';

export const getUserAnalytics = async () => (await axiosInstance.get('/api/analytics')).data;
