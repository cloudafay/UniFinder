import { create } from 'zustand';
import { tokenStorage } from '../lib/secureStorage';

export interface AuthSessionUser {
  id: string;
  email: string;
  universityShortName?: string;
}

interface AuthState {
  isHydrated: boolean;
  isAuthenticated: boolean;
  user: AuthSessionUser | null;
  hydrate: () => Promise<void>;
  setSession: (user: AuthSessionUser, accessToken: string, refreshToken: string) => Promise<void>;
  enterDemoPreview: () => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isHydrated: false,
  isAuthenticated: false,
  user: null,

  hydrate: async () => {
    const { accessToken } = await tokenStorage.getTokens();
    set({
      isHydrated: true,
      isAuthenticated: Boolean(accessToken),
    });
  },

  setSession: async (user, accessToken, refreshToken) => {
    await tokenStorage.setTokens(accessToken, refreshToken);
    set({ user, isAuthenticated: true, isHydrated: true });
  },

  enterDemoPreview: () => {
    set({
      isHydrated: true,
      isAuthenticated: true,
      user: {
        id: 'preview-student',
        email: 'ogrenci@itu.edu.tr',
        universityShortName: 'İTÜ',
      },
    });
  },

  logout: async () => {
    await tokenStorage.clearTokens();
    set({ user: null, isAuthenticated: false });
  },
}));
