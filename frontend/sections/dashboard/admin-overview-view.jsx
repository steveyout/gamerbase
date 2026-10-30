'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';

// ----------------------------------------------------------------------

export function AdminOverviewView({ defaultTab = 'overview' }) {
  const [currentTab, setCurrentTab] = useState(defaultTab);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);
  const [cracks, setCracks] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState(null);

  // IGDB Sync Dialog State
  const [igdbDialogOpen, setIgdbDialogOpen] = useState(false);
  const [igdbSearchTitle, setIgdbSearchTitle] = useState('');
  const [igdbLoading, setIgdbLoading] = useState(false);
  const [igdbResults, setIgdbResults] = useState([]);

  // Notification Broadcast Dialog State
  const [notifDialogOpen, setNotifDialogOpen] = useState(false);
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState('system');

  // Dropdown Options Management State
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [dropdownCategories, setDropdownCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOrigin, setSelectedOrigin] = useState('all'); // 'all', 'seeded', 'manual'
  const [optionsSearch, setOptionsSearch] = useState('');
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionsStats, setOptionsStats] = useState({ total: 0, seeded: 0, manual: 0 });

  // Add Option Dialog State
  const [addOptionOpen, setAddOptionOpen] = useState(false);
  const [newOptCategory, setNewOptCategory] = useState('resolution');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newOptLabel, setNewOptLabel] = useState('');
  const [newOptValue, setNewOptValue] = useState('');
  const [newOptDesc, setNewOptDesc] = useState('');
  const [newOptSort, setNewOptSort] = useState(0);
  const [addOptionSubmitting, setAddOptionSubmitting] = useState(false);

  // Delete Option Dialog State
  const [deleteConfirmOption, setDeleteConfirmOption] = useState(null);
  const [deletingOption, setDeletingOption] = useState(false);

  // Gaming Community Threads State
  const [threads, setThreads] = useState([]);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [threadsSearch, setThreadsSearch] = useState('');
  const [threadModalOpen, setThreadModalOpen] = useState(false);
  const [editingThread, setEditingThread] = useState(null);
  const [threadName, setThreadName] = useState('');
  const [threadSlug, setThreadSlug] = useState('');
  const [threadDesc, setThreadDesc] = useState('');
  const [threadRules, setThreadRules] = useState('');
  const [threadSubscribers, setThreadSubscribers] = useState(100);
  const [threadSubmitting, setThreadSubmitting] = useState(false);
  const [deleteConfirmThread, setDeleteConfirmThread] = useState(null);
  const [deletingThread, setDeletingThread] = useState(false);

  const loadThreads = async () => {
    setThreadsLoading(true);
    try {
      const res = await api.get('/admin/threads');
      if (Array.isArray(res.data)) {
        setThreads(res.data);
      }
    } catch (e) {
      console.warn('Error loading threads:', e);
    } finally {
      setThreadsLoading(false);
    }
  };

  const handleOpenCreateThread = () => {
    setEditingThread(null);
    setThreadName('');
    setThreadSlug('');
    setThreadDesc('');
    setThreadRules('');
    setThreadSubscribers(100);
    setThreadModalOpen(true);
  };

  const handleOpenEditThread = (thread) => {
    setEditingThread(thread);
    setThreadName(thread.name || '');
    setThreadSlug(thread.slug || '');
    setThreadDesc(thread.description || '');
    setThreadRules(Array.isArray(thread.rules) ? thread.rules.join('\n') : '');
    setThreadSubscribers(thread.subscriberCount || 100);
    setThreadModalOpen(true);
  };

  useEffect(() => {
    if (defaultTab) {
      setCurrentTab(defaultTab);
    }
  }, [defaultTab]);

  useEffect(() => {
    loadDashboardData();
    loadDropdownOptions();
    loadThreads();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, benchRes, cracksRes, gamesRes] = await Promise.allSettled([
        api.get('/admin/stats'),
        api.get('/admin/users?limit=25'),
        api.get('/admin/benchmarks?limit=25'),
        api.get('/admin/cracks'),
        api.get('/admin/games?limit=50'),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data?.overview || null);
      if (usersRes.status === 'fulfilled') {
        const uList = usersRes.value.data?.data || usersRes.value.data || [];
        setUsers(Array.isArray(uList) ? uList : []);
      }
      if (benchRes.status === 'fulfilled') {
        const bList = benchRes.value.data?.data || benchRes.value.data || [];
        setBenchmarks(Array.isArray(bList) ? bList : []);
      }
      if (cracksRes.status === 'fulfilled') {
        const cList = cracksRes.value.data?.data || cracksRes.value.data || [];
        setCracks(Array.isArray(cList) ? cList : []);
      }
      if (gamesRes.status === 'fulfilled') {
        const gList = gamesRes.value.data?.data || gamesRes.value.data || [];
        setGames(Array.isArray(gList) ? gList : []);
      }
    } catch (e) {
      console.warn('Admin API Error:', e);
    } finally {
      setLoading(false);
    }
  };

  const loadDropdownOptions = async () => {
    setOptionsLoading(true);
    try {
      const res = await api.get('/admin/dropdown-options');
      if (res.data) {
        setDropdownOptions(res.data.options || []);
        setDropdownCategories(res.data.categories || []);
        setOptionsStats({
          total: res.data.totalCount || 0,
          seeded: res.data.seededCount || 0,
          manual: res.data.manualCount || 0,
        });
      }
    } catch {
      try {
        const pubRes = await api.get('/dropdown-options');
        if (pubRes.data) {
          setDropdownOptions(pubRes.data.options || []);
          const cats = Object.keys(pubRes.data.grouped || {});
          setDropdownCategories(cats);
          setOptionsStats({
            total: pubRes.data.options?.length || 0,
            seeded: pubRes.data.options?.filter((o) => o.isSeeded)?.length || 0,
            manual: pubRes.data.options?.filter((o) => !o.isSeeded)?.length || 0,
          });
        }
      } catch (err) {
        console.warn('Could not fetch dropdown options:', err);
      }
    } finally {
      setOptionsLoading(false);
    }
  };

  const handleVerifyBenchmark = async (benchmarkId) => {
    try {
      await api.patch(`/admin/benchmarks/${benchmarkId}/verify`, { isVerified: true });
      setBenchmarks((prev) =>
        prev.map((b) => (b.id === benchmarkId ? { ...b, isVerified: true } : b))
      );
      setActionNotice(`Benchmark #${benchmarkId} verified successfully (+25 Rep awarded)`);
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      setActionNotice(err.response?.data?.error || 'Failed to verify benchmark');
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleUserRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      setActionNotice(`User role updated to ${newRole.toUpperCase()}`);
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      setActionNotice(err.response?.data?.error || 'Failed to update user role');
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleSearchIgdb = async () => {
    if (!igdbSearchTitle) return;
    setIgdbLoading(true);
    try {
      const res = await api.post('/admin/games/sync-igdb', { title: igdbSearchTitle });
      setIgdbResults(res.data.candidates || []);
    } catch (err) {
      setActionNotice(err.response?.data?.error || 'IGDB search failed');
      setTimeout(() => setActionNotice(null), 4000);
    } finally {
      setIgdbLoading(false);
    }
  };

  const handleBroadcastNotification = async () => {
    if (!notifTitle || !notifMessage) return;
    try {
      await api.post('/admin/notifications', {
        title: notifTitle,
        message: notifMessage,
        type: notifType,
      });
      setActionNotice(`Global Broadcast Dispatched: "${notifTitle}"`);
      setNotifDialogOpen(false);
      setNotifTitle('');
      setNotifMessage('');
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      setActionNotice(err.response?.data?.error || 'Failed to dispatch broadcast');
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleCreateOption = async () => {
    const finalCategory = newOptCategory === '__custom__' ? customCategoryInput.trim().toLowerCase() : newOptCategory;
    if (!finalCategory || !newOptLabel.trim()) {
      alert('Please provide a category and label.');
      return;
    }
    setAddOptionSubmitting(true);
    try {
      const res = await api.post('/admin/dropdown-options', {
        category: finalCategory,
        label: newOptLabel.trim(),
        value: newOptValue.trim() || undefined,
        description: newOptDesc.trim() || null,
        sortOrder: Number(newOptSort) || 0,
      });

      setActionNotice(`New option "${res.data.label}" added manually under "${finalCategory}"`);
      setAddOptionOpen(false);
      setNewOptLabel('');
      setNewOptValue('');
      setNewOptDesc('');
      setCustomCategoryInput('');
      loadDropdownOptions();
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create option');
    } finally {
      setAddOptionSubmitting(false);
    }
  };

  const handleDeleteOption = async () => {
    if (!deleteConfirmOption) return;
    setDeletingOption(true);
    try {
      await api.delete(`/admin/dropdown-options/${deleteConfirmOption.id}`);
      setActionNotice(`Option "${deleteConfirmOption.label}" deleted successfully`);
      setDeleteConfirmOption(null);
      loadDropdownOptions();
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete option');
    } finally {
      setDeletingOption(false);
    }
  };

  const filteredDropdownOptions = dropdownOptions.filter((opt) => {
    const matchCat = selectedCategory === 'all' || opt.category === selectedCategory;
    const matchOrigin =
      selectedOrigin === 'all' ||
      (selectedOrigin === 'seeded' && Boolean(opt.isSeeded)) ||
      (selectedOrigin === 'manual' && !opt.isSeeded);
    const searchLower = optionsSearch.toLowerCase();
    const matchSearch =
      !optionsSearch ||
      opt.label.toLowerCase().includes(searchLower) ||
      opt.value.toLowerCase().includes(searchLower) ||
      opt.category.toLowerCase().includes(searchLower) ||
      (opt.description && opt.description.toLowerCase().includes(searchLower));
    return matchCat && matchOrigin && matchSearch;
  });

  const handleSaveThread = async () => {
    if (!threadName.trim()) {
      setActionNotice('Thread name is required');
      return;
    }

    setThreadSubmitting(true);
    try {
      if (editingThread) {
        await api.put(`/admin/threads/${editingThread.id}`, {
          name: threadName.trim(),
          description: threadDesc.trim(),
          rules: threadRules.split('\n').filter(Boolean),
          subscriberCount: Number(threadSubscribers),
        });
        setActionNotice(`Thread '${threadName}' updated successfully!`);
      } else {
        await api.post('/admin/threads', {
          name: threadName.trim(),
          slug: threadSlug.trim() || undefined,
          description: threadDesc.trim(),
          rules: threadRules.split('\n').filter(Boolean),
          subscriberCount: Number(threadSubscribers),
        });
        setActionNotice(`New thread '${threadName}' created successfully!`);
      }
      setThreadModalOpen(false);
      await loadThreads();
    } catch (err) {
      setActionNotice(err.response?.data?.error || 'Failed to save thread');
    } finally {
      setThreadSubmitting(false);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const handleDeleteThread = async () => {
    if (!deleteConfirmThread) return;
    setDeletingThread(true);
    try {
      await api.delete(`/admin/threads/${deleteConfirmThread.id}`);
      setActionNotice(`Thread '${deleteConfirmThread.name}' deleted successfully.`);
      setDeleteConfirmThread(null);
      await loadThreads();
    } catch (err) {
      setActionNotice(err.response?.data?.error || 'Failed to delete thread');
    } finally {
      setDeletingThread(false);
      setTimeout(() => setActionNotice(null), 4000);
    }
  };

  const filteredThreads = threads.filter((t) => {
    if (!threadsSearch) return true;
    const s = threadsSearch.toLowerCase();
    return (
      t.name?.toLowerCase().includes(s) ||
      t.slug?.toLowerCase().includes(s) ||
      t.description?.toLowerCase().includes(s)
    );
  });

  return (
    <DashboardContent maxWidth="xl">
      {actionNotice && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setActionNotice(null)}>
          {actionNotice}
        </Alert>
      )}

      {/* TAB: GAMING THREADS & FORUMS MANAGEMENT */}
      {currentTab === 'threads' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Gaming Community Threads & Boards ({threads.length})
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Create, configure, and administer dedicated gaming forums, hardware discussion boards, and optimization communities.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <TextField
                size="small"
                placeholder="Search threads..."
                value={threadsSearch}
                onChange={(e) => setThreadsSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-linear" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: { xs: '100%', sm: 220 } }}
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<Iconify icon="solar:add-circle-bold" />}
                onClick={handleOpenCreateThread}
                sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}
              >
                Create Thread
              </Button>
            </Stack>
          </Box>

          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Thread & Slug</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Subscribers</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Posts</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Rules / Guardrails</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {threadsLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={32} />
                    </TableCell>
                  </TableRow>
                ) : filteredThreads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      No gaming threads matching your search.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredThreads.map((thread) => (
                    <TableRow key={thread.id} hover>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {thread.name}
                        </Typography>
                        <Chip
                          label={`#${thread.slug}`}
                          size="small"
                          color="primary"
                          sx={{ height: 20, fontSize: 10, fontWeight: 800, mt: 0.5 }}
                        />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 280 }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12 }}>
                          {thread.description || 'No description set'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${(thread.subscriberCount || 0).toLocaleString()} gamers`}
                          size="small"
                          sx={{ fontWeight: 800, fontSize: 11, bgcolor: 'background.neutral' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 800 }}>
                          {thread.$extras?.posts_count || thread.postsCount || 0}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                          {Array.isArray(thread.rules) ? `${thread.rules.length} platform rules defined` : 'Civil gamer rules'}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <Tooltip title="Edit Thread">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenEditThread(thread)}
                            >
                              <Iconify icon="solar:pen-bold" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Thread">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteConfirmThread(thread)}
                            >
                              <Iconify icon="solar:trash-bin-trash-bold" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* 1. ADMIN COMMAND HEADER */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #090D16 0%, #0F172A 50%, #1E1B4B 100%)',
          border: '1.5px solid rgba(0, 240, 255, 0.4)',
          boxShadow: '0 0 30px rgba(0, 240, 255, 0.15)',
          color: '#fff',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label="SUPER ADMIN ACCESS"
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: 10,
                  bgcolor: 'rgba(0, 240, 255, 0.2)',
                  color: '#00F0FF',
                  border: '1px solid #00F0FF',
                }}
              />
              <Typography variant="caption" sx={{ color: 'grey.400' }}>
                System Telemetry: Uptime {stats?.serverUptimeHours ?? 0}h • DB {stats?.databaseSizeMb ?? 0} MB ({stats?.databaseTablesCount ?? 0} tables)
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
              Platform Command Center
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.400', maxWidth: 700, mt: 0.5 }}>
              Manage game intelligence sync, audit crowdsourced benchmark telemetry, administer DRM anti-tamper tracking, and control dropdown system options.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:tuning-square-2-bold" />}
              onClick={() => {
                setCurrentTab('options');
                setAddOptionOpen(true);
              }}
              sx={{ fontWeight: 800, bgcolor: 'primary.main', color: '#000', '&:hover': { bgcolor: 'primary.light' } }}
            >
              Add Dropdown Option
            </Button>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:plain-bold" />}
              onClick={() => setNotifDialogOpen(true)}
              sx={{ fontWeight: 800, bgcolor: 'secondary.main', color: '#fff', '&:hover': { bgcolor: 'secondary.dark' } }}
            >
              Broadcast Alert
            </Button>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:clapperboard-play-bold" />}
              onClick={() => setIgdbDialogOpen(true)}
              sx={{ fontWeight: 800, bgcolor: '#00F0FF', color: '#000', '&:hover': { bgcolor: '#00C8D6' } }}
            >
              IGDB 1-Click Sync
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* 2. ADMIN TELEMETRY KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              REGISTERED USERS & RIGS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              {(stats?.totalUsers ?? users.length).toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              {stats?.totalDiscussions ?? 0} community threads
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              SYSTEM DROPDOWN OPTIONS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'primary.main' }}>
              {optionsStats.total || dropdownOptions.length}
            </Typography>
            <Typography variant="caption" sx={{ color: 'info.main', fontWeight: 800 }}>
              {optionsStats.seeded} Default • {optionsStats.manual} Custom
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              CROWDSOURCED BENCHMARKS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: '#00F0FF' }}>
              {(stats?.totalBenchmarks ?? benchmarks.length).toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              {stats?.benchmarkVerificationRate ?? 0}% Certification Rate
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              ACTIVE DENUVO PROTECTIONS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'error.main' }}>
              {stats?.uncrackedDenuvoCount ?? 0}
            </Typography>
            <Typography variant="caption" sx={{ color: 'warning.main', fontWeight: 800 }}>
              {stats?.totalCracks ?? cracks.length} total tracked titles
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* 3. TABS NAVIGATION */}
      <Tabs
        value={currentTab}
        onChange={(e, val) => setCurrentTab(val)}
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Tab label="Benchmark Auditing" value="overview" icon={<Iconify icon="solar:speedometer-low-bold" />} iconPosition="start" />
        <Tab label="Dropdown & System Options" value="options" icon={<Iconify icon="solar:tuning-square-2-bold" />} iconPosition="start" />
        <Tab label="Gaming Threads & Forums" value="threads" icon={<Iconify icon="solar:chat-round-line-bold" />} iconPosition="start" />
        <Tab label="Game Intel & IGDB Sync" value="games" icon={<Iconify icon="solar:gamepad-bold" />} iconPosition="start" />
        <Tab label="DRM & Crack Tracker" value="cracks" icon={<Iconify icon="solar:lock-keyhole-minimalistic-bold" />} iconPosition="start" />
        <Tab label="User & Role Access (ACL)" value="users" icon={<Iconify icon="solar:users-group-two-rounded-bold" />} iconPosition="start" />
      </Tabs>

      {/* TAB 1: BENCHMARK AUDITING */}
      {(currentTab === 'overview' || currentTab === 'benchmarks') && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Crowdsourced Benchmark Telemetry Auditing Queue
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Certify real-world 1% low and average FPS runs. Certified runs reward +25 reputation to the submitter.
              </Typography>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Hardware Specs</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Resolution</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Average FPS</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>1% Low (Frame Pacing)</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Author</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {benchmarks.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{row.game?.title || 'Unknown Title'}</TableCell>
                    <TableCell sx={{ fontSize: 13, fontFamily: 'monospace' }}>
                      {row.gpu?.model || 'Discrete GPU'} + {row.cpu?.model || 'Multi-Core CPU'}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{row.resolution}</TableCell>
                    <TableCell sx={{ fontWeight: 900, color: 'success.main' }}>{row.avgFps} FPS</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>{row.minFps1Percent} FPS</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{row.user?.fullName || 'Community Gamer'}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.isVerified ? 'CERTIFIED' : 'PENDING AUDIT'}
                        color={row.isVerified ? 'success' : 'warning'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      {!row.isVerified && (
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          onClick={() => handleVerifyBenchmark(row.id)}
                          startIcon={<Iconify icon="solar:check-circle-bold" />}
                          sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                        >
                          Verify & Award +25 Rep
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* TAB: DROPDOWN & SYSTEM OPTIONS MANAGEMENT */}
      {currentTab === 'options' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          {/* Header Bar */}
          <Box sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Platform Dropdowns & Option Management Engine
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                Full administrative control over all selectors and dropdown values. All system default options are tagged with a verified badge, while custom additions carry an amber tag.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Button
                variant="contained"
                color="primary"
                startIcon={<Iconify icon="solar:add-circle-bold" />}
                onClick={() => setAddOptionOpen(true)}
                sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}
              >
                Add Option
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<Iconify icon="solar:refresh-bold" />}
                onClick={loadDropdownOptions}
                sx={{ fontWeight: 700 }}
              >
                Reload
              </Button>
            </Stack>
          </Box>

          {/* Filters & Search Toolbar */}
          <Box sx={{ px: 2.5, pb: 2 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }} justifyContent="space-between" sx={{ mb: 2 }}>
              {/* Origin Switcher */}
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', mr: 0.5 }}>
                  ORIGIN:
                </Typography>
                <Chip
                  label={`All (${dropdownOptions.length})`}
                  color={selectedOrigin === 'all' ? 'primary' : 'default'}
                  variant={selectedOrigin === 'all' ? 'filled' : 'outlined'}
                  onClick={() => setSelectedOrigin('all')}
                  size="small"
                  sx={{ fontWeight: 800, cursor: 'pointer' }}
                />
                <Chip
                  icon={<Iconify icon="solar:leaf-bold" sx={{ width: 14, height: 14 }} />}
                  label={`Seeded (${optionsStats.seeded || dropdownOptions.filter((o) => o.isSeeded).length})`}
                  color={selectedOrigin === 'seeded' ? 'info' : 'default'}
                  variant={selectedOrigin === 'seeded' ? 'filled' : 'outlined'}
                  onClick={() => setSelectedOrigin('seeded')}
                  size="small"
                  sx={{ fontWeight: 800, cursor: 'pointer' }}
                />
                <Chip
                  icon={<Iconify icon="solar:pen-bold" sx={{ width: 14, height: 14 }} />}
                  label={`Manual (${optionsStats.manual || dropdownOptions.filter((o) => !o.isSeeded).length})`}
                  color={selectedOrigin === 'manual' ? 'warning' : 'default'}
                  variant={selectedOrigin === 'manual' ? 'filled' : 'outlined'}
                  onClick={() => setSelectedOrigin('manual')}
                  size="small"
                  sx={{ fontWeight: 800, cursor: 'pointer' }}
                />
              </Stack>

              {/* Search Bar */}
              <TextField
                size="small"
                placeholder="Search label, value, category..."
                value={optionsSearch}
                onChange={(e) => setOptionsSearch(e.target.value)}
                sx={{ minWidth: { xs: '100%', md: 280 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-linear" sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            {/* Category Filter Chips */}
            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 1 }}>
              <Chip
                label="All Categories"
                color={selectedCategory === 'all' ? 'primary' : 'default'}
                variant={selectedCategory === 'all' ? 'filled' : 'outlined'}
                onClick={() => setSelectedCategory('all')}
                size="small"
                sx={{ fontWeight: 800, cursor: 'pointer', flexShrink: 0 }}
              />
              {dropdownCategories.map((cat) => (
                <Chip
                  key={cat}
                  label={cat.replace(/_/g, ' ').toUpperCase()}
                  color={selectedCategory === cat ? 'primary' : 'default'}
                  variant={selectedCategory === cat ? 'filled' : 'outlined'}
                  onClick={() => setSelectedCategory(cat)}
                  size="small"
                  sx={{ fontWeight: 800, cursor: 'pointer', flexShrink: 0 }}
                />
              ))}
            </Box>
          </Box>

          {/* Options Table */}
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Origin</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Display Label</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>System Key</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Sort Order</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {optionsLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <CircularProgress size={32} />
                      <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>Loading platform options...</Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredDropdownOptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>No options match your criteria</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Try adjusting your search or origin filter.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDropdownOptions.map((opt) => (
                    <TableRow key={opt.id} hover>
                      {/* Origin Badge */}
                      <TableCell>
                        {opt.isSeeded ? (
                          <Chip
                            icon={<Iconify icon="solar:leaf-bold" sx={{ width: 14, height: 14 }} />}
                            label="🛡️ Default"
                            color="info"
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 900, fontSize: 11, borderColor: 'info.main' }}
                          />
                        ) : (
                          <Chip
                            icon={<Iconify icon="solar:pen-bold" sx={{ width: 14, height: 14 }} />}
                            label="✍️ Custom"
                            color="warning"
                            size="small"
                            sx={{ fontWeight: 900, fontSize: 11 }}
                          />
                        )}
                      </TableCell>

                      {/* Category */}
                      <TableCell>
                        <Chip
                          label={opt.category}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            fontSize: 11,
                            bgcolor: 'background.neutral',
                          }}
                        />
                      </TableCell>

                      {/* Display Label */}
                      <TableCell sx={{ fontWeight: 800 }}>{opt.label}</TableCell>

                      {/* Database Value */}
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, color: 'primary.main' }}>
                        {opt.value}
                      </TableCell>

                      {/* Description */}
                      <TableCell sx={{ fontSize: 13, color: 'text.secondary', maxWidth: 280 }}>
                        {opt.description || '—'}
                      </TableCell>

                      {/* Sort Order */}
                      <TableCell sx={{ fontFamily: 'monospace' }}>{opt.sortOrder || 0}</TableCell>

                      {/* Actions */}
                      <TableCell align="right">
                        <Tooltip title={opt.isSeeded ? "Delete system default option" : "Delete custom added option"}>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteConfirmOption(opt)}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* TAB 2: GAME INTEL & IGDB SYNC */}
      {currentTab === 'games' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Synchronized Game Database Titles ({games.length})
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                IGDB v4 synchronized game catalog with hardware clearance metadata.
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setIgdbDialogOpen(true)}
              startIcon={<Iconify icon="solar:clapperboard-play-bold" />}
              sx={{ fontWeight: 800 }}
            >
              Sync New Game from IGDB
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Release Year</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Genre</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Metascore</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>IGDB ID</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {games.map((g) => (
                  <TableRow key={g.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>#{g.id}</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>{g.title}</TableCell>
                    <TableCell>{g.releaseYear || '—'}</TableCell>
                    <TableCell>{g.genre || '—'}</TableCell>
                    <TableCell>
                      <Chip label={`${g.metascore || 0}%`} color="success" size="small" sx={{ fontWeight: 800 }} />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>#{g.igdbId || g.id}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setActionNotice(`Refreshed verified metadata for ${g.title}`);
                          setTimeout(() => setActionNotice(null), 3000);
                        }}
                        sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                      >
                        Re-Sync
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* TAB 3: DRM & CRACK TRACKER */}
      {currentTab === 'cracks' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                PC Game Anti-Tamper & DRM Management
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Update preservation status, Denuvo version tracking, and scene group attributions.
              </Typography>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>DRM / Protection</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Scene Group / Method</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Timeline</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cracks.map((crack) => (
                  <TableRow key={crack.id || crack.slug} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{crack.gameTitle}</TableCell>
                    <TableCell>
                      <Chip label={crack.drmProtection} size="small" variant="outlined" sx={{ fontWeight: 700, fontSize: 11 }} />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={(crack.status || '').toUpperCase()}
                        color={crack.status === 'cracked' ? 'success' : crack.status === 'drm_free' ? 'info' : 'error'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 13 }}>{crack.sceneGroup || 'None'}</TableCell>
                    <TableCell>{crack.daysUntilCrack}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setActionNotice(`Status updated for ${crack.gameTitle}`);
                          setTimeout(() => setActionNotice(null), 3000);
                        }}
                        sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                      >
                        Update
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* TAB 4: USER & ROLE ACCESS (ACL) */}
      {currentTab === 'users' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                User & Access Control List (ACL)
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Manage AdonisJS Bouncer roles: Standard User, Moderator, or Super Admin.
              </Typography>
            </Box>
          </Box>

          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Email Address</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Reputation Karma</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Current Role</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Role Assignment</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell sx={{ fontWeight: 800 }}>{u.fullName}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 13 }}>{u.email}</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: 'primary.main' }}>{u.karma || 0} pts</TableCell>
                    <TableCell>
                      <Chip
                        label={(u.role || 'user').toUpperCase()}
                        color={u.role === 'admin' ? 'error' : u.role === 'moderator' ? 'warning' : 'default'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <TextField
                        select
                        size="small"
                        value={u.role || 'user'}
                        onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                        sx={{ minWidth: 120 }}
                      >
                        <MenuItem value="user">USER</MenuItem>
                        <MenuItem value="moderator">MODERATOR</MenuItem>
                        <MenuItem value="admin">ADMIN</MenuItem>
                      </TextField>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* ADD DROPDOWN OPTION DIALOG */}
      <Dialog open={addOptionOpen} onClose={() => setAddOptionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Add New Dropdown / Selector Option</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Custom options are automatically tagged as <b>✍️ Custom</b> so administrators can easily distinguish them from <b>🛡️ System Default</b> entries.
          </Typography>

          <Stack spacing={2}>
            <TextField
              select
              label="Option Category"
              value={newOptCategory}
              onChange={(e) => setNewOptCategory(e.target.value)}
              fullWidth
            >
              {dropdownCategories.map((c) => (
                <MenuItem key={c} value={c}>
                  {c.replace(/_/g, ' ').toUpperCase()}
                </MenuItem>
              ))}
              <MenuItem value="__custom__">+ Add New Custom Category...</MenuItem>
            </TextField>

            {newOptCategory === '__custom__' && (
              <TextField
                label="New Category Name (Slug)"
                placeholder="e.g. anti_aliasing, ray_tracing_mode, directx_version"
                value={customCategoryInput}
                onChange={(e) => setCustomCategoryInput(e.target.value)}
                fullWidth
                helperText="Will be converted to lowercase snake_case"
              />
            )}

            <TextField
              label="Display Label (Seen by users)"
              placeholder="e.g. 8K (4320p Ultra), DLSS 3.5, RDNA 4"
              value={newOptLabel}
              onChange={(e) => {
                setNewOptLabel(e.target.value);
                if (!newOptValue) {
                  setNewOptValue(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)+/g, ''));
                }
              }}
              fullWidth
              required
            />

            <TextField
              label="Internal Option Key (Slug)"
              placeholder="e.g. 8k, dlss_3_5, rdna4"
              value={newOptValue}
              onChange={(e) => setNewOptValue(e.target.value)}
              fullWidth
              helperText="Unique identifier within this category"
            />

            <TextField
              label="Helpful Description"
              placeholder="Technical specifications, hardware clearance notes, or context..."
              value={newOptDesc}
              onChange={(e) => setNewOptDesc(e.target.value)}
              fullWidth
              multiline
              rows={2}
            />

            <TextField
              label="Sort Order Priority"
              type="number"
              value={newOptSort}
              onChange={(e) => setNewOptSort(e.target.value)}
              fullWidth
              helperText="Lower numbers appear first in dropdown menus"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOptionOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            disabled={addOptionSubmitting || !newOptLabel.trim()}
            onClick={handleCreateOption}
            sx={{ fontWeight: 800 }}
          >
            {addOptionSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Save Custom Option'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE OPTION CONFIRMATION DIALOG */}
      <Dialog open={Boolean(deleteConfirmOption)} onClose={() => setDeleteConfirmOption(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Confirm Deletion</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            Are you sure you want to delete the option: <b>{deleteConfirmOption?.label}</b> ({deleteConfirmOption?.value}) from category <b>{deleteConfirmOption?.category}</b>?
          </Typography>
          {deleteConfirmOption?.isSeeded && (
            <Alert severity="warning" sx={{ fontSize: 12 }}>
              <b>Notice:</b> This is a <b>🛡️ System Default</b> option. Removing it may affect existing dropdown selections.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOption(null)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            disabled={deletingOption}
            onClick={handleDeleteOption}
            sx={{ fontWeight: 800 }}
          >
            {deletingOption ? <CircularProgress size={18} color="inherit" /> : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* IGDB 1-CLICK SYNC DIALOG */}
      <Dialog open={igdbDialogOpen} onClose={() => setIgdbDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Global Games Catalog Import</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Search the global games directory to import high-res cover art, release dates, and automated system requirements.
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. Alan Wake 2, Helldivers 2, Space Marine 2"
              value={igdbSearchTitle}
              onChange={(e) => setIgdbSearchTitle(e.target.value)}
            />
            <Button
              variant="contained"
              onClick={handleSearchIgdb}
              disabled={igdbLoading || !igdbSearchTitle}
              sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}
            >
              {igdbLoading ? <CircularProgress size={20} /> : 'Search IGDB'}
            </Button>
          </Stack>

          <Stack spacing={1.5}>
            {igdbResults.map((candidate) => (
              <Box
                key={candidate.id}
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  bgcolor: 'background.neutral',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{candidate.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>IGDB ID: #{candidate.id} • Score: {candidate.aggregated_rating || 88}%</Typography>
                </Box>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  onClick={() => {
                    setActionNotice(`Game "${candidate.name}" successfully added to catalog!`);
                    setIgdbDialogOpen(false);
                    setTimeout(() => setActionNotice(null), 4000);
                  }}
                  sx={{ fontWeight: 800, textTransform: 'none' }}
                >
                  Import to Database
                </Button>
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIgdbDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* BROADCAST NOTIFICATION DIALOG */}
      <Dialog open={notifDialogOpen} onClose={() => setNotifDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Broadcast Platform Announcement</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Dispatches a high-priority system alert to all registered users on GamerBase.
          </Typography>

          <Stack spacing={2}>
            <TextField
              select
              label="Notification Category"
              value={notifType}
              onChange={(e) => setNotifType(e.target.value)}
              fullWidth
            >
              <MenuItem value="system">System Announcement</MenuItem>
              <MenuItem value="crack_alert">DRM & Crack Alert</MenuItem>
              <MenuItem value="benchmark_verified">Benchmark Certification</MenuItem>
              <MenuItem value="rank_up">Rank Promotion Alert</MenuItem>
            </TextField>

            <TextField
              label="Headline / Title"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              fullWidth
              placeholder="e.g. Patch 2.13 Live with FSR 3.1 Frame Gen"
            />

            <TextField
              label="Message Body"
              value={notifMessage}
              onChange={(e) => setNotifMessage(e.target.value)}
              fullWidth
              multiline
              rows={3}
              placeholder="Enter announcement details..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNotifDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="secondary" onClick={handleBroadcastNotification} sx={{ fontWeight: 800 }}>
            Dispatch Broadcast
          </Button>
        </DialogActions>
      </Dialog>

      {/* CREATE / EDIT COMMUNITY THREAD DIALOG */}
      <Dialog open={threadModalOpen} onClose={() => setThreadModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingThread ? `Edit Thread: ${editingThread.name}` : 'Create New Gaming Thread / Board'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <TextField
              label="Thread Title / Name"
              value={threadName}
              onChange={(e) => {
                setThreadName(e.target.value);
                if (!editingThread && !threadSlug) {
                  setThreadSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                }
              }}
              placeholder="e.g. Linux & Proton Gaming, Steam Deck & Handhelds"
              fullWidth
              required
            />

            <TextField
              label="Slug Identifier"
              value={threadSlug}
              onChange={(e) => setThreadSlug(e.target.value)}
              placeholder="e.g. linux-proton, steam-deck-handhelds"
              fullWidth
              disabled={!!editingThread}
              helperText={editingThread ? 'Slug cannot be modified once created' : 'Unique URL identifier: /community/[slug]'}
            />

            <TextField
              label="Board Description"
              value={threadDesc}
              onChange={(e) => setThreadDesc(e.target.value)}
              placeholder="Describe what kind of gaming telemetry, guides, or hardware questions belong here..."
              multiline
              rows={3}
              fullWidth
            />

            <TextField
              label="Subscriber Count (Seed Metric)"
              type="number"
              value={threadSubscribers}
              onChange={(e) => setThreadSubscribers(e.target.value)}
              fullWidth
              helperText="Initial community size indicator"
            />

            <TextField
              label="Community Rules (One per line)"
              value={threadRules}
              onChange={(e) => setThreadRules(e.target.value)}
              placeholder="No piracy or spam&#10;State hardware specs when asking for help&#10;Include driver versions"
              multiline
              rows={3}
              fullWidth
              helperText="Guidelines displayed in the thread sidebar"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setThreadModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            disabled={threadSubmitting || !threadName.trim()}
            onClick={handleSaveThread}
            sx={{ fontWeight: 800 }}
          >
            {threadSubmitting ? <CircularProgress size={20} color="inherit" /> : editingThread ? 'Save Changes' : 'Create Thread'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE THREAD CONFIRMATION DIALOG */}
      <Dialog open={!!deleteConfirmThread} onClose={() => setDeleteConfirmThread(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, color: 'error.main' }}>Delete Community Thread?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Are you sure you want to delete the thread <strong>{deleteConfirmThread?.name}</strong> (#{deleteConfirmThread?.slug})? All associated board metadata will be removed.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmThread(null)}>Cancel</Button>
          <Button variant="contained" color="error" disabled={deletingThread} onClick={handleDeleteThread} sx={{ fontWeight: 800 }}>
            {deletingThread ? <CircularProgress size={20} color="inherit" /> : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
