import axiosInstance from './axiosInstance.js';

export const listVoiceInterviews = async () => (await axiosInstance.get('/api/interview/voice')).data;
export const startVoiceInterview = async (payload) => (await axiosInstance.post('/api/interview/voice/start', payload)).data;
export const getVoiceInterviewById = async (id) => (await axiosInstance.get(`/api/interview/voice/${id}`)).data;
export const submitVoiceInterview = async (id, responses) => (await axiosInstance.post(`/api/interview/voice/${id}/submit`, { responses })).data;
export const deleteVoiceInterview = async (id) => (await axiosInstance.delete(`/api/interview/voice/${id}`)).data;
