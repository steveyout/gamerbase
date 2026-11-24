import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import { AppNotification } from '../types';
import { profileApi } from '../services/apiServices';
import { getCurrentApiBaseUrl } from '../api/client';
import {
  initNotificationSoundPreference,
  isNotificationSoundEnabled,
  playNotificationSound,
  setNotificationSoundEnabled,
} from '../utils/notificationSound';

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  soundEnabled: boolean;
  liveToast: AppNotification | null;
  isLoading: boolean;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  fetchNotifications: (silent?: boolean) => Promise<void>;
  markAsRead: (id: number | string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  toggleSound: () => Promise<void>;
  dismissToast: () => void;
  startRealtimeListener: (userId?: number | null) => void;
}

let activeSocket: Socket | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let toastTimeout: ReturnType<typeof setTimeout> | null = null;
const seenIds = new Set<string>();
let initialLoadCompleted = false;

const RESTRICTED_ALERT_REGEX = /crack|repack|bypass|pirat|denuvo|scene[- ]?release/i;

function isPolicyCompliantNotification(item: { type?: any; title?: any; message?: any }): boolean {
  const combined = `${String(item?.type || '')} ${String(item?.title || '')} ${String(item?.message || '')}`;
  return !RESTRICTED_ALERT_REGEX.test(combined);
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  soundEnabled: true,
  liveToast: null,
  isLoading: false,
  isDrawerOpen: false,
  setDrawerOpen: (open: boolean) => set({ isDrawerOpen: open }),

  fetchNotifications: async (silent = false) => {
    if (!silent) set({ isLoading: true });
    try {
      const list = await profileApi.getNotifications();
      // Filter out any restricted alerts for Google Play compliance
      const compliantList = list.filter((n) => isPolicyCompliantNotification(n));

      let newestUnseen: AppNotification | null = null;
      for (const item of compliantList) {
        const key = String(item.id);
        if (!seenIds.has(key)) {
          seenIds.add(key);
          if (initialLoadCompleted && !newestUnseen) {
            newestUnseen = item;
          }
        }
      }
      initialLoadCompleted = true;

      const currentMap = new Map(get().notifications.map((n) => [String(n.id), n]));
      const merged = compliantList.map((n) => {
        const existing = currentMap.get(String(n.id));
        return existing ? { ...n, isRead: existing.isRead && n.isRead } : n;
      });

      const unreadCount = merged.filter((n) => !n.isRead).length;
      set({ notifications: merged, unreadCount, isLoading: false });

      if (newestUnseen) {
        playNotificationSound('alert');
        if (toastTimeout) clearTimeout(toastTimeout);
        set({ liveToast: newestUnseen });
        toastTimeout = setTimeout(() => {
          set({ liveToast: null });
        }, 6000);
      }
    } catch {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id) => {
    set((state) => {
      const updated = state.notifications.map((n) =>
        String(n.id) === String(id) ? { ...n, isRead: true } : n
      );
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.isRead).length,
      };
    });
    await profileApi.markNotificationRead(id);
  },

  markAllAsRead: async () => {
    const unread = get().notifications.filter((n) => !n.isRead);
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
    await Promise.allSettled(unread.map((n) => profileApi.markNotificationRead(n.id)));
  },

  toggleSound: async () => {
    const next = !get().soundEnabled;
    await setNotificationSoundEnabled(next);
    set({ soundEnabled: next });
    if (next) {
      playNotificationSound('alert');
    }
  },

  dismissToast: () => {
    if (toastTimeout) clearTimeout(toastTimeout);
    set({ liveToast: null });
  },

  startRealtimeListener: (userId) => {
    initNotificationSoundPreference().then((enabled) => {
      set({ soundEnabled: enabled });
    });

    get().fetchNotifications(false);

    if (!pollTimer) {
      pollTimer = setInterval(() => {
        get().fetchNotifications(true);
      }, 7000);
    }

    try {
      const socketBaseUrl = getCurrentApiBaseUrl().replace(/\/api\/v1\/?$/, '');
      if (activeSocket) {
        if (userId) {
          activeSocket.emit('authenticate_user', userId);
        }
        return;
      }

      activeSocket = io(socketBaseUrl, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 2000,
      });

      activeSocket.on('connect', () => {
        if (userId) {
          activeSocket?.emit('authenticate_user', userId);
        }
      });

      activeSocket.on('notification', (rawNotif: any) => {
        if (!rawNotif) return;
        if (!isPolicyCompliantNotification(rawNotif)) return;

        const idKey = String(rawNotif.id || `live-${Date.now()}`);
        if (seenIds.has(idKey)) return;
        seenIds.add(idKey);

        const newNotif: AppNotification = {
          id: rawNotif.id || Date.now(),
          userId: rawNotif.userId ?? null,
          type: rawNotif.type || 'system',
          title: rawNotif.title || 'Live Alert',
          message: rawNotif.message || '',
          link: rawNotif.link || null,
          isRead: false,
          createdAt: 'Just now',
        };

        set((state) => {
          const exists = state.notifications.some((n) => String(n.id) === String(newNotif.id));
          const updated = exists ? state.notifications : [newNotif, ...state.notifications];
          return {
            notifications: updated,
            unreadCount: updated.filter((n) => !n.isRead).length,
            liveToast: newNotif,
          };
        });

        playNotificationSound(rawNotif.type === 'rank_up' ? 'reward' : 'alert');

        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
          set({ liveToast: null });
        }, 6500);
      });
    } catch {}
  },
}));
