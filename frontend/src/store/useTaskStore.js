import { create } from "zustand";
import { moveTask } from "../api/taskApi";

export const useTaskStore = create((set, get) => ({
  moveTaskAction: async (payload) => {
    const res = await moveTask(payload);
    return res.data;
  },
}));
