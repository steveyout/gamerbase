// GamerBase Auth Store (Zustand)
// Supports Bearer token authentication with Guest Mode browsing & Auth Gate for authenticated actions

import { create } from 'zustand';
import { User, RigProfile } from '../types';
import { authApi, profileApi } from '../services/apiServices';
import { setAuthToken, getAuthToken, initializeApiClient } from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  user: User | null;
  guestGamertag: string;
  guestDiscordTag: string;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Global Auth Gate Modal state
  authModalVisible: boolean;
  authPromptReason: string | null;
  pendingAuthAction: (() => void) | null;

  // Actions
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setGuestCredentials: (gamertag: string, discordTag?: string) => Promise<void>;
  updateRigProfile: (rig: RigProfile) => Promise<void>;
  refreshMe: () => Promise<void>;

  // Auth Gate helpers
  openAuthModal: (reason?: string, onAuthenticated?: () => void) => void;
  closeAuthModal: () => void;
  requireAuth: (reason: string, action: () => void) => boolean;
}

const STORAGE_KEY_GUEST_TAG = '@gamerbase_guest_tag';
const STORAGE_KEY_GUEST_DISCORD = '@gamerbase_guest_discord';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  guestGamertag: 'Gamer_' + Math.floor(1000 + Math.random() * 9000),
  guestDiscordTag: '',
  isAuthenticated: false,
  isLoading: true,
  error: null,

  authModalVisible: false,
  authPromptReason: null,
  pendingAuthAction: null,

  initializeAuth: async () => {
    try {
      set({ isLoading: true, error: null });
      await initializeApiClient();

      // Restore guest credentials
      const savedTag = await AsyncStorage.getItem(STORAGE_KEY_GUEST_TAG);
      const savedDiscord = await AsyncStorage.getItem(STORAGE_KEY_GUEST_DISCORD);
      if (savedTag) {
        set({ guestGamertag: savedTag });
      }
      if (savedDiscord) {
        set({ guestDiscordTag: savedDiscord });
      }

      // Check for active token
      const token = await getAuthToken();
      if (token) {
        try {
          const user = await authApi.me();
          set({ user, isAuthenticated: true });
        } catch {
          // Token invalid or expired, fallback silently to guest mode
          await setAuthToken(null);
          set({ user: null, isAuthenticated: false });
        }
      }
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      const res = await authApi.login({ email, password });
      await setAuthToken(res.token);
      const callback = get().pendingAuthAction;
      set({
        user: res.user,
        isAuthenticated: true,
        error: null,
        authModalVisible: false,
        authPromptReason: null,
        pendingAuthAction: null,
      });
      if (callback) {
        setTimeout(() => callback(), 150);
      }
    } catch (e: any) {
      set({ error: e.message });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (username, email, password) => {
    try {
      set({ isLoading: true, error: null });
      const res = await authApi.register({ username, email, password });
      await setAuthToken(res.token);
      const callback = get().pendingAuthAction;
      set({
        user: res.user,
        isAuthenticated: true,
        error: null,
        authModalVisible: false,
        authPromptReason: null,
        pendingAuthAction: null,
      });
      if (callback) {
        setTimeout(() => callback(), 150);
      }
    } catch (e: any) {
      set({ error: e.message });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authApi.logout().catch(() => {});
    } finally {
      await setAuthToken(null);
      set({ user: null, isAuthenticated: false });
    }
  },

  setGuestCredentials: async (gamertag, discordTag = '') => {
    set({ guestGamertag: gamertag, guestDiscordTag: discordTag });
    await AsyncStorage.setItem(STORAGE_KEY_GUEST_TAG, gamertag);
    await AsyncStorage.setItem(STORAGE_KEY_GUEST_DISCORD, discordTag);
  },

  refreshMe: async () => {
    try {
      const user = await authApi.me();
      set({ user, isAuthenticated: true });
    } catch {}
  },

  updateRigProfile: async (rig: RigProfile) => {
    try {
      const updated = await profileApi.updateRigProfile(rig);
      const currentUser = get().user;
      if (currentUser) {
        set({ user: { ...currentUser, rigProfile: updated } });
      }
    } catch (e: any) {
      set({ error: e.message });
      throw e;
    }
  },

  openAuthModal: (reason, onAuthenticated) => {
    set({
      authModalVisible: true,
      authPromptReason: reason || null,
      pendingAuthAction: onAuthenticated || null,
    });
  },

  closeAuthModal: () => {
    set({
      authModalVisible: false,
      authPromptReason: null,
      pendingAuthAction: null,
    });
  },

  requireAuth: (reason, action) => {
    if (get().isAuthenticated) {
      action();
      return true;
    }
    set({
      authModalVisible: true,
      authPromptReason: reason,
      pendingAuthAction: action,
    });
    return false;
  },
}));
