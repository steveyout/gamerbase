'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, useTheme } from '@mui/material/styles';
import { io, Socket } from 'socket.io-client';

import { Iconify, FlagIcon } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { fRelativeOrDate, fTime } from 'src/utils/format-time';
import { playNotificationSound } from 'src/utils/notification-sound';
import { SquadRoom, SquadMember, SquadMessage } from './types';

// ----------------------------------------------------------------------

const QUICK_EMOJIS = ['🎮', '🔥', '👑', '🎯', '👍', '😂', '🚀', '💀', '🏆', 'GG', 'WP', 'GGWP', '👋', '💯', '❤️'];

const QUICK_PINGS = [
  { label: '🔥 Ready Up!', text: 'Ready to jump in! 🔥' },
  { label: '🎙️ Mic Check', text: 'Mic check - can everyone hear me? 🎙️' },
  { label: '🎮 Drop ID', text: 'Drop your in-game player ID / tag! 🎮' },
  { label: '🚀 Launching Match', text: 'Launching match now, accept invite! 🚀' },
  { label: '🛡️ Need 1 More', text: 'Need 1 more teammate to complete the squad! 🛡️' },
  { label: '🏆 GG WP!', text: 'Good game, well played team! 🏆' },
];

interface SquadRoomDetailModalProps {
  room: SquadRoom | null;
  open: boolean;
  onClose: () => void;
  onRoomUpdated?: (updatedRoom: SquadRoom) => void;
}

