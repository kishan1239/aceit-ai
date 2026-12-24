import axiosInstance from './axiosInstance.js';

export const listCoverLetters = async () => (await axiosInstance.get('/api/resume/cover-letter')).data;
export const generateCoverLetter = async (payload) => (await axiosInstance.post('/api/resume/cover-letter/generate', payload)).data;
export const getCoverLetterById = async (id) => (await axiosInstance.get(`/api/resume/cover-letter/${id}`)).data;
export const updateCoverLetter = async (id, payload) => (await axiosInstance.patch(`/api/resume/cover-letter/${id}`, payload)).data;
export const deleteCoverLetter = async (id) => (await axiosInstance.delete(`/api/resume/cover-letter/${id}`)).data;
