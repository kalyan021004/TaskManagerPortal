import { create } from "zustand";
import { createBoard, joinBoard, getFullBoard } from "../api/boardApi";

export const useBoardStore = create((set) => ({
  currentBoard: null,
  loading: false,

  createBoardAction: async (name) => {
    const res = await createBoard(name);
    set({ currentBoard: res.data });
    return res.data;
  },

  joinBoardAction: async (key) => {
    const res = await joinBoard(key);
    set({ currentBoard: res.data });
    return res.data;
  },

  fetchBoard: async (boardId) => {
    const res = await getFullBoard(boardId);
    set({ currentBoard: res.data });
    return res.data;
  },
}));
