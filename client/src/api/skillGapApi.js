import axiosInstance from './axiosInstance.js';

export const listSkillGapReports = async () => (await axiosInstance.get('/api/career/skill-gap')).data;
export const analyzeSkillGap = async (payload) => (await axiosInstance.post('/api/career/skill-gap/analyze', payload)).data;
export const getSkillGapReportById = async (id) => (await axiosInstance.get(`/api/career/skill-gap/${id}`)).data;
export const deleteSkillGapReport = async (id) => (await axiosInstance.delete(`/api/career/skill-gap/${id}`)).data;
