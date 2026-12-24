/**
 * ============================================================
 * AceIt.AI - Resume API Calls
 * ============================================================
 * Wraps all resume-related backend calls: upload, history,
 * single result, delete, and dashboard stats. Used by
 * UploadResume, ResumeResult, ResumeHistory, and Dashboard pages.
 * ============================================================
 */

import axiosInstance from './axiosInstance.js';

/**
 * Uploads a resume PDF + job description for AI analysis.
 * Uses multipart/form-data since a file is involved.
 *
 * @param {FormData} formData - Must contain 'resume_file' and 'job_description'
 */
export const uploadResume = async (formData) => {
    const response = await axiosInstance.post('/api/resume/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

/**
 * Fetches all resumes for the logged-in user (history list).
 */
export const getResumeHistory = async () => {
    const response = await axiosInstance.get('/api/resume/history');
    return response.data;
};

/**
 * Fetches a single resume's full analysis result by ID.
 * @param {string} resumeId
 */
export const getResumeById = async (resumeId) => {
    const response = await axiosInstance.get(`/api/resume/${resumeId}`);
    return response.data;
};

/**
 * Deletes a resume by ID.
 * @param {string} resumeId
 */
export const deleteResume = async (resumeId) => {
    const response = await axiosInstance.delete(`/api/resume/${resumeId}`);
    return response.data;
};

/**
 * Fetches dashboard stats (total resumes, avg score, best score, etc.)
 * for the logged-in user.
 */
export const getDashboardStats = async () => {
    const response = await axiosInstance.get('/api/resume/stats');
    return response.data;
};