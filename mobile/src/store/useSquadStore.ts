// GamerBase Squad Finder Store (Zustand)
// 100% Live AdonisJS Backend API + Socket.IO Real-Time Integration

import { create } from 'zustand';
import { SquadRoom, ChatMessage, CallParticipant } from '../types';
import { squadsApi, PlaymateProfileItem } from '../services/apiServices';
import { joinRoomSocket, emitRoomMessage } from '../services/socket';

interface SquadState {
  rooms: SquadRoom[];
  playmates: PlaymateProfileItem[];
  activeRoom: SquadRoom | null;
  activeMessages: ChatMessage[];
  isLoadingRooms: boolean;
  isLoadingRoom: boolean;
  filterGame: string;
  filterRegion: string;
  filterMicOnly: boolean;
  error: string | null;

  // Video & Voice Calling State
  isCallActive: boolean;
  isVideoEnabled: boolean;
  isMicMuted: boolean;
  isSpeakerActive: boolean;
  callDurationSeconds: number;
  activeSpeaker: string | null;
  callParticipants: CallParticipant[];

  // Real-time cleanup listener
  unsubscribeSocket: (() => void) | null;

  // Actions
  fetchRooms: () => Promise<void>;
  fetchPlaymates: () => Promise<void>;
  setFilterGame: (game: string) => void;
  setFilterRegion: (region: string) => void;
  setFilterMicOnly: (mic: boolean) => void;

  enterRoom: (roomId: string | number) => Promise<void>;
  leaveCurrentRoom: () => void;

  claimSlot: (
    slotNumber: number,
    gamerTag: string,
    discordTag?: string
  ) => Promise<void>;
  releaseSlot: (slotNumber: number, gamerTag?: string) => Promise<void>;

  sendChatMessage: (text: string, senderName: string, role?: 'LEADER' | 'SQUADMATE' | 'SYSTEM') => Promise<void>;
  sendVoiceNote: (duration: string, senderName: string) => Promise<void>;
  sendQuickAction: (actionText: string, senderName: string) => Promise<void>;
  toggleMessageReaction: (messageId: string, emoji: string) => void;

  // Call actions
  startCall: (video?: boolean) => void;
  endCall: () => void;
  toggleMic: () => void;
  toggleVideo: () => void;
  toggleSpeaker: () => void;

  createSquadRoom: (data: Parameters<typeof squadsApi.createRoom>[0]) => Promise<SquadRoom>;
}

const INITIAL_PARTICIPANTS: CallParticipant[] = [
  {
    id: 101,
    name: 'Squad Host',
    avatarText: 'SH',
    role: 'LEADER',
    isSpeaking: true,
    isMuted: false,
    isVideoOn: true,
    pingMs: 18,
  },
  {
    id: 999,
    name: 'You (Operator)',
    avatarText: 'ME',
    role: 'SQUADMATE',
    isSpeaking: false,
    isMuted: false,
    isVideoOn: true,
    pingMs: 14,
  },
];

