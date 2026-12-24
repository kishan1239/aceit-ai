import axiosInstance from './axiosInstance.js';

export const getPublicPremiumPlan = async () => (await axiosInstance.get('/api/premium/plan')).data;
export const getPremiumOverview = async () => (await axiosInstance.get('/api/premium')).data;
export const getPremiumPayments = async () => (await axiosInstance.get('/api/premium/payments')).data;
export const createPremiumOrder = async (planId) => (await axiosInstance.post('/api/premium/orders', { planId })).data;
export const submitUtrReference = async (id, utrNumber) => (await axiosInstance.post(`/api/premium/orders/${id}/utr`, { utrNumber })).data;
export const cancelPremiumOrder = async (id) => (await axiosInstance.post(`/api/premium/orders/${id}/cancel`)).data;
export const getAdminPremiumPayments = async (page, status = '') =>
    (await axiosInstance.get('/api/admin/payments', { params: status ? { page, status } : { page } })).data;
export const approveAdminPayment = async (id, note = '') =>
    (await axiosInstance.post(`/api/admin/payments/${id}/approve`, { note })).data;
export const rejectAdminPayment = async (id, note = '') =>
    (await axiosInstance.post(`/api/admin/payments/${id}/reject`, { note })).data;
