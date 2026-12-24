import axiosInstance from './axiosInstance.js';

export const submitFeedback = async (data) => (await axiosInstance.post('/api/feedback', data)).data;
export const getMyFeedback = async () => (await axiosInstance.get('/api/feedback/mine')).data;
export const getAdminFeedback = async (page, status) => (await axiosInstance.get('/api/admin/feedback', {
    params: { page, ...(status ? { status } : {}) },
})).data;
export const updateFeedbackStatus = async (id, status) => (await axiosInstance.patch(`/api/admin/feedback/${id}`, { status })).data;
