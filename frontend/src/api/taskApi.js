import axios from "./axiosInstance";

export const createTask = (boardId, payload) =>
  axios.post(`/tasks/board/${boardId}`, payload);

export const updateTask = (taskId, payload) =>
  axios.put(`/tasks/${taskId}`, payload);

export const deleteTask = (taskId) =>
  axios.delete(`/tasks/${taskId}`);

export const moveTask = (payload) =>
  axios.post(`/tasks/move`, payload);
