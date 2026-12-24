import axiosInstance from './axiosInstance.js';

export const listJobApplications = async () => (await axiosInstance.get('/api/placement/tracker')).data;
export const createJobApplication = async (payload) => (await axiosInstance.post('/api/placement/tracker', payload)).data;
export const updateJobApplication = async (id, payload) => (await axiosInstance.patch(`/api/placement/tracker/${id}`, payload)).data;
export const deleteJobApplication = async (id) => (await axiosInstance.delete(`/api/placement/tracker/${id}`)).data;
