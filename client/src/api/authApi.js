/**
 * ============================================================
 * AceIt.AI - Auth API Calls
 * ============================================================
 * Wraps all authentication-related backend calls (register,
 * login, logout, fetch current user). Used by AuthContext.jsx
 * and the Login/Register pages.
 * ============================================================
 */

import axiosInstance from './axiosInstance.js';

/**
 * Registers a new user account.
 * @param {{name: string, email: string, password: string, confirmPassword: string}} formData
 */
export const registerUser = async (formData) => {
    const response = await axiosInstance.post('/api/auth/register', formData);
    return response.data;
};

/**
 * Logs in an existing user.
 * @param {{email: string, password: string}} credentials
 */
export const loginUser = async (credentials) => {
    const response = await axiosInstance.post('/api/auth/login', credentials);
    return response.data;
};

/**
 * Logs out the currently logged-in user.
 */
export const logoutUser = async () => {
    const response = await axiosInstance.post('/api/auth/logout');
    return response.data;
};

/**
 * Fetches the currently logged-in user's data.
 * Used on app load to check if a valid session/cookie exists.
 */
export const getCurrentUser = async () => {
    const response = await axiosInstance.get('/api/auth/me');
    return response.data;
};