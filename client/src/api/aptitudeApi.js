import axiosInstance from './axiosInstance.js';

export const startAptitudeTest = async (payload) => (await axiosInstance.post('/api/practice/aptitude/start', payload)).data;
export const submitAptitudeTest = async (payload) => (await axiosInstance.post('/api/practice/aptitude/submit', payload)).data;
export const listAptitudeAttempts = async () => (await axiosInstance.get('/api/practice/aptitude/history')).data;
export const getAptitudeAttemptById = async (id) => (await axiosInstance.get(`/api/practice/aptitude/history/${id}`)).data;
