import axios from "./axiosInstance";

export const createBoard = (name) =>
  axios.post("/boards/create", { name });

export const joinBoard = (key) =>
  axios.post("/boards/join", { key });

export const getFullBoard = (boardId) =>
  axios.get(`/boards/${boardId}/full`);
