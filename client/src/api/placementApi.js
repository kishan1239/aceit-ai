import axiosInstance from './axiosInstance.js';

export const listCampusDrives = async () => (await axiosInstance.get('/api/placement/campus/drives')).data;
export const registerForDrive = async (id, payload) => (await axiosInstance.post(`/api/placement/campus/drives/${id}/register`, payload)).data;

export const listAdminDrives = async () => (await axiosInstance.get('/api/admin/placements')).data;
export const createAdminDrive = async (payload) => (await axiosInstance.post('/api/admin/placements', payload)).data;
export const updateAdminDriveStatus = async (id, status) => (await axiosInstance.patch(`/api/admin/placements/${id}/status`, { status })).data;
export const updateRegistrationResult = async (driveId, regId, payload) =>
    (await axiosInstance.patch(`/api/admin/placements/${driveId}/registrations/${regId}`, payload)).data;
export const deleteAdminDrive = async (id) => (await axiosInstance.delete(`/api/admin/placements/${id}`)).data;
