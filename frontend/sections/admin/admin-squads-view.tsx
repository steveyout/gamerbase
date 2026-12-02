'use client';

import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Switch from '@mui/material/Switch';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import Avatar from '@mui/material/Avatar';
import Skeleton from '@mui/material/Skeleton';
import { alpha, useTheme } from '@mui/material/styles';

import { DashboardContent } from 'src/layouts/dashboard';
import axiosInstance from 'src/utils/axios';
import { Iconify, FlagIcon } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { fRelativeOrDate } from 'src/utils/format-time';
import { SquadRoomDetailModal } from 'src/sections/squads/squad-room-detail-modal';
import { SquadRoom } from 'src/sections/squads/types';

// ----------------------------------------------------------------------

interface AdminSquadsViewProps {
  embedded?: boolean;
}

export function AdminSquadsView({ embedded = false }: AdminSquadsViewProps) {
  const theme = useTheme();

  const [rooms, setRooms] = useState<SquadRoom[]>([]);
  const [totalRooms, setTotalRooms] = useState(0);
  const [stats, setStats] = useState({ open: 0, full: 0, inGame: 0, closed: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Dialogs
  const [selectedRoom, setSelectedRoom] = useState<SquadRoom | null>(null);
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<SquadRoom | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editGameName, setEditGameName] = useState('');
  const [editMaxPlayers, setEditMaxPlayers] = useState(4);
  const [editStatus, setEditStatus] = useState('open');
  const [editRoomCode, setEditRoomCode] = useState('');
  const [editMicRequired, setEditMicRequired] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load Rooms from backend
  const loadRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/v1/admin/squads', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: debouncedSearch || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
        },
      });

      setRooms(res.data?.rooms || []);
      setTotalRooms(res.data?.meta?.total || 0);
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load squad rooms');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, debouncedSearch, statusFilter]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  // Bulk actions
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedIds(e.target.checked ? rooms.map((r) => r.id) : []);
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleBulkAction = async (action: 'open' | 'closed' | 'in_game' | 'delete') => {
    if (selectedIds.length === 0) return;
    if (action === 'delete' && !confirm(`Are you sure you want to delete ${selectedIds.length} squad rooms?`)) {
      return;
    }

    try {
      const res = await axiosInstance.post('/api/v1/admin/squads/bulk-action', {
        roomIds: selectedIds,
        action,
      });

      toast.success(res.data?.message || `Bulk ${action} executed!`);
      setSelectedIds([]);
      loadRooms();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Bulk action failed');
    }
  };

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    try {
      await axiosInstance.patch(`/api/v1/admin/squads/${id}`, { status: newStatus });
      toast.success(`Squad room marked as ${newStatus}`);
      loadRooms();
    } catch (err: any) {
      toast.error('Failed to update squad status');
    }
  };

  const handleDeleteRoom = async (id: number) => {
    if (!confirm('Are you sure you want to permanently delete this squad lobby?')) return;
    try {
      await axiosInstance.delete(`/api/v1/admin/squads/${id}`);
      toast.success('Squad lobby deleted successfully');
      loadRooms();
    } catch (err: any) {
      toast.error('Failed to delete squad room');
    }
  };

  const handleOpenEdit = (room: SquadRoom) => {
    setEditingRoom(room);
    setEditTitle(room.title);
    setEditGameName(room.gameName);
    setEditMaxPlayers(room.maxPlayers);
    setEditStatus(room.status);
    setEditRoomCode(room.roomCode || '');
    setEditMicRequired(room.micRequired);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingRoom) return;
    setSavingEdit(true);
    try {
      await axiosInstance.patch(`/api/v1/admin/squads/${editingRoom.id}`, {
        title: editTitle,
        gameName: editGameName,
        maxPlayers: editMaxPlayers,
        status: editStatus,
        roomCode: editRoomCode,
        micRequired: editMicRequired,
      });
      toast.success('Squad room details updated');
      setEditDialogOpen(false);
      loadRooms();
    } catch (err: any) {
      toast.error('Failed to update squad room');
    } finally {
      setSavingEdit(false);
    }
  };

  const content = (
    <Box>
      {/* Metrics Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.25),
              bgcolor: 'background.paper',
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  TOTAL SQUAD LOBBIES
                </Typography>
                {loading ? (
                  <Skeleton variant="rounded" width={72} height={36} sx={{ mt: 0.75 }} />
                ) : (
                  <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5 }}>
                    {totalRooms}
                  </Typography>
                )}
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.15),
                  color: 'primary.main',
                  width: 48,
                  height: 48,
                }}
              >
                <Iconify icon="solar:users-group-two-rounded-bold" width={26} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: '1px solid',
              borderColor: alpha(theme.palette.success.main, 0.25),
              bgcolor: 'background.paper',
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  ACTIVE OPEN SLOTS
                </Typography>
                {loading ? (
                  <Skeleton variant="rounded" width={72} height={36} sx={{ mt: 0.75 }} />
                ) : (
                  <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'success.main' }}>
                    {stats.open}
                  </Typography>
                )}
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.success.main, 0.15),
                  color: 'success.main',
                  width: 48,
                  height: 48,
                }}
              >
                <Iconify icon="solar:check-circle-bold" width={26} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: '1px solid',
              borderColor: alpha(theme.palette.warning.main, 0.25),
              bgcolor: 'background.paper',
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  IN MATCH / FULL
                </Typography>
                {loading ? (
                  <Skeleton variant="rounded" width={72} height={36} sx={{ mt: 0.75 }} />
                ) : (
                  <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'warning.main' }}>
                    {stats.inGame + stats.full}
                  </Typography>
                )}
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.warning.main, 0.15),
                  color: 'warning.main',
                  width: 48,
                  height: 48,
                }}
              >
                <Iconify icon="solar:gamepad-bold" width={26} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="overline" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  CLOSED LOBBIES
                </Typography>
                {loading ? (
                  <Skeleton variant="rounded" width={72} height={36} sx={{ mt: 0.75 }} />
                ) : (
                  <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'text.primary' }}>
                    {stats.closed}
                  </Typography>
                )}
              </Box>
              <Avatar
                sx={{
                  bgcolor: 'background.neutral',
                  color: 'text.primary',
                  width: 48,
                  height: 48,
                }}
              >
                <Iconify icon="solar:close-circle-bold" width={26} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* Main Table Card */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        {/* Table Toolbar */}
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ md: 'center' }}
          justifyContent="space-between"
          spacing={2}
          sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center" sx={{ flexGrow: 1 }}>
            <TextField
              size="small"
              placeholder="Search title, game, host, gamer tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="solar:magnifer-linear" width={18} sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 260 }}
            />

            <TextField
              select
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="full">Full</MenuItem>
              <MenuItem value="in_game">In Match</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </TextField>

            <Button
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<Iconify icon="solar:refresh-circle-bold" />}
              onClick={loadRooms}
              sx={{ height: 40 }}
            >
              Refresh
            </Button>
          </Stack>

          {/* Bulk Actions */}
          {selectedIds.length > 0 && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mr: 0.5 }}>
                {selectedIds.length} Selected:
              </Typography>
              <Button
                size="small"
                variant={"soft" as any}
                color="warning"
                onClick={() => handleBulkAction('closed')}
              >
                Close Selected
              </Button>
              <Button
                size="small"
                variant={"soft" as any}
                color="success"
                onClick={() => handleBulkAction('open')}
              >
                Open Selected
              </Button>
              <Button
                size="small"
                variant="contained"
                color="error"
                onClick={() => handleBulkAction('delete')}
              >
                Delete Selected
              </Button>
            </Stack>
          )}
        </Stack>

        {/* Table */}
        <TableContainer sx={{ minHeight: 320 }}>
          <Table size="medium">
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selectedIds.length > 0 && selectedIds.length < rooms.length}
                    checked={rooms.length > 0 && selectedIds.length === rooms.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Game & Lobby Title</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Host & Gamer Tag</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Region & Lang</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Slots / Roster</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Platform & Mic</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 800, textAlign: 'right' }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                      Loading squad lobbies...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : rooms.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                    <Iconify icon="solar:users-group-two-rounded-bold" width={40} sx={{ opacity: 0.4, mb: 1 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      No Squad Lobbies Found
                    </Typography>
                    <Typography variant="caption">Try adjusting your search query or status filter.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                rooms.map((room) => {
                  const isSelected = selectedIds.includes(room.id);
                  const isFull = room.status === 'full' || room.currentPlayers >= room.maxPlayers;

                  const statusColor =
                    room.status === 'closed'
                      ? 'default'
                      : room.status === 'in_game'
                        ? 'warning'
                        : isFull
                          ? 'error'
                          : 'success';

                  return (
                    <TableRow key={room.id} hover selected={isSelected}>
                      <TableCell padding="checkbox">
                        <Checkbox checked={isSelected} onChange={() => handleSelectOne(room.id)} />
                      </TableCell>

                      {/* Game & Title */}
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            sx={{
                              width: 38,
                              height: 38,
                              borderRadius: 1.5,
                              overflow: 'hidden',
                              flexShrink: 0,
                              bgcolor: 'background.neutral',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {room.gameCoverUrl ? (
                              <Box component="img" src={room.gameCoverUrl} sx={{ width: 1, height: 1, objectFit: 'cover' }} />
                            ) : (
                              <Iconify icon="solar:gamepad-bold" width={22} sx={{ color: 'primary.main' }} />
                            )}
                          </Box>

                          <Box sx={{ minWidth: 0, maxWidth: 260 }}>
                            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
                              {room.title}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
                              {room.gameName}
                            </Typography>
                            {room.roomCode && (
                              <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                                Code: <strong>{room.roomCode}</strong>
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Host */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {room.creatorName}
                        </Typography>
                        {room.hostInGameId ? (
                          <Chip
                            size="small"
                            label={`ID: ${room.hostInGameId}`}
                            sx={{ height: 20, fontSize: '0.68rem', mt: 0.25 }}
                          />
                        ) : (
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                            No ID set
                          </Typography>
                        )}
                      </TableCell>

                      {/* Region & Language */}
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={0.75}>
                          {room.countryCode && room.countryCode !== 'GL' ? (
                            <FlagIcon code={room.countryCode} sx={{ width: 16, height: 16, borderRadius: '50%' }} />
                          ) : (
                            <Iconify icon="solar:global-bold" width={16} />
                          )}
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {room.country}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          {room.language}
                        </Typography>
                      </TableCell>

                      {/* Slots / Roster */}
                      <TableCell>
                        <Chip
                          size="small"
                          label={`${room.currentPlayers} / ${room.maxPlayers} Slots`}
                          color={isFull ? 'error' : 'primary'}
                          variant={"soft" as any}
                          sx={{ fontWeight: 800, mb: 0.5 }}
                        />
                        <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                          {fRelativeOrDate(room.createdAt)}
                        </Typography>
                      </TableCell>

                      {/* Platform & Mic */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {room.platform}
                        </Typography>
                        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.25 }}>
                          <Iconify
                            icon={room.micRequired ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'}
                            width={14}
                            sx={{ color: room.micRequired ? 'warning.main' : 'text.disabled' }}
                          />
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {room.micRequired ? 'Mic Req' : 'Mic Optional'}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <Chip
                          size="small"
                          label={room.status.toUpperCase()}
                          color={statusColor as any}
                          sx={{ fontWeight: 800, fontSize: '0.7rem' }}
                        />
                      </TableCell>

                      {/* Actions */}
                      <TableCell sx={{ textAlign: 'right' }}>
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="View Live Room & Chat" arrow>
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => {
                                setSelectedRoom(room);
                                setLiveModalOpen(true);
                              }}
                            >
                              <Iconify icon="solar:chat-round-line-bold" width={18} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Room Properties" arrow>
                            <IconButton size="small" color="inherit" onClick={() => handleOpenEdit(room)}>
                              <Iconify icon="solar:pen-new-square-bold" width={18} />
                            </IconButton>
                          </Tooltip>

                          {room.status === 'open' ? (
                            <Tooltip title="Close Room" arrow>
                              <IconButton
                                size="small"
                                color="warning"
                                onClick={() => handleUpdateStatus(room.id, 'closed')}
                              >
                                <Iconify icon="solar:lock-keyhole-bold" width={18} />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Reopen Room" arrow>
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleUpdateStatus(room.id, 'open')}
                              >
                                <Iconify icon="solar:check-circle-bold" width={18} />
                              </IconButton>
                            </Tooltip>
                          )}

                          <Tooltip title="Delete Room" arrow>
                            <IconButton size="small" color="error" onClick={() => handleDeleteRoom(room.id)}>
                              <Iconify icon="solar:trash-bin-trash-bold" width={18} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={totalRooms}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 20, 50]}
        />
      </Card>

      {/* Edit Room Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Edit Squad Room #{editingRoom?.id}</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2.5 }}>
          <TextField
            fullWidth
            label="Room Title"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
          />

          <TextField
            fullWidth
            label="Game Name"
            value={editGameName}
            onChange={(e) => setEditGameName(e.target.value)}
          />

          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
              >
                <MenuItem value="open">Open</MenuItem>
                <MenuItem value="full">Full</MenuItem>
                <MenuItem value="in_game">In Match</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                select
                fullWidth
                label="Max Slots"
                value={editMaxPlayers}
                onChange={(e) => setEditMaxPlayers(Number(e.target.value))}
              >
                <MenuItem value={2}>2 (Duo)</MenuItem>
                <MenuItem value={3}>3 (Trio)</MenuItem>
                <MenuItem value={4}>4 (Squad)</MenuItem>
                <MenuItem value={5}>5 (Stack)</MenuItem>
                <MenuItem value={8}>8 (Scrims)</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="In-Game Custom Room Code / Password"
            value={editRoomCode}
            onChange={(e) => setEditRoomCode(e.target.value)}
          />

          <Stack direction="row" alignItems="center" spacing={1}>
            <Switch
              checked={editMicRequired}
              onChange={(e) => setEditMicRequired(e.target.checked)}
              color="primary"
            />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Microphone Required
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSaveEdit} disabled={savingEdit}>
            {savingEdit ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Live Room & Chat Modal */}
      <SquadRoomDetailModal
        room={selectedRoom}
        open={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
        onRoomUpdated={(updated) => {
          setRooms((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        }}
      />
    </Box>
  );

  if (embedded) {
    return content;
  }

  return (
    <DashboardContent maxWidth="xl" sx={{}} disablePadding={false}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>
          Squad Lobbies & Playmates Management
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Moderate multiplayer squad rooms, purge closed lobbies, adjust slot capacity, and monitor in-room chats.
        </Typography>
      </Box>

      {content}
    </DashboardContent>
  );
}
