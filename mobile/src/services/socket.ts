// GamerBase Real-Time Socket.IO Service
// Powers Squad Finder lobby synchronization & Discord/Telegram-style room chat

import { io, Socket } from 'socket.io-client';
import { getCurrentApiBaseUrl } from '../api/client';
import { ChatMessage, SquadRoom } from '../types';

let socketInstance: Socket | null = null;

export function getSocketHost(): string {
  const apiUrl = getCurrentApiBaseUrl();
  try {
    const urlObj = new URL(apiUrl);
    return `${urlObj.protocol}//${urlObj.host}`;
  } catch {
    return 'http://localhost:3333';
  }
}

export function initSocket(): Socket {
  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  const host = getSocketHost();
  socketInstance = io(host, {
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
  });

  socketInstance.on('connect', () => {
    console.log('[GamerBase Socket] Connected to host:', host);
  });

  socketInstance.on('disconnect', (reason) => {
    console.log('[GamerBase Socket] Disconnected:', reason);
  });

  socketInstance.on('connect_error', (error) => {
    console.warn('[GamerBase Socket] Connection error:', error.message);
  });

  return socketInstance;
}

export function joinRoomSocket(
  roomId: string | number,
  callbacks: {
    onMessage?: (message: ChatMessage) => void;
    onRoomUpdated?: (room: Partial<SquadRoom>) => void;
    onSlotClaimed?: (slot: any) => void;
  }
): () => void {
  const socket = initSocket();
  const roomChannel = `squad_room_${roomId}`;

  socket.emit('join_room', { roomId, channel: roomChannel });

  if (callbacks.onMessage) {
    socket.on(`room:${roomId}:message`, callbacks.onMessage);
    socket.on('squad:chat_message', (payload) => {
      if (String(payload.roomId) === String(roomId)) {
        callbacks.onMessage?.(payload);
      }
    });
  }

  if (callbacks.onRoomUpdated) {
    socket.on(`room:${roomId}:update`, callbacks.onRoomUpdated);
  }

  if (callbacks.onSlotClaimed) {
    socket.on(`room:${roomId}:slot_claimed`, callbacks.onSlotClaimed);
  }

  // Return unsubscribe cleanup function
  return () => {
    socket.emit('leave_room', { roomId, channel: roomChannel });
    socket.off(`room:${roomId}:message`);
    socket.off('squad:chat_message');
    socket.off(`room:${roomId}:update`);
    socket.off(`room:${roomId}:slot_claimed`);
  };
}

export function emitRoomMessage(payload: Partial<ChatMessage> & {
  roomId: string | number;
  senderName: string;
  role: 'LEADER' | 'SQUADMATE' | 'SYSTEM';
  message: string;
}): void {
  const socket = initSocket();
  socket.emit('squad:send_message', payload);
}

export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
