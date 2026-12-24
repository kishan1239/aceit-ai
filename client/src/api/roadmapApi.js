import axiosInstance from './axiosInstance.js';

export const listRoadmaps = async () => (await axiosInstance.get('/api/career/roadmap')).data;
export const generateRoadmap = async (payload) => (await axiosInstance.post('/api/career/roadmap/generate', payload)).data;
export const getRoadmapById = async (id) => (await axiosInstance.get(`/api/career/roadmap/${id}`)).data;
export const toggleRoadmapTask = async (id, weekIndex, taskIndex, completed) =>
    (await axiosInstance.patch(`/api/career/roadmap/${id}/tasks`, { weekIndex, taskIndex, completed })).data;
export const deleteRoadmap = async (id) => (await axiosInstance.delete(`/api/career/roadmap/${id}`)).data;
