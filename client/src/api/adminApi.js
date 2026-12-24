/**
 * ============================================================
 * AceIt.AI - Admin API Calls
 * ============================================================
 * Wraps all admin-related backend calls: login, logout,
 * dashboard stats, manage users, manage resumes. Used by
 * AdminAuthContext.jsx and the admin/*.jsx pages.
 * ============================================================
 */

import axiosInstance from './axiosInstance.js';

/**
 * Logs in as admin.
 * @param {{email: string, password: string}} credentials
 */
export const loginAdmin = async (credentials) => {
    const response = await axiosInstance.post('/api/admin/login', credentials);
    return response.data;
};

/**
 * Logs out the currently logged-in admin.
 */
export const logoutAdmin = async () => {
    const response = await axiosInstance.post('/api/admin/logout');
    return response.data;
};

/**
 * Fetches platform-wide dashboard stats (total users, resumes, etc.)
 */
export const getAdminDashboardStats = async () => {
    const response = await axiosInstance.get('/api/admin/dashboard');
    return response.data;
};

/**
 * Fetches all registered users with their resume counts.
 */
export const getAllUsers = async () => {
    const response = await axiosInstance.get('/api/admin/users');
    return response.data;
};

/**
 * Deletes a user (and cascades to delete their resumes on the backend).
 * @param {string} userId
 */
export const deleteUser = async (userId) => {
    const response = await axiosInstance.delete(`/api/admin/users/${userId}`);
    return response.data;
};

/**
 * Fetches all resumes platform-wide, with optional search.
 * @param {string} searchQuery - Optional search term (name/email/resume name)
 */
export const getAllResumes = async (searchQuery = '') => {
    const url = searchQuery
        ? `/api/admin/resumes?search=${encodeURIComponent(searchQuery)}`
        : '/api/admin/resumes';
    const response = await axiosInstance.get(url);
    return response.data;
};

/**
 * Deletes a resume (admin action).
 * @param {string} resumeId
 */
export const deleteResumeAdmin = async (resumeId) => {
    const response = await axiosInstance.delete(`/api/admin/resumes/${resumeId}`);
    return response.data;
};
/**
 * Checks whether the admin cookie is still valid.
 */
export const getAdminMe = async () => {
    const response = await axiosInstance.get('/api/admin/me');
    return response.data;
};

export const getAdminModuleRecords = async (type) => {
    const response = await axiosInstance.get('/api/admin/activity', { params: { type } });
    return response.data;
};

export const deleteAdminRecruiterJob = async (jobId) => {
    const response = await axiosInstance.delete(`/api/admin/recruiter-jobs/${jobId}`);
    return response.data;
};