// GamerBase Persistent Watchlist & Backlog Store (Guest + Authenticated Cloud Sync)
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { gamesApi } from '../services/apiServices';
import { Game } from '../types';

export type WatchlistStatus = 'plan_to_play' | 'playing' | 'completed' | 'favorite';

export interface WatchlistEntry {
  game: Game;
  status: WatchlistStatus;
  addedAt: string;
}

const STORAGE_KEY_WATCHLIST = '@gamerbase_watchlist_v1';

interface WatchlistState {
  items: WatchlistEntry[];
  isSyncing: boolean;
  restoreWatchlist: (isAuthenticated: boolean) => Promise<void>;
  toggleWatchlist: (
    game: Game,
    isAuthenticated: boolean,
    status?: WatchlistStatus
  ) => Promise<boolean>;
  updateStatus: (
    slug: string,
    status: WatchlistStatus,
    isAuthenticated: boolean
  ) => Promise<void>;
  removeItem: (slug: string, isAuthenticated: boolean) => Promise<void>;
  isInWatchlist: (slug?: string | null) => boolean;
  getEntry: (slug?: string | null) => WatchlistEntry | undefined;
}

function normalizeStatus(status?: string | null): WatchlistStatus {
  if (status === 'playing' || status === 'completed' || status === 'favorite') {
    return status;
  }
  return 'plan_to_play';
}

async function persistLocally(items: WatchlistEntry[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_WATCHLIST, JSON.stringify(items));
  } catch {}
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  items: [],
  isSyncing: false,

  restoreWatchlist: async (isAuthenticated: boolean) => {
    set({ isSyncing: true });
    try {
      const storedRaw = await AsyncStorage.getItem(STORAGE_KEY_WATCHLIST);
      if (storedRaw) {
        const parsed = JSON.parse(storedRaw);
        if (Array.isArray(parsed)) {
          set({ items: parsed });
        }
      }

      if (isAuthenticated) {
        const cloudItems = await gamesApi.getMyWatchlist();
        const mapped: WatchlistEntry[] = cloudItems.map((entry) => ({
          game: entry.game,
          status: normalizeStatus(entry.status),
          addedAt: entry.updatedAt || new Date().toISOString(),
        }));
        const current = get().items;
        const cloudSlugs = new Set(mapped.map((m) => m.game.slug));
        const merged = [
          ...mapped,
          ...current.filter((c) => !cloudSlugs.has(c.game.slug)),
        ];
        set({ items: merged });
        await persistLocally(merged);
      }
    } catch {
      // Fallback safely to local AsyncStorage items
    } finally {
      set({ isSyncing: false });
    }
  },

  toggleWatchlist: async (game, isAuthenticated, status = 'plan_to_play') => {
    const slug = game.slug;
    const existing = get().items.find((i) => i.game.slug === slug);

    if (existing) {
      const nextItems = get().items.filter((i) => i.game.slug !== slug);
      set({ items: nextItems });
      await persistLocally(nextItems);
      if (isAuthenticated) {
        gamesApi.removeWatchlist(game.slug || game.id).catch(() => {});
      }
      return false;
    }

    const newEntry: WatchlistEntry = {
      game,
      status,
      addedAt: new Date().toISOString(),
    };
    const nextItems = [newEntry, ...get().items];
    set({ items: nextItems });
    await persistLocally(nextItems);
    if (isAuthenticated) {
      gamesApi.setWatchlist(game.slug || game.id, status).catch(() => {});
    }
    return true;
  },

  updateStatus: async (slug, status, isAuthenticated) => {
    const existing = get().items.find((i) => i.game.slug === slug);
    if (!existing) return;

    const nextItems = get().items.map((item) =>
      item.game.slug === slug ? { ...item, status } : item
    );
    set({ items: nextItems });
    await persistLocally(nextItems);
    if (isAuthenticated) {
      gamesApi.setWatchlist(existing.game.slug || existing.game.id, status).catch(() => {});
    }
  },

  removeItem: async (slug, isAuthenticated) => {
    const existing = get().items.find((i) => i.game.slug === slug);
    const nextItems = get().items.filter((i) => i.game.slug !== slug);
    set({ items: nextItems });
    await persistLocally(nextItems);
    if (isAuthenticated && existing) {
      gamesApi.removeWatchlist(existing.game.slug || existing.game.id).catch(() => {});
    }
  },

  isInWatchlist: (slug) => {
    if (!slug) return false;
    return get().items.some((i) => i.game.slug === slug);
  },

  getEntry: (slug) => {
    if (!slug) return undefined;
    return get().items.find((i) => i.game.slug === slug);
  },
}));
