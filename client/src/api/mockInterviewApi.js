import axiosInstance from './axiosInstance.js';

export const listMockInterviews = async () => (await axiosInstance.get('/api/interview/mock')).data;
export const startMockInterview = async (payload) => (await axiosInstance.post('/api/interview/mock/start', payload)).data;
export const getMockInterviewById = async (id) => (await axiosInstance.get(`/api/interview/mock/${id}`)).data;
export const submitMockInterview = async (id, answers) => (await axiosInstance.post(`/api/interview/mock/${id}/submit`, { answers })).data;
export const deleteMockInterview = async (id) => (await axiosInstance.delete(`/api/interview/mock/${id}`)).data;
