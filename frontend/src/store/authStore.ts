import { create } from 'zustand';
import type { AuthState } from '../types';

const TOKEN_KEY = 'propsearch_token';
const IS_ADMIN_KEY = 'propsearch_is_admin';

// Read persisted values from localStorage on startup
const storedToken = localStorage.getItem(TOKEN_KEY);
const storedIsAdmin = localStorage.getItem(IS_ADMIN_KEY) === 'true';

export const useAuthStore = create<AuthState>((set) => ({
  token: storedToken,
  isAdmin: storedIsAdmin,

  setAuth: (token, isAdmin) => {
    // Persist to localStorage
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(IS_ADMIN_KEY, String(isAdmin));
    set({ token, isAdmin });
  },

  logout: () => {
    // Remove from localStorage
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(IS_ADMIN_KEY);
    set({ token: null, isAdmin: false });
  },
}));