export const useSquadStore = create<SquadState>((set, get) => ({
  rooms: [],
  playmates: [],
  activeRoom: null,
  activeMessages: [],
  isLoadingRooms: true,
  isLoadingRoom: false,
  filterGame: 'ALL',
  filterRegion: 'GLOBAL',
  filterMicOnly: false,
  error: null,
  unsubscribeSocket: null,

  // Call initial state
  isCallActive: false,
  isVideoEnabled: true,
  isMicMuted: false,
  isSpeakerActive: true,
  callDurationSeconds: 164,
  activeSpeaker: 'Squad Host',
  callParticipants: INITIAL_PARTICIPANTS,

  fetchRooms: async () => {
    try {
      set({ isLoadingRooms: true, error: null });
      const { filterGame, filterRegion, filterMicOnly } = get();
      const params: any = {};
      if (filterGame && filterGame !== 'ALL') params.game = filterGame;
      if (filterRegion && filterRegion !== 'GLOBAL') params.region = filterRegion;
      if (filterMicOnly) params.mic = true;

      const [liveRooms, livePlaymates] = await Promise.all([
        squadsApi.listRooms(params),
        squadsApi.listPlaymates().catch(() => []),
      ]);
      set({
        rooms: liveRooms,
        playmates: livePlaymates,
        error: null,
      });
    } catch (e: any) {
      set({ error: e?.message || 'Failed to fetch live squad lobbies from server' });
    } finally {
      set({ isLoadingRooms: false });
    }
  },

  fetchPlaymates: async () => {
    try {
      const list = await squadsApi.listPlaymates();
      set({ playmates: list });
    } catch {}
  },

  setFilterGame: (game) => {
    set({ filterGame: game });
    get().fetchRooms();
  },

  setFilterRegion: (region) => {
    set({ filterRegion: region });
    get().fetchRooms();
  },

  setFilterMicOnly: (mic) => {
    set({ filterMicOnly: mic });
    get().fetchRooms();
  },

  enterRoom: async (roomId) => {
    const { unsubscribeSocket } = get();
    if (unsubscribeSocket) {
      unsubscribeSocket();
    }

    try {
      set({ isLoadingRoom: true, activeMessages: [], error: null });

      const room = await squadsApi.getRoom(roomId);
      if (room) {
        const dbMessages = room.messages && room.messages.length > 0 ? room.messages : [
          {
            id: 'sys-welcome',
            roomId: room.id,
            senderName: 'GamerBase Protocol',
            role: 'SYSTEM' as const,
            message: `Tactical Voice & Data channel synchronized for ${room.gameTitle}.`,
            type: 'SYSTEM_ALERT' as const,
            timestamp: 'Live',
          },
        ];

        // Build call participants from actual room members
        const filledMembers = room.slots.filter((s) => s.isFilled);
        const callParts: CallParticipant[] = filledMembers.map((s, idx) => ({
          id: s.userId || s.slotNumber,
          name: s.gamerTag || `Player ${s.slotNumber}`,
          avatarText: (s.gamerTag || 'P').slice(0, 2).toUpperCase(),
          role: s.role,
          isSpeaking: idx === 0,
          isMuted: false,
          isVideoOn: true,
          pingMs: 14 + idx * 6,
        }));

        set({
          activeRoom: room,
          activeMessages: dbMessages,
          callParticipants: callParts.length > 0 ? callParts : INITIAL_PARTICIPANTS,
        });

        const unsubscribe = joinRoomSocket(room.id, {
          onMessage: (msg) => {
            set((state) => {
              if (state.activeMessages.some((m) => m.id === msg.id)) return state;
              return { activeMessages: [...state.activeMessages, msg] };
            });
          },
          onRoomUpdated: (updated) => {
            set((state) => ({
              activeRoom: state.activeRoom ? { ...state.activeRoom, ...updated } : state.activeRoom,
            }));
          },
          onSlotClaimed: () => {
            // Re-fetch authoritative room state from backend
            squadsApi.getRoom(room.id).then((fresh) => {
              set({ activeRoom: fresh });
            }).catch(() => {});
          },
        });

        set({ unsubscribeSocket: unsubscribe });
      }
    } catch (e: any) {
      set({ error: e?.message || 'Unable to load squad room from backend' });
    } finally {
      set({ isLoadingRoom: false });
    }
  },

  leaveCurrentRoom: () => {
    const { unsubscribeSocket } = get();
    if (unsubscribeSocket) {
      unsubscribeSocket();
    }
    set({
      activeRoom: null,
      activeMessages: [],
      unsubscribeSocket: null,
      isCallActive: false,
    });
  },

  claimSlot: async (slotNumber, gamerTag, discordTag) => {
    const { activeRoom } = get();
    if (!activeRoom) return;

    await squadsApi.joinSlot(activeRoom.id, {
      slotNumber,
      gamerTag,
      discordTag,
    });

    // Fetch fresh room state with updated members & messages from PostgreSQL
    const freshRoom = await squadsApi.getRoom(activeRoom.id);
    set((state) => ({
      activeRoom: freshRoom,
      activeMessages: freshRoom.messages && freshRoom.messages.length > 0 ? freshRoom.messages : state.activeMessages,
      rooms: state.rooms.map((r) => (String(r.id) === String(freshRoom.id) ? freshRoom : r)),
    }));
  },

  releaseSlot: async (slotNumber, gamerTag) => {
    const { activeRoom } = get();
    if (!activeRoom) return;

    await squadsApi.leaveSlot(activeRoom.id, slotNumber, gamerTag);

    const freshRoom = await squadsApi.getRoom(activeRoom.id);
    set((state) => ({
      activeRoom: freshRoom,
      activeMessages: freshRoom.messages && freshRoom.messages.length > 0 ? freshRoom.messages : state.activeMessages,
      rooms: state.rooms.map((r) => (String(r.id) === String(freshRoom.id) ? freshRoom : r)),
    }));
  },

  sendChatMessage: async (text, senderName, role = 'SQUADMATE') => {
    const { activeRoom } = get();
    if (!activeRoom || !text.trim()) return;

    const savedMsg = await squadsApi.sendMessage(activeRoom.id, {
      message: text.trim(),
      guestName: senderName,
      inGameId: senderName,
    });

    set((state) => {
      if (state.activeMessages.some((m) => m.id === savedMsg.id)) return state;
      return {
        activeMessages: [...state.activeMessages, { ...savedMsg, role: savedMsg.role || role }],
      };
    });
  },

  sendVoiceNote: async (duration, senderName) => {
    const { activeRoom } = get();
    if (!activeRoom) return;

    const savedMsg = await squadsApi.sendMessage(activeRoom.id, {
      message: `🎙️ Tactical Voice Note (${duration})`,
      guestName: senderName,
    });

    const voiceMsg: ChatMessage = {
      ...savedMsg,
      type: 'VOICE_NOTE',
      voiceDuration: duration,
      reactions: [{ emoji: '🔥', count: 1, userReacted: true }],
    };

    emitRoomMessage(voiceMsg);
    set((state) => ({ activeMessages: [...state.activeMessages, voiceMsg] }));
  },

  sendQuickAction: async (actionText, senderName) => {
    const { activeRoom } = get();
    if (!activeRoom) return;

    const savedMsg = await squadsApi.sendMessage(activeRoom.id, {
      message: actionText,
      guestName: senderName,
    });

    const quickMsg: ChatMessage = {
      ...savedMsg,
      type: 'QUICK_ACTION',
    };

    set((state) => ({ activeMessages: [...state.activeMessages, quickMsg] }));
  },

  toggleMessageReaction: (messageId, emoji) => {
    set((state) => ({
      activeMessages: state.activeMessages.map((msg) => {
        if (msg.id !== messageId) return msg;
        const currentReactions = msg.reactions || [];
        const existing = currentReactions.find((r) => r.emoji === emoji);

        if (existing) {
          if (existing.userReacted) {
            const updated = currentReactions
              .map((r) => (r.emoji === emoji ? { ...r, count: r.count - 1, userReacted: false } : r))
              .filter((r) => r.count > 0);
            return { ...msg, reactions: updated };
          } else {
            const updated = currentReactions.map((r) =>
              r.emoji === emoji ? { ...r, count: r.count + 1, userReacted: true } : r
            );
            return { ...msg, reactions: updated };
          }
        } else {
          return {
            ...msg,
            reactions: [...currentReactions, { emoji, count: 1, userReacted: true }],
          };
        }
      }),
    }));
  },

  // Video / Audio Calling Controls
  startCall: (video = true) => {
    set({
      isCallActive: true,
      isVideoEnabled: video,
      isMicMuted: false,
    });
  },

  endCall: () => {
    set({
      isCallActive: false,
    });
  },

  toggleMic: () => {
    set((state) => ({ isMicMuted: !state.isMicMuted }));
  },

  toggleVideo: () => {
    set((state) => ({ isVideoEnabled: !state.isVideoEnabled }));
  },

  toggleSpeaker: () => {
    set((state) => ({ isSpeakerActive: !state.isSpeakerActive }));
  },

  createSquadRoom: async (data) => {
    const created = await squadsApi.createRoom(data);
    set((state) => ({ rooms: [created, ...state.rooms] }));
    return created;
  },
}));
