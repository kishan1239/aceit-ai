import axiosInstance from './axiosInstance.js';

export const listOpenJobs = async () => (await axiosInstance.get('/api/placement/recruiter/jobs')).data;
export const listMyPostedJobs = async () => (await axiosInstance.get('/api/placement/recruiter/mine')).data;
export const createRecruiterJob = async (payload) => (await axiosInstance.post('/api/placement/recruiter/jobs', payload)).data;
export const updateRecruiterJobStatus = async (id, status) => (await axiosInstance.patch(`/api/placement/recruiter/jobs/${id}/status`, { status })).data;
export const deleteRecruiterJob = async (id) => (await axiosInstance.delete(`/api/placement/recruiter/jobs/${id}`)).data;
export const applyToRecruiterJob = async (id, payload) => (await axiosInstance.post(`/api/placement/recruiter/jobs/${id}/apply`, payload)).data;
export const updateApplicantStatus = async (jobId, appId, payload) =>
    (await axiosInstance.patch(`/api/placement/recruiter/jobs/${jobId}/applicants/${appId}`, payload)).data;
