'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import Skeleton from '@mui/material/Skeleton';
import Card from '@mui/material/Card';
import Pagination from '@mui/material/Pagination';
import { alpha, useTheme } from '@mui/material/styles';
import { io, Socket } from 'socket.io-client';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { countries } from 'src/assets/data/countries';
import { playNotificationSound } from 'src/utils/notification-sound';

import { SquadRoomCard } from './squad-room-card';
import { SquadRoomDetailModal } from './squad-room-detail-modal';
import { CreateSquadDialog } from './create-squad-dialog';
import { PlaymateCard } from './playmate-card';
import { PlaymateProfileDialog } from './playmate-profile-dialog';
import { SquadRoom, PlaymateProfile } from './types';

// ----------------------------------------------------------------------

const POPULAR_GAMES_FILTER = [
  'All Games',
  'PUBG: BATTLEGROUNDS',
  'Counter-Strike 2',
  'Valorant',
  'Apex Legends',
  'Call of Duty: Warzone',
  'Fortnite',
  'Tom Clancy\'s Rainbow Six Siege',
  'Overwatch 2',
  'Dota 2',
  'League of Legends',
  'Grand Theft Auto Online',
  'Helldivers 2',
  'Rust',
];

const POPULAR_LANGUAGES_FILTER = [
  'All Languages',
  'English',
  'German',
  'French',
  'Spanish',
  'Arabic',
  'Turkish',
  'Japanese',
  'Korean',
  'Portuguese',
  'Russian',
  'Hindi',
];

const PLATFORMS_FILTER = ['All Platforms', 'Crossplay', 'PC', 'PlayStation', 'Xbox', 'Mobile'];

interface SquadsLobbyViewProps {
  initialRooms?: SquadRoom[];
  initialMeta?: any;
  selectedRoomId?: string | number;
}

