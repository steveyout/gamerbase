import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY_MODERATION = '@gamerbase_moderation';

export interface ModerationState {
  blockedUsers: string[];
  reportedKeys: string[];
  isHydrated: boolean;
  hydrateModeration: () => Promise<void>;
  blockUser: (identifier: string) => Promise<void>;
  unblockUser: (identifier: string) => Promise<void>;
  reportContent: (
    targetType: 'post' | 'review' | 'comment',
    targetId: string | number,
    reason: string
  ) => Promise<void>;
}

const persistModeration = async (blockedUsers: string[], reportedKeys: string[]) => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY_MODERATION,
      JSON.stringify({ blockedUsers, reportedKeys })
    );
  } catch {}
};

export const useModerationStore = create<ModerationState>((set, get) => ({
  blockedUsers: [],
  reportedKeys: [],
  isHydrated: false,

  hydrateModeration: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY_MODERATION);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({
          blockedUsers: Array.isArray(parsed.blockedUsers) ? parsed.blockedUsers : [],
          reportedKeys: Array.isArray(parsed.reportedKeys) ? parsed.reportedKeys : [],
          isHydrated: true,
        });
        return;
      }
    } catch {}
    set({ isHydrated: true });
  },

  blockUser: async (identifier: string) => {
    const clean = (identifier || '').trim().toLowerCase();
    if (!clean) return;
    const prev = get().blockedUsers;
    if (prev.includes(clean)) return;
    const next = [...prev, clean];
    set({ blockedUsers: next });
    await persistModeration(next, get().reportedKeys);
  },

  unblockUser: async (identifier: string) => {
    const clean = (identifier || '').trim().toLowerCase();
    const next = get().blockedUsers.filter((u) => u !== clean);
    set({ blockedUsers: next });
    await persistModeration(next, get().reportedKeys);
  },

  reportContent: async (targetType, targetId, _reason) => {
    const key = `${targetType}:${targetId}`;
    const prev = get().reportedKeys;
    const next = prev.includes(key) ? prev : [...prev, key];
    set({ reportedKeys: next });
    await persistModeration(get().blockedUsers, next);
  },
}));