export function SquadRoomDetailModal({
  room: initialRoom,
  open,
  onClose,
  onRoomUpdated,
}: SquadRoomDetailModalProps) {
  const theme = useTheme();
  const { user, authenticated } = useAuthContext();

  const [room, setRoom] = useState<SquadRoom | null>(initialRoom);
  const [messages, setMessages] = useState<SquadMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [joiningSlot, setJoiningSlot] = useState(false);
  const [leavingSlot, setLeavingSlot] = useState(false);
  const [inGameIdInput, setInGameIdInput] = useState('');
  const [discordTagInput, setDiscordTagInput] = useState('');
  const [showJoinInputs, setShowJoinInputs] = useState(false);
  const [openClaimDialog, setOpenClaimDialog] = useState(false);
  const [guestNameInput, setGuestNameInput] = useState('');

  // Chat scroll & real chat state
  const [showScrollBottomBtn, setShowScrollBottomBtn] = useState(false);
  const [unreadWhileScrolled, setUnreadWhileScrolled] = useState(0);
  const [showEmojiBar, setShowEmojiBar] = useState(false);

  useEffect(() => {
    if (user?.fullName && !guestNameInput) {
      setGuestNameInput(user.fullName);
    } else if (typeof window !== 'undefined' && !guestNameInput) {
      const savedName = localStorage.getItem('gamerbase_guest_name');
      if (savedName) setGuestNameInput(savedName);
    }
    if (typeof window !== 'undefined' && !inGameIdInput) {
      const savedTag = localStorage.getItem('gamerbase_guest_tag');
      if (savedTag) setInGameIdInput(savedTag);
    }
  }, [user?.fullName]);

  const chatScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const isUserScrolledUpRef = useRef<boolean>(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const onRoomUpdatedRef = useRef(onRoomUpdated);
  onRoomUpdatedRef.current = onRoomUpdated;

  // Dedicated scroll-to-bottom helper that respects user position
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = chatScrollContainerRef.current;
    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior,
      });
      isUserScrolledUpRef.current = false;
      setShowScrollBottomBtn(false);
      setUnreadWhileScrolled(0);
    }
  }, []);

  // Track user scroll position: if scrolled up, do NOT auto-yank them down
  const handleChatScroll = useCallback(() => {
    const el = chatScrollContainerRef.current;
    if (!el) return;
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isUp = distanceToBottom > 60;
    isUserScrolledUpRef.current = isUp;
    setShowScrollBottomBtn(isUp);
    if (!isUp) {
      setUnreadWhileScrolled(0);
    }
  }, []);

  // Sync internal room state only when modal opens or initialRoom changes identity
  useEffect(() => {
    if (open && initialRoom) {
      setRoom(initialRoom);
      setMessages(initialRoom.messages || []);
      isUserScrolledUpRef.current = false;
      setShowScrollBottomBtn(false);
      setUnreadWhileScrolled(0);

      // Instant scroll to bottom on modal open
      const timer = setTimeout(() => {
        scrollToBottom('auto');
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [open, initialRoom?.id, scrollToBottom]);

  // Refresh room details from API when modal opens
  const refreshRoom = useCallback(async () => {
    if (!room?.id) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
    try {
      const res = await fetch(`${apiUrl}/squads/rooms/${room.id}`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setRoom(data);
        if (data.messages) setMessages(data.messages);
        if (onRoomUpdatedRef.current) onRoomUpdatedRef.current(data);
      }
    } catch {}
  }, [room?.id]);

  // Connect to Socket.IO and listen for room updates and chat
  useEffect(() => {
    if (!open || !room?.id) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333';
    const socket: Socket = io(socketUrl, { transports: ['websocket'] });
    socketRef.current = socket;

    // Join this specific squad room channel
    socket.emit('join_squad_room', room.id);

    // Listen for new messages
    socket.on('squad_message_received', (msg: SquadMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      playNotificationSound('post');

      // CRITICAL FIX: Only auto-scroll if the user hasn't scrolled up to read history!
      if (isUserScrolledUpRef.current) {
        setUnreadWhileScrolled((prev) => prev + 1);
      } else {
        setTimeout(() => scrollToBottom('smooth'), 50);
      }
    });

    // Listen for slot updates (joins, leaves, status changes)
    socket.on('squad_slot_updated', (data: any) => {
      setRoom((prev) => {
        if (!prev) return null;
        const updated = {
          ...prev,
          currentPlayers: data.currentPlayers !== undefined ? data.currentPlayers : prev.currentPlayers,
          maxPlayers: data.maxPlayers !== undefined ? data.maxPlayers : prev.maxPlayers,
          status: data.status || prev.status,
          roomCode: data.roomCode !== undefined ? data.roomCode : prev.roomCode,
          members: data.members || prev.members,
        };
        if (onRoomUpdatedRef.current) onRoomUpdatedRef.current(updated);
        return updated;
      });
    });

    return () => {
      socket.emit('leave_squad_room', room.id);
      socket.disconnect();
    };
  }, [open, room?.id, scrollToBottom]);

  // Fetch fresh room data upon initial opening
  useEffect(() => {
    if (!open || !room?.id) return;
    refreshRoom();
  }, [open, room?.id, refreshRoom]);

  if (!room) return null;

  const currentUserId = user?.id;
  const storedTag = typeof window !== 'undefined' ? localStorage.getItem('gamerbase_guest_tag') : null;
  const isUserInRoom =
    (!!currentUserId && !!room.members?.some((m) => m.userId === currentUserId)) ||
    (!!inGameIdInput.trim() && !!room.members?.some((m) => m.inGameId && m.inGameId.toLowerCase() === inGameIdInput.trim().toLowerCase())) ||
    (!!storedTag && !!room.members?.some((m) => m.inGameId && m.inGameId.toLowerCase() === storedTag.toLowerCase()));
  const isHost =
    !!currentUserId &&
    (room.creatorUserId === currentUserId ||
      room.members?.some((m) => m.userId === currentUserId && m.role === 'host'));
  const isFull = room.status === 'full' || (room.currentPlayers >= (room.maxPlayers || 4));
  const totalSlots = room.maxPlayers || 4;

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
    playNotificationSound('vote');
  };

  const handleInsertEmoji = (emoji: string) => {
    setMessageInput((prev) => prev + emoji);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageInput.trim() || sendingMessage) return;

    const content = messageInput.trim();
    setMessageInput('');
    setSendingMessage(true);

    isUserScrolledUpRef.current = false;
    setShowScrollBottomBtn(false);
    setUnreadWhileScrolled(0);
    setTimeout(() => scrollToBottom('smooth'), 60);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const activeGuestName =
        guestNameInput.trim() ||
        user?.fullName ||
        (typeof window !== 'undefined' ? localStorage.getItem('gamerbase_guest_name') : '') ||
        'GamerGuest';
      const activeTag =
        inGameIdInput.trim() ||
        (typeof window !== 'undefined' ? localStorage.getItem('gamerbase_guest_tag') : '') ||
        undefined;

      const res = await fetch(`${apiUrl}/squads/rooms/${room.id}/messages`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          content,
          guestName: !authenticated ? activeGuestName : undefined,
          inGameId: activeTag,
          discordTag: discordTagInput.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || err.error || 'Failed to send message');
      }
    } catch {
      toast.error('Network error sending message');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleJoinSlot = async () => {
    if (isFull) {
      toast.error('This squad lobby has reached maximum capacity! Joins are blocked.');
      return;
    }

    const gamertag = inGameIdInput.trim();
    if (!gamertag || gamertag.length < 2) {
      toast.error('In-Game ID / Gamertag is required to join a squad slot!');
      setOpenClaimDialog(true);
      return;
    }

    const guestName =
      guestNameInput.trim() ||
      user?.fullName ||
      (typeof window !== 'undefined' ? localStorage.getItem('gamerbase_guest_name') : '') ||
      'Playmate';

    setJoiningSlot(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${apiUrl}/squads/rooms/${room.id}/join`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          inGameId: gamertag || undefined,
          discordTag: discordTagInput.trim() || undefined,
          guestName: !authenticated ? guestName : undefined,
          micAvailable: true,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.success('Joined squad room! Exchange gamer IDs below.');
        playNotificationSound('reward');
        setShowJoinInputs(false);
        setOpenClaimDialog(false);
        if (gamertag && typeof window !== 'undefined') {
          localStorage.setItem('gamerbase_guest_tag', gamertag);
        }
        if (guestName && typeof window !== 'undefined') {
          localStorage.setItem('gamerbase_guest_name', guestName);
        }
        if (data.room) {
          setRoom(data.room);
          if (onRoomUpdatedRef.current) onRoomUpdatedRef.current(data.room);
        } else {
          refreshRoom();
        }
      } else {
        toast.error(data.error || data.message || 'Could not join squad (room may be full)');
        refreshRoom();
      }
    } catch {
      toast.error('Network error joining squad room');
    } finally {
      setJoiningSlot(false);
    }
  };

  const handleLeaveSlot = async () => {
    setLeavingSlot(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const activeTag =
        inGameIdInput.trim() ||
        (typeof window !== 'undefined' ? localStorage.getItem('gamerbase_guest_tag') : '') ||
        undefined;

      const res = await fetch(`${apiUrl}/squads/rooms/${room.id}/leave`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          inGameId: activeTag,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        toast.info('You have left the squad room.');
        if (typeof window !== 'undefined') {
          localStorage.removeItem('gamerbase_guest_tag');
        }
        if (data.room) {
          setRoom(data.room);
          if (onRoomUpdatedRef.current) onRoomUpdatedRef.current(data.room);
        } else {
          refreshRoom();
        }
      } else {
        toast.error(data.error || 'Failed to leave squad');
      }
    } catch {
      toast.error('Network error leaving squad room');
    } finally {
      setLeavingSlot(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${apiUrl}/squads/rooms/${room.id}/status`, {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        toast.success(`Squad status updated to ${status}`);
        refreshRoom();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Could not update squad status');
      }
    } catch {
      toast.error('Failed to update room status');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2.5,
          bgcolor: 'background.paper',
          backgroundImage: 'none',
          boxShadow: (t) => (t as any).customShadows?.dialog,
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Header */}
      <DialogTitle sx={{ p: 2.5, pb: 2 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2}>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
              <Chip
                size="small"
                label={room.gameName}
                color="primary"
                sx={{ fontWeight: 800, fontSize: '0.75rem' }}
              />
              <Chip
                size="small"
                label={room.platform}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
              />
              <Chip
                size="small"
                icon={
                  room.countryCode && room.countryCode !== 'GL' ? (
                    <FlagIcon code={room.countryCode} sx={{ width: 14, height: 14, borderRadius: '50%' }} />
                  ) : (
                    <Iconify icon="solar:global-bold" width={14} />
                  )
                }
                label={room.country}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
              />
              <Chip
                size="small"
                icon={<Iconify icon="solar:chat-round-dots-bold" width={14} />}
                label={room.language}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
              />
              {isFull && (
                <Chip
                  size="small"
                  label="LOBBY FULL"
                  color="error"
                  sx={{ height: 22, fontSize: '0.7rem', fontWeight: 900 }}
                />
              )}
            </Stack>

            <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.25, mt: 0.5 }}>
              {room.title}
            </Typography>

            {room.description && (
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {room.description}
              </Typography>
            )}
          </Box>

          <IconButton onClick={onClose} sx={{ color: 'text.secondary' }}>
            <Iconify icon="solar:close-circle-bold" width={24} />
          </IconButton>
        </Stack>

        {/* Room Details Bar: Code, Voice, Mic */}
        <Stack
          direction="row"
          alignItems="center"
          flexWrap="wrap"
          gap={1.5}
          sx={{
            mt: 2,
            p: 1.5,
            borderRadius: 1.5,
            bgcolor: (t) => alpha((t.palette.background as any).neutral, 0.6),
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Iconify icon="solar:users-group-two-rounded-bold" width={18} sx={{ color: 'primary.main' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Squad Slots: {room.currentPlayers} / {totalSlots}
            </Typography>
          </Stack>

          <Divider orientation="vertical" flexItem sx={{ height: 16, my: 'auto' }} />

          <Stack direction="row" alignItems="center" spacing={1}>
            <Iconify
              icon={room.micRequired ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'}
              width={18}
              sx={{ color: room.micRequired ? 'warning.main' : 'text.secondary' }}
            />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {room.micRequired ? 'Mic Required' : 'Mic Optional'} ({room.voiceChannel})
            </Typography>
          </Stack>

          {room.roomCode && (
            <>
              <Divider orientation="vertical" flexItem sx={{ height: 16, my: 'auto' }} />
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  TEAM CODE:
                </Typography>
                <Chip
                  size="small"
                  label={room.roomCode}
                  onClick={() => handleCopy(room.roomCode!, 'Room Code')}
                  icon={<Iconify icon="solar:copy-bold" width={14} />}
                  sx={{
                    fontWeight: 700,
                    bgcolor: (t) => alpha(t.palette.primary.main, 0.15),
                    color: 'primary.main',
                    cursor: 'pointer',
                  }}
                />
              </Stack>
            </>
          )}

          {isHost && (
            <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="outlined"
                color={room.status === 'open' ? 'warning' : 'success'}
                onClick={() => handleUpdateStatus(room.status === 'open' ? 'in_game' : 'open')}
                startIcon={<Iconify icon="solar:refresh-circle-bold" />}
                sx={{ height: 28, textTransform: 'none', fontSize: '0.75rem', fontWeight: 700 }}
              >
                Mark {room.status === 'open' ? 'In Game' : 'Open'}
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={() => handleUpdateStatus('closed')}
                sx={{ height: 28, textTransform: 'none', fontSize: '0.75rem' }}
              >
                Close Room
              </Button>
            </Box>
          )}
        </Stack>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5, overflowY: 'auto' }}>
        {/* Squad Members Roster */}
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: 'text.secondary' }}>
            CURRENT SQUAD ROSTER ({room.currentPlayers}/{totalSlots})
          </Typography>

          <Grid container spacing={1.5}>
            {Array.from({ length: totalSlots }).map((_, index) => {
              const member = room.members?.[index];

              if (member) {
                const isMemberHost = member.role === 'host' || member.userId === room.creatorUserId;
                return (
                  <Grid item xs={12} sm={6} key={member.id || index}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: isMemberHost ? alpha(theme.palette.warning.main, 0.06) : 'background.paper',
                        borderColor: isMemberHost
                          ? alpha(theme.palette.warning.main, 0.4)
                          : alpha(theme.palette.divider, 0.8),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
                        <Avatar
                          src={member.avatarUrl || undefined}
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: isMemberHost ? 'warning.main' : 'primary.main',
                            fontWeight: 700,
                          }}
                        >
                          {member.displayName?.charAt(0) || 'P'}
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" alignItems="center" spacing={0.75}>
                            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700 }}>
                              {member.displayName}
                            </Typography>
                            {isMemberHost ? (
                              <Chip
                                size="small"
                                icon={<Iconify icon="solar:crown-star-bold" width={11} sx={{ color: 'warning.main' }} />}
                                label="Leader"
                                sx={{
                                  height: 18,
                                  fontSize: '0.62rem',
                                  fontWeight: 800,
                                  bgcolor: alpha(theme.palette.warning.main, 0.15),
                                  color: 'warning.main',
                                }}
                              />
                            ) : (
                              <Chip
                                size="small"
                                icon={<Iconify icon="solar:shield-check-bold" width={11} sx={{ color: 'info.main' }} />}
                                label="Squadmate"
                                sx={{
                                  height: 18,
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  bgcolor: alpha(theme.palette.info.main, 0.12),
                                  color: 'info.main',
                                }}
                              />
                            )}
                          </Stack>

                          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                            {member.inGameId && (
                              <Tooltip title="Click to copy In-Game ID" arrow>
                                <Chip
                                  size="small"
                                  icon={<Iconify icon="solar:gamepad-bold" width={12} />}
                                  label={member.inGameId}
                                  onClick={() => handleCopy(member.inGameId!, 'In-Game ID')}
                                  sx={{
                                    height: 20,
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    color: 'primary.main',
                                  }}
                                />
                              </Tooltip>
                            )}

                            {member.discordTag && (
                              <Tooltip title="Click to copy Discord Tag" arrow>
                                <Chip
                                  size="small"
                                  icon={<Iconify icon="solar:chat-round-line-bold" width={12} />}
                                  label={member.discordTag}
                                  onClick={() => handleCopy(member.discordTag!, 'Discord Tag')}
                                  sx={{
                                    height: 20,
                                    fontSize: '0.68rem',
                                    cursor: 'pointer',
                                    bgcolor: alpha(theme.palette.secondary.main, 0.1),
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Stack>
                        </Box>
                      </Stack>

                      <Iconify
                        icon={member.micAvailable ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'}
                        width={18}
                        sx={{ color: member.micAvailable ? 'success.main' : 'text.disabled', flexShrink: 0 }}
                      />
                    </Paper>
                  </Grid>
                );
              }

              return (
                <Grid item xs={12} sm={6} key={`slot-${index}`}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      borderStyle: 'dashed',
                      borderColor: 'divider',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      bgcolor: alpha((theme.palette.background as any).neutral, 0.3),
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          border: '1.5px dashed',
                          borderColor: 'text.disabled',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'text.disabled',
                        }}
                      >
                        +
                      </Box>
                      <Box>
                        <Typography variant="subtitle2" sx={{ color: 'text.disabled', fontWeight: 600 }}>
                          Open Squad Slot #{index + 1}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                          Waiting for player
                        </Typography>
                      </Box>
                    </Stack>

                    {!isUserInRoom && !isFull && (
                      <Button
                        size="small"
                        variant={"soft" as any}
                        color="primary"
                        onClick={() => { setOpenClaimDialog(true); setShowJoinInputs(true); }}
                        sx={{ height: 28, textTransform: 'none', fontSize: '0.75rem', fontWeight: 700 }}
                      >
                        Claim Slot
                      </Button>
                    )}
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Box>

        {/* Join Prompt Inputs Form (if claiming slot) */}
        {showJoinInputs && !isUserInRoom && !isFull && (
          <Paper
            sx={{
              p: 2,
              borderRadius: 2,
              bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
              border: '1px solid',
              borderColor: 'primary.main',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1, color: 'primary.main' }}>
              Confirm Squad Slot Reservation
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
              Share your in-game player ID (PUBG ID, Steam, Riot ID) so squadmates can add you immediately.
            </Typography>

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="In-Game ID / Gamer Tag (e.g. PUBG ID, Steam)"
                  value={inGameIdInput}
                  onChange={(e) => setInGameIdInput(e.target.value)}
                  placeholder="e.g. 593849182 or PlayerOne"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Discord Tag (Optional)"
                  value={discordTagInput}
                  onChange={(e) => setDiscordTagInput(e.target.value)}
                  placeholder="e.g. @player_gg"
                />
              </Grid>
            </Grid>

            <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 1.5 }}>
              <Button size="small" color="inherit" onClick={() => setShowJoinInputs(false)}>
                Cancel
              </Button>
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={handleJoinSlot}
                disabled={joiningSlot || !inGameIdInput.trim()}
                sx={{ fontWeight: 700 }}
              >
                {joiningSlot ? 'Joining...' : 'Confirm & Join Squad'}
              </Button>
            </Stack>
          </Paper>
        )}

        {/* Realtime Squad Room Chat Section */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, position: 'relative' }}>
          {/* Channel Header Bar */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              mb: 1.25,
              pb: 1,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: 1,
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="solar:chat-round-line-bold" width={18} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: 0.5, lineHeight: 1.2 }}>
                  SQUAD LOBBY REALTIME CHAT
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
                  Live room communications & player ID coordination
                </Typography>
              </Box>
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              <Chip
                size="small"
                icon={
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      bgcolor: 'success.main',
                      boxShadow: '0 0 0 2px rgba(34, 197, 94, 0.25)',
                    }}
                  />
                }
                label="LIVE WEBSOCKET"
                variant="outlined"
                sx={{
                  height: 22,
                  fontSize: '0.65rem',
                  fontWeight: 800,
                  letterSpacing: 0.5,
                  borderColor: alpha(theme.palette.success.main, 0.4),
                  bgcolor: alpha(theme.palette.success.main, 0.04),
                }}
              />
            </Stack>
          </Stack>

          {/* Chat Messages Box */}
          <Box sx={{ position: 'relative' }}>
            <Paper
              ref={chatScrollContainerRef}
              onScroll={handleChatScroll}
              variant="outlined"
              sx={{
                p: 2,
                height: 310,
                overflowY: 'auto',
                borderRadius: 2.5,
                bgcolor: (t) =>
                  t.palette.mode === 'dark' ? alpha('#161C24', 0.85) : alpha((t.palette.background as any).neutral, 0.55),
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                position: 'relative',
                '&::-webkit-scrollbar': { width: 6 },
                '&::-webkit-scrollbar-thumb': {
                  bgcolor: alpha(theme.palette.text.disabled, 0.25),
                  borderRadius: 3,
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  bgcolor: alpha(theme.palette.text.disabled, 0.45),
                },
              }}
            >
              {/* Room Welcome Header Pill */}
              <Box sx={{ textAlign: 'center', my: 0.5 }}>
                <Chip
                  size="small"
                  icon={<Iconify icon="solar:lock-keyhole-bold" width={11} />}
                  label="Lobby Channel Active • Realtime WebSocket Connected"
                  sx={{
                    height: 20,
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    bgcolor: alpha(theme.palette.text.secondary, 0.08),
                    color: 'text.secondary',
                  }}
                />
              </Box>

              {messages.length === 0 ? (
                <Box sx={{ my: 'auto', textAlign: 'center', py: 4, color: 'text.secondary' }}>
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      mx: 'auto',
                      mb: 1.5,
                      borderRadius: '50%',
                      bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'primary.main',
                    }}
                  >
                    <Iconify icon="solar:chat-dots-bold-duotone" width={28} />
                  </Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    No messages yet
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', maxWidth: 300, display: 'block', mx: 'auto' }}>
                    Say hello to your squadmates, share custom match passwords, or coordinate your jump spot!
                  </Typography>
                </Box>
              ) : (
                messages.map((msg) => {
                  const isMe = Boolean(
                    (currentUserId && msg.userId === currentUserId) ||
                    (!msg.isSystem && inGameIdInput.trim() && msg.inGameId && msg.inGameId.toLowerCase() === inGameIdInput.trim().toLowerCase()) ||
                    (!msg.isSystem && storedTag && msg.inGameId && msg.inGameId.toLowerCase() === storedTag.toLowerCase())
                  );
                  const isHostMsg = msg.senderRole === 'host' || (!msg.senderRole && msg.userId === room.creatorUserId);

                  // System notification bubble
                  if (msg.isSystem || msg.senderRole === 'system') {
                    return (
                      <Box key={msg.id} sx={{ textAlign: 'center', my: 0.75 }}>
                        <Chip
                          size="small"
                          icon={<Iconify icon="solar:bell-bing-bold" width={12} sx={{ color: 'primary.main' }} />}
                          label={msg.content}
                          sx={{
                            height: 24,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            color: 'text.primary',
                            border: '1px solid',
                            borderColor: alpha(theme.palette.primary.main, 0.18),
                          }}
                        />
                      </Box>
                    );
                  }

                  // Outgoing message (isMe) - Sleek modern right-aligned chat bubble
                  if (isMe) {
                    return (
                      <Stack
                        key={msg.id}
                        direction="row"
                        spacing={1}
                        justifyContent="flex-end"
                        alignItems="flex-end"
                        sx={{ my: 0.25 }}
                      >
                        <Box
                          sx={{
                            maxWidth: { xs: '85%', sm: '75%' },
                            p: 1.5,
                            borderRadius: '18px 18px 4px 18px',
                            background: (t) =>
                              t.palette.mode === 'dark'
                                ? 'linear-gradient(135deg, #00A76F 0%, #007867 100%)'
                                : 'linear-gradient(135deg, #1877F2 0%, #0C53B7 100%)',
                            color: '#ffffff',
                            boxShadow: '0 3px 12px rgba(0,0,0,0.12)',
                          }}
                        >
                          {/* Sender Mini Header for You */}
                          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.72rem', color: '#ffffff' }}>
                              You
                            </Typography>

                            {isHostMsg ? (
                              <Chip
                                size="small"
                                icon={<Iconify icon="solar:crown-star-bold" width={11} sx={{ color: '#FEEA00' }} />}
                                label="Leader"
                                sx={{
                                  height: 16,
                                  fontSize: '0.58rem',
                                  fontWeight: 800,
                                  bgcolor: 'rgba(255, 255, 255, 0.22)',
                                  color: '#ffffff',
                                }}
                              />
                            ) : (
                              <Chip
                                size="small"
                                icon={<Iconify icon="solar:shield-check-bold" width={11} sx={{ color: '#ffffff' }} />}
                                label="Squadmate"
                                sx={{
                                  height: 16,
                                  fontSize: '0.58rem',
                                  fontWeight: 700,
                                  bgcolor: 'rgba(255, 255, 255, 0.18)',
                                  color: '#ffffff',
                                }}
                              />
                            )}

                            {msg.inGameId && (
                              <Tooltip title="Click to copy In-Game ID" arrow>
                                <Chip
                                  size="small"
                                  icon={<Iconify icon="solar:gamepad-bold" width={11} sx={{ color: '#ffffff' }} />}
                                  label={`ID: ${msg.inGameId}`}
                                  onClick={() => handleCopy(msg.inGameId!, 'In-Game ID')}
                                  sx={{
                                    height: 16,
                                    fontSize: '0.58rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    bgcolor: 'rgba(255, 255, 255, 0.22)',
                                    color: '#ffffff',
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Stack>

                          {/* Message Body */}
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '0.88rem',
                              lineHeight: 1.45,
                              wordBreak: 'break-word',
                              whiteSpace: 'pre-wrap',
                            }}
                          >
                            {msg.content}
                          </Typography>

                          {/* Message Footer: Time + Delivered Checkmark */}
                          <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.5} sx={{ mt: 0.5 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                fontSize: '0.65rem',
                                opacity: 0.85,
                              }}
                            >
                              {fTime(msg.createdAt) || fRelativeOrDate(msg.createdAt)}
                            </Typography>
                            <Iconify icon="solar:check-read-bold" width={13} sx={{ opacity: 0.85 }} />
                          </Stack>
                        </Box>
                      </Stack>
                    );
                  }

                  // Incoming message (!isMe) - Modern left-aligned chat bubble
                  return (
                    <Stack
                      key={msg.id}
                      direction="row"
                      spacing={1.25}
                      justifyContent="flex-start"
                      alignItems="flex-start"
                      sx={{ my: 0.25 }}
                    >
                      <Avatar
                        src={msg.senderAvatarUrl || undefined}
                        sx={{
                          width: 32,
                          height: 32,
                          mt: 0.25,
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          bgcolor: isHostMsg ? 'warning.main' : 'primary.main',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                          border: '2px solid',
                          borderColor: isHostMsg ? 'warning.main' : 'primary.main',
                        }}
                      >
                        {msg.senderName?.charAt(0) || 'U'}
                      </Avatar>

                      <Box
                        sx={{
                          maxWidth: { xs: '85%', sm: '75%' },
                          p: 1.5,
                          borderRadius: '18px 18px 18px 4px',
                          bgcolor: (t) => (t.palette.mode === 'dark' ? '#212B36' : '#FFFFFF'),
                          color: 'text.primary',
                          border: '1px solid',
                          borderColor: (t) => alpha(t.palette.divider, 0.7),
                          boxShadow: (t) => (t as any).customShadows?.card || '0 2px 8px rgba(0,0,0,0.06)',
                        }}
                      >
                        {/* Sender Header */}
                        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 800,
                              color: isHostMsg ? 'warning.main' : 'primary.main',
                              fontSize: '0.75rem',
                            }}
                          >
                            {msg.senderName}
                          </Typography>

                          {isHostMsg ? (
                            <Chip
                              size="small"
                              icon={<Iconify icon="solar:crown-star-bold" width={11} sx={{ color: 'warning.main' }} />}
                              label="Leader"
                              sx={{
                                height: 16,
                                fontSize: '0.58rem',
                                fontWeight: 800,
                                bgcolor: alpha(theme.palette.warning.main, 0.15),
                                color: 'warning.main',
                                border: '1px solid',
                                borderColor: alpha(theme.palette.warning.main, 0.3),
                              }}
                            />
                          ) : (
                            <Chip
                              size="small"
                              icon={<Iconify icon="solar:shield-check-bold" width={11} sx={{ color: 'info.main' }} />}
                              label="Squadmate"
                              sx={{
                                height: 16,
                                fontSize: '0.58rem',
                                fontWeight: 700,
                                bgcolor: alpha(theme.palette.info.main, 0.12),
                                color: 'info.main',
                              }}
                            />
                          )}

                          {msg.inGameId && (
                            <Tooltip title="Click to copy In-Game ID" arrow>
                              <Chip
                                size="small"
                                icon={<Iconify icon="solar:gamepad-bold" width={11} />}
                                label={`ID: ${msg.inGameId}`}
                                onClick={() => handleCopy(msg.inGameId!, 'In-Game ID')}
                                sx={{
                                  height: 16,
                                  fontSize: '0.58rem',
                                  cursor: 'pointer',
                                  fontWeight: 700,
                                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                                  color: 'primary.main',
                                }}
                              />
                            </Tooltip>
                          )}

                          {msg.discordTag && (
                            <Tooltip title="Click to copy Discord Tag" arrow>
                              <Chip
                                size="small"
                                icon={<Iconify icon="solar:chat-round-line-bold" width={11} />}
                                label={msg.discordTag}
                                onClick={() => handleCopy(msg.discordTag!, 'Discord Tag')}
                                sx={{
                                  height: 16,
                                  fontSize: '0.58rem',
                                  cursor: 'pointer',
                                  bgcolor: alpha(theme.palette.secondary.main, 0.12),
                                }}
                              />
                            </Tooltip>
                          )}
                        </Stack>

                        {/* Message Content */}
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '0.88rem',
                            lineHeight: 1.45,
                            wordBreak: 'break-word',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {msg.content}
                        </Typography>

                        {/* Timestamp */}
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            textAlign: 'right',
                            fontSize: '0.65rem',
                            mt: 0.5,
                            color: 'text.secondary',
                          }}
                        >
                          {fTime(msg.createdAt) || fRelativeOrDate(msg.createdAt)}
                        </Typography>
                      </Box>
                    </Stack>
                  );
                })
              )}
            </Paper>

            {/* Floating "Scroll to Bottom / New Messages" Pill */}
            {showScrollBottomBtn && (
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={() => scrollToBottom('smooth')}
                startIcon={<Iconify icon="solar:alt-arrow-down-bold" width={15} />}
                sx={{
                  position: 'absolute',
                  bottom: 14,
                  right: 20,
                  zIndex: 10,
                  borderRadius: 3,
                  boxShadow: (t) => (t as any).customShadows?.z8 || '0 4px 14px rgba(0,0,0,0.25)',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  py: 0.6,
                  px: 1.6,
                  textTransform: 'none',
                  bgcolor: 'primary.main',
                  color: '#ffffff',
                  '&:hover': { bgcolor: 'primary.dark' },
                }}
              >
                {unreadWhileScrolled > 0
                  ? `${unreadWhileScrolled} New Message${unreadWhileScrolled > 1 ? 's' : ''} ↓`
                  : 'Jump to Latest ↓'}
              </Button>
            )}
          </Box>

          {/* Quick Action Ping Chips */}
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              mt: 1.25,
              overflowX: 'auto',
              pb: 0.5,
              '&::-webkit-scrollbar': { height: 4 },
              '&::-webkit-scrollbar-thumb': { bgcolor: alpha(theme.palette.text.disabled, 0.2), borderRadius: 2 },
            }}
          >
            {QUICK_PINGS.map((ping) => (
              <Chip
                key={ping.label}
                size="small"
                label={ping.label}
                variant="outlined"
                onClick={() => {
                  if (!authenticated) {
                    toast.warning('Please log in to chat with this squad.');
                    return;
                  }
                  setMessageInput(ping.text);
                  if (inputRef.current) inputRef.current.focus();
                }}
                sx={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  borderColor: alpha(theme.palette.primary.main, 0.25),
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    borderColor: 'primary.main',
                  },
                }}
              />
            ))}
          </Stack>

          {/* Quick Emoji Bar (Collapsible Tray) */}
          {showEmojiBar && (
            <Paper
              elevation={2}
              sx={{
                p: 1,
                mt: 0.75,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 0.5,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mr: 0.5, pl: 0.5 }}>
                Quick Emojis:
              </Typography>
              {QUICK_EMOJIS.map((emoji) => (
                <IconButton
                  key={emoji}
                  size="small"
                  onClick={() => handleInsertEmoji(emoji)}
                  sx={{
                    width: 30,
                    height: 30,
                    fontSize: '1rem',
                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.12), transform: 'scale(1.15)' },
                    transition: 'all 0.15s ease',
                  }}
                >
                  {emoji}
                </IconButton>
              ))}
            </Paper>
          )}

          {/* Real Chat Input Bar (Telegram/Discord style) */}
          <Box
            component="form"
            onSubmit={handleSendMessage}
            sx={{
              mt: 1,
              p: 0.75,
              pl: 1,
              display: 'flex',
              alignItems: 'center',
              borderRadius: '28px',
              bgcolor: (t) => (t.palette.mode === 'dark' ? '#1E2630' : '#FFFFFF'),
              border: '1.5px solid',
              borderColor: (t) => alpha(t.palette.divider, 0.85),
              boxShadow: (t) => (t as any).customShadows?.card || '0 2px 8px rgba(0,0,0,0.06)',
              transition: 'all 0.2s ease',
              '&:focus-within': {
                borderColor: 'primary.main',
                boxShadow: (t) => `0 0 0 2px ${alpha(t.palette.primary.main, 0.25)}`,
              },
            }}
          >
            {/* Emoji Trigger Icon Button */}
            <Tooltip title="Quick Emojis" arrow>
              <IconButton
                size="small"
                onClick={() => setShowEmojiBar((prev) => !prev)}
                sx={{
                  color: showEmojiBar ? 'primary.main' : 'text.secondary',
                  mr: 0.5,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                <Iconify icon="solar:smile-circle-bold" width={22} />
              </IconButton>
            </Tooltip>

            {/* Seamless Text Input */}
            <TextField
              inputRef={inputRef}
              fullWidth
              variant="standard"
              placeholder="Message squad lobby... (Enter to send)"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              disabled={sendingMessage}
              InputProps={{
                disableUnderline: true,
                sx: {
                  fontSize: '0.88rem',
                  px: 0.5,
                },
              }}
            />

            {/* Circular Send Action Button with Paper Plane Icon */}
            <Tooltip title="Send Message (Enter)" arrow>
              <span>
                <IconButton
                  type="submit"
                  disabled={!messageInput.trim() || sendingMessage}
                  sx={{
                    width: 38,
                    height: 38,
                    bgcolor: messageInput.trim() ? 'primary.main' : alpha(theme.palette.text.disabled, 0.15),
                    color: messageInput.trim() ? '#ffffff' : theme.palette.text.disabled,
                    boxShadow: messageInput.trim()
                      ? `0 4px 12px ${alpha(theme.palette.primary.main, 0.38)}`
                      : 'none',
                    '&:hover': {
                      bgcolor: 'primary.dark',
                      color: '#ffffff',
                    },
                    transition: 'all 0.2s ease-in-out',
                    flexShrink: 0,
                    ml: 0.5,
                  }}
                >
                  {sendingMessage ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <Iconify icon="solar:plain-bold" width={18} />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        </Box>
      </DialogContent>

      {/* Footer Actions */}
      <DialogActions sx={{ p: 2, px: 2.5, bgcolor: (t) => alpha((t.palette.background as any).neutral, 0.4) }}>
        <Stack direction="row" spacing={1} sx={{ mr: 'auto' }}>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<Iconify icon="solar:share-bold" />}
            onClick={() => handleCopy(window.location.href, 'Squad Room Link')}
            sx={{ textTransform: 'none', fontSize: '0.8rem' }}
          >
            Copy Room Link
          </Button>
        </Stack>

        {isUserInRoom ? (
          <Button
            variant="outlined"
            color="error"
            onClick={handleLeaveSlot}
            disabled={leavingSlot}
            startIcon={<Iconify icon="solar:logout-2-bold" />}
            sx={{ fontWeight: 700, textTransform: 'none' }}
          >
            {leavingSlot ? 'Leaving...' : 'Leave Squad'}
          </Button>
        ) : !isFull ? (
          <Button
            variant="contained"
            color="primary"
            onClick={() => { setOpenClaimDialog(true); setShowJoinInputs(true); }}
            startIcon={<Iconify icon="solar:user-plus-bold" />}
            sx={{ fontWeight: 800, textTransform: 'none' }}
          >
            Claim Squad Slot
          </Button>
        ) : (
          <Chip label="Squad is Full" color="default" sx={{ fontWeight: 800 }} />
        )}

        <Button variant={"soft" as any} color="inherit" onClick={onClose} sx={{ fontWeight: 600 }}>
          Close
        </Button>
      </DialogActions>
      {/* Dedicated Claim Slot Confirmation Modal */}
      <Dialog
        open={openClaimDialog}
        onClose={() => setOpenClaimDialog(false)}
        maxWidth="xs"
        fullWidth
        sx={{ zIndex: (t) => t.zIndex.modal + 20 }}
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 2.5,
            bgcolor: 'background.paper',
            boxShadow: 24,
          },
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Iconify icon="solar:user-plus-bold" width={26} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Claim Squad Slot
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                {room.gameName} &bull; {room.title}
              </Typography>
            </Box>
          </Stack>

          <Divider />

          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Enter your in-game player ID or gamertag. Squadmates will see it to invite you immediately.
          </Typography>

          {!authenticated && (
            <TextField
              fullWidth
              size="small"
              label="Gamer / Display Name"
              value={guestNameInput}
              onChange={(e) => setGuestNameInput(e.target.value)}
              placeholder="e.g. ApexLegend99"
              helperText="Name shown in squad roster & chat"
            />
          )}

          <TextField
            fullWidth
            size="small"
            label="In-Game ID / Gamertag"
            value={inGameIdInput}
            onChange={(e) => setInGameIdInput(e.target.value)}
            placeholder="e.g. PUBG ID, Steam ID, Riot Tag"
            helperText="Your gamertag for matchmaking comms"
            autoFocus
          />

          <TextField
            fullWidth
            size="small"
            label="Discord Tag (Optional)"
            value={discordTagInput}
            onChange={(e) => setDiscordTagInput(e.target.value)}
            placeholder="e.g. @pro_gamer#0001"
          />

          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ pt: 1 }}>
            <Button color="inherit" onClick={() => setOpenClaimDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              onClick={handleJoinSlot}
              disabled={joiningSlot || !inGameIdInput.trim()}
              startIcon={joiningSlot ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="solar:check-circle-bold" />}
              sx={{ fontWeight: 800, px: 2.5 }}
            >
              {joiningSlot ? 'Claiming...' : 'Confirm & Claim Slot'}
            </Button>
          </Stack>
        </Stack>
      </Dialog>
    </Dialog>
  );
}