export function SquadsLobbyView({
  initialRooms = [],
  initialMeta = null,
  selectedRoomId,
}: SquadsLobbyViewProps) {
  const theme = useTheme();
  const { user, authenticated } = useAuthContext();

  const [activeTab, setActiveTab] = useState<'rooms' | 'playmates'>('rooms');

  // Rooms list state
  const [rooms, setRooms] = useState<SquadRoom[]>(initialRooms);
  const [roomsLoading, setRoomsLoading] = useState(initialRooms.length === 0);
  const [roomsPage, setRoomsPage] = useState(1);
  const [roomsTotalPages, setRoomsTotalPages] = useState(1);

  // Playmates list state
  const [playmates, setPlaymates] = useState<PlaymateProfile[]>([]);
  const [playmatesLoading, setPlaymatesLoading] = useState(false);
  const [playmatesPage, setPlaymatesPage] = useState(1);
  const [playmatesTotalPages, setPlaymatesTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGame, setSelectedGame] = useState('All Games');
  const [selectedCountry, setSelectedCountry] = useState('All Countries');
  const [selectedLanguage, setSelectedLanguage] = useState('All Languages');
  const [selectedPlatform, setSelectedPlatform] = useState('All Platforms');
  const [micFilter, setMicFilter] = useState<'all' | 'required'>('all');
  const [statusFilter, setStatusFilter] = useState<'open' | 'all'>('open');

  // Dialogs
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<SquadRoom | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [myProfile, setMyProfile] = useState<PlaymateProfile | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setRoomsPage(1);
      setPlaymatesPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Load user profile to prefill IDs
  useEffect(() => {
    if (!authenticated) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
    const token = getAuthToken();

    fetch(`${apiUrl}/squads/profile`, {
      headers: { Authorization: token ? `Bearer ${token}` : '' },
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.profile) setMyProfile(data.profile);
      })
      .catch(() => {});
  }, [authenticated]);

  // Fetch Rooms
  const fetchRooms = useCallback(async () => {
    setRoomsLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const params = new URLSearchParams({
        page: String(roomsPage),
        limit: '24',
        status: statusFilter,
      });

      if (debouncedSearch) params.set('search', debouncedSearch);
      if (selectedGame !== 'All Games') params.set('game', selectedGame);
      if (selectedCountry !== 'All Countries') params.set('country', selectedCountry);
      if (selectedLanguage !== 'All Languages') params.set('language', selectedLanguage);
      if (selectedPlatform !== 'All Platforms') params.set('platform', selectedPlatform);
      if (micFilter === 'required') params.set('mic_required', 'true');

      const res = await fetch(`${apiUrl}/squads/rooms?${params.toString()}`, {
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setRooms(data.rooms || []);
        if (data.meta) {
          setRoomsTotalPages(data.meta.lastPage || 1);
        }
      }
    } catch {
      toast.error('Could not load squad rooms');
    } finally {
      setRoomsLoading(false);
    }
  }, [
    roomsPage,
    statusFilter,
    debouncedSearch,
    selectedGame,
    selectedCountry,
    selectedLanguage,
    selectedPlatform,
    micFilter,
  ]);

  // Fetch Playmates
  const fetchPlaymates = useCallback(async () => {
    setPlaymatesLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const params = new URLSearchParams({
        page: String(playmatesPage),
        limit: '24',
      });

      if (debouncedSearch) params.set('search', debouncedSearch);
      if (selectedGame !== 'All Games') params.set('game', selectedGame);
      if (selectedCountry !== 'All Countries') params.set('country', selectedCountry);
      if (selectedLanguage !== 'All Languages') params.set('language', selectedLanguage);

      const res = await fetch(`${apiUrl}/squads/playmates?${params.toString()}`, {
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setPlaymates(data.profiles || []);
        if (data.meta) {
          setPlaymatesTotalPages(data.meta.lastPage || 1);
        }
      }
    } catch {
      toast.error('Could not load playmates directory');
    } finally {
      setPlaymatesLoading(false);
    }
  }, [playmatesPage, debouncedSearch, selectedGame, selectedCountry, selectedLanguage]);

  useEffect(() => {
    if (activeTab === 'rooms') {
      fetchRooms();
    } else {
      fetchPlaymates();
    }
  }, [activeTab, fetchRooms, fetchPlaymates]);

  // If selectedRoomId passed in query/param, open it
  useEffect(() => {
    if (!selectedRoomId) return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
    fetch(`${apiUrl}/squads/rooms/${selectedRoomId}`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setSelectedRoom(data);
          setDetailModalOpen(true);
        }
      })
      .catch(() => {});
  }, [selectedRoomId]);

  // Realtime WebSocket listener for new rooms & lobby slot updates
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333';
    const socket: Socket = io(socketUrl, { transports: ['websocket'] });

    socket.on('squad_room_created', (newRoom: SquadRoom) => {
      setRooms((prev) => {
        if (prev.some((r) => r.id === newRoom.id)) return prev;
        return [newRoom, ...prev];
      });
      playNotificationSound('post');
      toast.info(`New Squad Lobby: "${newRoom.title.slice(0, 42)}..." is now open!`);
    });

    socket.on('squad_lobby_updated', (data: any) => {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === data.roomId
            ? {
                ...r,
                currentPlayers: data.currentPlayers !== undefined ? data.currentPlayers : r.currentPlayers,
                maxPlayers: data.maxPlayers !== undefined ? data.maxPlayers : r.maxPlayers,
                status: data.status || r.status,
                members: data.members || r.members,
              }
            : r
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleOpenRoomModal = (room: SquadRoom) => {
    setSelectedRoom(room);
    setDetailModalOpen(true);
  };

  const handleRoomCreated = (room: SquadRoom) => {
    setRooms((prev) => [room, ...prev]);
    setSelectedRoom(room);
    setDetailModalOpen(true);
  };

  const handleCreateButtonClick = () => {
    if (!authenticated) {
      toast.warning('Please log in to host a squad room.');
      return;
    }
    setCreateDialogOpen(true);
  };

  const handleProfileButtonClick = () => {
    if (!authenticated) {
      toast.warning('Please log in to configure your gamer tags.');
      return;
    }
    setProfileDialogOpen(true);
  };

  return (
    <Box sx={{ pb: 8 }}>
      {/* Hero Banner */}
      <Box
        sx={{
          py: { xs: 5, md: 7 },
          bgcolor: (t) => alpha((t.palette.background as any).neutral, 0.4),
          borderBottom: '1px solid',
          borderColor: 'divider',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="xl">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chip
                    size="small"
                    icon={<Iconify icon="solar:radar-2-bold" width={16} />}
                    label="Live Multiplayer Lobbies & Realtime Chat"
                    color="primary"
                    sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.5 }}
                  />
                  <Chip
                    size="small"
                    label="Instant ID Copy"
                    variant="outlined"
                    sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                  />
                </Stack>

                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 900,
                    fontSize: { xs: '2rem', md: '2.8rem' },
                    lineHeight: 1.15,
                    letterSpacing: -0.5,
                  }}
                >
                  Find Playmates & Squad Lobbies
                </Typography>

                <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 650, fontSize: '1.05rem' }}>
                  Never queue alone. Discover teammates for <strong>PUBG: BATTLEGROUNDS</strong>, CS2, Valorant,
                  and top multiplayer games. Filter squad rooms by country and spoken language, reserve team slots,
                  copy player IDs, and coordinate with real-time room chat.
                </Typography>

                <Stack direction="row" spacing={1.5} flexWrap="wrap">
                  <Button
                    variant="contained"
                    color="primary"
                    size="large"
                    startIcon={<Iconify icon="solar:user-plus-bold" />}
                    onClick={handleCreateButtonClick}
                    sx={{
                      fontWeight: 800,
                      px: 3,
                      boxShadow: (t) => `0 8px 24px ${alpha(t.palette.primary.main, 0.35)}`,
                    }}
                  >
                    Host Squad Room
                  </Button>

                  <Button
                    variant="outlined"
                    color="inherit"
                    size="large"
                    startIcon={<Iconify icon="solar:tag-bold" />}
                    onClick={handleProfileButtonClick}
                    sx={{ fontWeight: 700 }}
                  >
                    My Gamer Tags & IDs
                  </Button>
                </Stack>
              </Stack>
            </Grid>

            {/* Quick Stats Banner */}
            <Grid item xs={12} md={4}>
              <Card
                sx={{
                  p: 3,
                  borderRadius: 2.5,
                  bgcolor: (t) => alpha(t.palette.background.paper, 0.8),
                  backdropFilter: 'blur(8px)',
                  border: '1px solid',
                  borderColor: (t) => alpha(t.palette.primary.main, 0.25),
                  boxShadow: (t) => `0 12px 32px ${alpha(t.palette.common.black, 0.1)}`,
                }}
              >
                <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontWeight: 700, mb: 2 }}>
                  PLATFORM SQUAD RADAR
                </Typography>

                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Iconify icon="solar:gamepad-bold" width={20} sx={{ color: '#FF7700' }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        PUBG Squad Matchmaking
                      </Typography>
                    </Stack>
                    <Chip size="small" label="Active" color="success" sx={{ height: 20, fontWeight: 700 }} />
                  </Stack>

                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Iconify icon="solar:global-bold" width={20} sx={{ color: 'primary.main' }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Country / Language Filtering
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                      200+ Regions
                    </Typography>
                  </Stack>

                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Iconify icon="solar:chat-round-line-bold" width={20} sx={{ color: 'warning.main' }} />
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Real-Time In-Lobby Chat
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                      WebSockets
                    </Typography>
                  </Stack>
                </Stack>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Main Content Area */}
      <Container maxWidth="xl" sx={{ mt: 4 }}>
        {/* Navigation Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => setActiveTab(val)}
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab
              value="rooms"
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon="solar:users-group-two-rounded-bold" width={20} />
                  <span>Active Squad Rooms</span>
                  <Chip
                    size="small"
                    label={rooms.length}
                    color={activeTab === 'rooms' ? 'primary' : 'default'}
                    sx={{ height: 20, fontSize: '0.72rem', fontWeight: 700 }}
                  />
                </Stack>
              }
              sx={{ fontWeight: 700, fontSize: '0.95rem', textTransform: 'none' }}
            />

            <Tab
              value="playmates"
              label={
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Iconify icon="solar:user-hand-up-bold" width={20} />
                  <span>Playmate Directory</span>
                  <Chip
                    size="small"
                    label={playmates.length}
                    color={activeTab === 'playmates' ? 'primary' : 'default'}
                    sx={{ height: 20, fontSize: '0.72rem', fontWeight: 700 }}
                  />
                </Stack>
              }
              sx={{ fontWeight: 700, fontSize: '0.95rem', textTransform: 'none' }}
            />
          </Tabs>
        </Box>

        {/* Multi-Criteria Filters Bar */}
        <Card
          sx={{
            p: 2,
            mb: 4,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            {/* Search Input */}
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search game, title, or gamer tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-linear" width={18} sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            {/* Game Filter */}
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Game"
                value={selectedGame}
                onChange={(e) => {
                  setSelectedGame(e.target.value);
                  setRoomsPage(1);
                  setPlaymatesPage(1);
                }}
              >
                {POPULAR_GAMES_FILTER.map((g) => (
                  <MenuItem key={g} value={g}>
                    {g}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Country Filter */}
            <Grid item xs={6} sm={4} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Country / Region"
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setRoomsPage(1);
                  setPlaymatesPage(1);
                }}
              >
                <MenuItem value="All Countries">All Countries</MenuItem>
                <MenuItem value="Global">Global</MenuItem>
                {countries
                  .filter((c) => c.label)
                  .map((c) => (
                    <MenuItem key={c.label} value={c.label}>
                      {c.label}
                    </MenuItem>
                  ))}
              </TextField>
            </Grid>

            {/* Language Filter */}
            <Grid item xs={6} sm={4} md={1.5}>
              <TextField
                select
                fullWidth
                size="small"
                label="Language"
                value={selectedLanguage}
                onChange={(e) => {
                  setSelectedLanguage(e.target.value);
                  setRoomsPage(1);
                  setPlaymatesPage(1);
                }}
              >
                {POPULAR_LANGUAGES_FILTER.map((l) => (
                  <MenuItem key={l} value={l}>
                    {l}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Platform Filter (Rooms tab) */}
            {activeTab === 'rooms' && (
              <Grid item xs={6} sm={4} md={1.5}>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Platform"
                  value={selectedPlatform}
                  onChange={(e) => {
                    setSelectedPlatform(e.target.value);
                    setRoomsPage(1);
                  }}
                >
                  {PLATFORMS_FILTER.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}

            {/* Mic Filter Toggle */}
            <Grid item xs={6} sm={4} md={activeTab === 'rooms' ? 1 : 2.5}>
              <Button
                fullWidth
                size="small"
                variant={micFilter === 'required' ? 'contained' : 'outlined'}
                color={micFilter === 'required' ? 'primary' : 'inherit'}
                onClick={() => {
                  setMicFilter((prev) => (prev === 'all' ? 'required' : 'all'));
                  setRoomsPage(1);
                }}
                startIcon={
                  <Iconify
                    icon={micFilter === 'required' ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'}
                  />
                }
                sx={{ height: 40, textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
              >
                {micFilter === 'required' ? 'Mic Only' : 'Any Mic'}
              </Button>
            </Grid>

            {/* Status Filter (Open vs All) */}
            {activeTab === 'rooms' && (
              <Grid item xs={6} sm={4} md={1}>
                <Button
                  fullWidth
                  size="small"
                  variant={(statusFilter === 'open' ? 'soft' : 'outlined') as any}
                  color={statusFilter === 'open' ? 'success' : 'inherit'}
                  onClick={() => {
                    setStatusFilter((prev) => (prev === 'open' ? 'all' : 'open'));
                    setRoomsPage(1);
                  }}
                  sx={{ height: 40, textTransform: 'none', fontWeight: 700, fontSize: '0.8rem' }}
                >
                  {statusFilter === 'open' ? 'Open Only' : 'Show All'}
                </Button>
              </Grid>
            )}
          </Grid>
        </Card>

        {/* Tab 1: Squad Rooms Lobbies */}
        {activeTab === 'rooms' && (
          <Box>
            {roomsLoading ? (
              <Grid container spacing={2.5}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Grid item xs={12} sm={6} md={4} key={i}>
                    <Skeleton variant="rounded" height={260} sx={{ borderRadius: 2 }} />
                  </Grid>
                ))}
              </Grid>
            ) : rooms.length === 0 ? (
              <Card
                sx={{
                  p: 6,
                  textAlign: 'center',
                  borderRadius: 2.5,
                  bgcolor: (t) => alpha(t.palette.background.paper, 0.5),
                  border: '1px dashed',
                  borderColor: 'divider',
                }}
              >
                <Iconify
                  icon="solar:users-group-two-rounded-bold-duotone"
                  width={56}
                  sx={{ color: 'text.disabled', mb: 2 }}
                />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  No Active Squad Lobbies Found
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 450, mx: 'auto', mb: 3 }}>
                  No open rooms match your filters. Be the first to open a squad room for this game and invite
                  players!
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleCreateButtonClick}
                  startIcon={<Iconify icon="solar:rocket-bold" />}
                  sx={{ fontWeight: 800 }}
                >
                  Open First Squad Lobby
                </Button>
              </Card>
            ) : (
              <>
                <Grid container spacing={2.5}>
                  {rooms.map((room) => {
                    const isUserInRoom =
                      !!user?.id && !!room.members?.some((m) => m.userId === user.id);

                    return (
                      <Grid item xs={12} sm={6} md={4} key={room.id}>
                        <SquadRoomCard
                          room={room}
                          onOpenRoom={handleOpenRoomModal}
                          isUserInRoom={isUserInRoom}
                        />
                      </Grid>
                    );
                  })}
                </Grid>

                {roomsTotalPages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Pagination
                      count={roomsTotalPages}
                      page={roomsPage}
                      onChange={(_, p) => setRoomsPage(p)}
                      color="primary"
                    />
                  </Box>
                )}
              </>
            )}
          </Box>
        )}

        {/* Tab 2: Playmates Directory */}
        {activeTab === 'playmates' && (
          <Box>
            {playmatesLoading ? (
              <Grid container spacing={2.5}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Grid item xs={12} sm={6} md={4} key={i}>
                    <Skeleton variant="rounded" height={240} sx={{ borderRadius: 2 }} />
                  </Grid>
                ))}
              </Grid>
            ) : playmates.length === 0 ? (
              <Card
                sx={{
                  p: 6,
                  textAlign: 'center',
                  borderRadius: 2.5,
                  bgcolor: (t) => alpha(t.palette.background.paper, 0.5),
                  border: '1px dashed',
                  borderColor: 'divider',
                }}
              >
                <Iconify
                  icon="solar:user-hand-up-bold-duotone"
                  width={56}
                  sx={{ color: 'text.disabled', mb: 2 }}
                />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
                  No Playmates Found in this Region
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 450, mx: 'auto', mb: 3 }}>
                  Share your own gamer tags (PUBG ID, Steam, Riot ID, Discord) so other gamers can discover and
                  invite you.
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleProfileButtonClick}
                  startIcon={<Iconify icon="solar:tag-bold" />}
                  sx={{ fontWeight: 800 }}
                >
                  Publish My Gamer Tags
                </Button>
              </Card>
            ) : (
              <>
                <Grid container spacing={2.5}>
                  {playmates.map((profile) => (
                    <Grid item xs={12} sm={6} md={4} key={profile.id || profile.userId}>
                      <PlaymateCard profile={profile} />
                    </Grid>
                  ))}
                </Grid>

                {playmatesTotalPages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Pagination
                      count={playmatesTotalPages}
                      page={playmatesPage}
                      onChange={(_, p) => setPlaymatesPage(p)}
                      color="primary"
                    />
                  </Box>
                )}
              </>
            )}
          </Box>
        )}
      </Container>

      {/* Dialog 1: Host Squad Lobby */}
      <CreateSquadDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onRoomCreated={handleRoomCreated}
        defaultInGameId={myProfile?.pubgId || myProfile?.riotId || myProfile?.steamId || ''}
        defaultDiscordTag={myProfile?.discordTag || ''}
        defaultCountry={myProfile?.country || 'Global'}
        defaultLanguage={myProfile?.language || 'English'}
      />

      {/* Dialog 2: Squad Room Live Chat & Member Roster */}
      <SquadRoomDetailModal
        room={selectedRoom}
        open={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        onRoomUpdated={(updated) => {
          setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        }}
      />

      {/* Dialog 3: Gamer Tags Profile */}
      <PlaymateProfileDialog
        open={profileDialogOpen}
        onClose={() => setProfileDialogOpen(false)}
        onSaved={(p) => {
          setMyProfile(p);
          fetchPlaymates();
        }}
      />
    </Box>
  );
}
