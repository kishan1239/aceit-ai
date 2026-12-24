import axiosInstance from './axiosInstance.js';

export const listDrafts = async () => (await axiosInstance.get('/api/resume-builder')).data;
export const getDraft = async (id) => (await axiosInstance.get(`/api/resume-builder/${id}`)).data;
export const saveDraft = async (draft, id) => (id
    ? await axiosInstance.patch(`/api/resume-builder/${id}`, draft)
    : await axiosInstance.post('/api/resume-builder', draft)).data;
export const deleteDraft = async (id) => (await axiosInstance.delete(`/api/resume-builder/${id}`)).data;
export const suggestContent = async (draft, provider, consent) => (await axiosInstance.post('/api/resume-builder/suggestions', {
    draft, provider, consent,
})).data;
