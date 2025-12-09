import { create } from "zustand";
import { loginUser, registerUser, getProfile } from "../api/authApi";

export const useAuthStore = create((set) => ({
  user: null,
  loading: false,

  login: async (data) => {
    set({ loading: true });
    const res = await loginUser(data);
    localStorage.setItem("token", res.data.token);
    set({ user: res.data.user, loading: false });
  },

  register: async (data) => {
    set({ loading: true });
    const res = await registerUser(data);
    localStorage.setItem("token", res.data.token);
    set({ user: res.data.user, loading: false });
  },

  fetchProfile: async () => {
    set({ loading: true });
    const res = await getProfile();
    set({ user: res.data.user, loading: false });
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null });
  },
}));
