/**
 * GramConnect — Auth Store (Zustand)
 * Manages: user, token, isAuthenticated, login, logout, rehydrate
 * Persists token + user to localStorage for page refresh survival.
 */

import { create } from 'zustand';
import { TOKEN_KEY, USER_KEY } from '@constants';
import authService from '@services/authService';
import toast from 'react-hot-toast';

export const useAuthStore = create((set, get) => ({
  user            : null,
  token           : null,
  isAuthenticated : false,
  isLoading       : false,

  // ── Rehydrate from localStorage on app boot ──────────────────
  rehydrate: () => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const user  = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (token && user) {
        set({ token, user, isAuthenticated: true });
      }
    } catch {
      // Malformed data — clear it
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },

  // ── Login ────────────────────────────────────────────────────
  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const res = await authService.login(credentials);
      const { token, user } = res.data;

      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));

      set({ token, user, isAuthenticated: true, isLoading: false });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      return { success: true, user };
    } catch (err) {
      set({ isLoading: false });
      return { success: false, message: err.message };
    }
  },

  // ── Register ─────────────────────────────────────────────────
  register: async (formData) => {
    set({ isLoading: true });
    try {
      const res = await authService.register(formData);
      set({ isLoading: false });
      return { success: true, message: res.message };
    } catch (err) {
      set({ isLoading: false });
      return { success: false, message: err.message, errors: err.errors };
    }
  },

  // ── Logout ───────────────────────────────────────────────────
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    set({ token: null, user: null, isAuthenticated: false });
    // Socket disconnect handled in useSocket hook
  },

  // ── Refresh user profile ─────────────────────────────────────
  refreshUser: async () => {
    try {
      const res = await authService.getMe();
      const user = res.data.user;
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      set({ user });
    } catch {
      // If this fails, token is likely invalid — logout
      get().logout();
    }
  },

  // ── Update user in store (after profile edit) ────────────────
  setUser: (updatedUser) => {
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },

  // ── Selectors ────────────────────────────────────────────────
  isSuperAdmin   : () => get().user?.role === 'super_admin',
  isVillageAdmin : () => get().user?.role === 'village_admin',
  isAdmin        : () => ['village_admin', 'super_admin'].includes(get().user?.role),
}));
