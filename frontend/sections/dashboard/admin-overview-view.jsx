'use client';

import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Checkbox from '@mui/material/Checkbox';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import Skeleton from '@mui/material/Skeleton';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { Chart, useChart } from 'src/components/chart';
import { AnimatedCounter } from 'src/components/animate/animated-counter';
import { GameLookupAutocomplete } from 'src/components/games/game-lookup-autocomplete';
import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { getGamePlatformInfo, formatMetascore } from 'src/utils/game-platform';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

export function AdminOverviewView({ defaultTab = 'overview' }) {
  const [currentTab, setCurrentTab] = useState(defaultTab);
  const [stats, setStats] = useState(null);
  const [chartsData, setChartsData] = useState(null);
  const [recentActivity, setRecentActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState(null);
  const [errorNotice, setErrorNotice] = useState(null);

  // =========================================================================
  // 1. USERS & ACL + BAN/UNBAN STATE
  // =========================================================================
  const [users, setUsers] = useState([]);
  const [usersMeta, setUsersMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 20 });
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearch, setUsersSearch] = useState('');
  const [usersRoleFilter, setUsersRoleFilter] = useState('all');
  const [usersStatusFilter, setUsersStatusFilter] = useState('all');
  const [usersTypeFilter, setUsersTypeFilter] = useState('all');
  const [usersPage, setUsersPage] = useState(1);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [selectedSubmissionIds, setSelectedSubmissionIds] = useState([]);

  const handleSelectAllUsers = (e) => {
    setSelectedUserIds(e.target.checked ? users.map((u) => u.id) : []);
  };

  const handleSelectUser = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkUserAction = async (action) => {
    if (selectedUserIds.length === 0) return;
    try {
      const res = await api.post('/admin/users/bulk-action', {
        userIds: selectedUserIds,
        action,
      });
      alert(res.data?.message || `Bulk ${action} completed successfully!`);
      setSelectedUserIds([]);
      loadUsers(usersPage, false);
      loadStatsAndCharts();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || `Failed to perform bulk ${action}`);
    }
  };

  const handleSelectAllSubmissions = (e) => {
    setSelectedSubmissionIds(e.target.checked ? crackSubmissions.map((s) => s.id) : []);
  };

  const handleSelectSubmission = (id) => {
    setSelectedSubmissionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkSubmissionsAction = async (action) => {
    if (selectedSubmissionIds.length === 0) return;
    try {
      const res = await api.post('/admin/crack-submissions/bulk-action', {
        submissionIds: selectedSubmissionIds,
        action,
      });
      alert(res.data?.message || `Bulk ${action} completed!`);
      setSelectedSubmissionIds([]);
      loadCrackSubmissions();
      loadStatsAndCharts();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || `Failed to bulk ${action} submissions`);
    }
  };

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'user',
    karma: 10,
  });
  const [userSubmitting, setUserSubmitting] = useState(false);

  const [banDialogUser, setBanDialogUser] = useState(null);
  const [banReason, setBanReason] = useState('');
  const [banSubmitting, setBanSubmitting] = useState(false);

  const [deleteConfirmUser, setDeleteConfirmUser] = useState(null);

  // =========================================================================
  // 2. GAMES CATALOG & IGDB SYNC STATE
  // =========================================================================
  const [games, setGames] = useState([]);
  const [gamesMeta, setGamesMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 20 });
  const [gamesLoading, setGamesLoading] = useState(false);
  const [gamesSearch, setGamesSearch] = useState('');
  const [gamesPage, setGamesPage] = useState(1);

  const [gameModalOpen, setGameModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [gameForm, setGameForm] = useState({
    title: '',
    slug: '',
    genre: 'Action RPG',
    releaseYear: 2025,
    metascore: 85,
    coverImage: '',
    summary: '',
  });
  const [gameSubmitting, setGameSubmitting] = useState(false);
  const [deleteConfirmGame, setDeleteConfirmGame] = useState(null);

  const [igdbDialogOpen, setIgdbDialogOpen] = useState(false);
  const [igdbSearchTitle, setIgdbSearchTitle] = useState('');
  const [igdbLoading, setIgdbLoading] = useState(false);
  const [igdbImportingId, setIgdbImportingId] = useState(null);
  const [igdbResults, setIgdbResults] = useState([]);

  // =========================================================================
  // 3. BENCHMARKS AUDITING STATE
  // =========================================================================
  const [benchmarks, setBenchmarks] = useState([]);
  const [benchmarksMeta, setBenchmarksMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 20 });
  const [benchmarksLoading, setBenchmarksLoading] = useState(false);
  const [benchmarksSearch, setBenchmarksSearch] = useState('');
  const [benchmarksStatus, setBenchmarksStatus] = useState('all');
  const [benchmarksResolution, setBenchmarksResolution] = useState('all');
  const [benchmarksPage, setBenchmarksPage] = useState(1);

  const [editBenchmarkRow, setEditBenchmarkRow] = useState(null);
  const [benchEditForm, setBenchEditForm] = useState({
    avgFps: 60,
    minFps1Percent: 48,
    resolution: '1440p',
    graphicsPreset: 'Ultra',
    notes: '',
    isVerified: true,
  });

  // =========================================================================
  // 4. DRM & CRACK TRACKER + COMMUNITY SUBMISSIONS STATE
  // =========================================================================
  const [cracks, setCracks] = useState([]);
  const [cracksMeta, setCracksMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 20 });
  const [cracksLoading, setCracksLoading] = useState(false);
  const [cracksSearch, setCracksSearch] = useState('');
  const [cracksStatusFilter, setCracksStatusFilter] = useState('all');
  const [cracksPage, setCracksPage] = useState(1);

  const [crackSubmissions, setCrackSubmissions] = useState([]);
  const [crackSubmissionsStatus, setCrackSubmissionsStatus] = useState('pending');
  const [cracksSubTab, setCracksSubTab] = useState('releases');

  const [crackDialogOpen, setCrackDialogOpen] = useState(false);
  const [crackSubmitting, setCrackSubmitting] = useState(false);
  const [crackForm, setCrackForm] = useState({
    gameTitle: '',
    slug: '',
    drmProtection: 'Denuvo v18',
    status: 'cracked',
    sceneGroup: '',
    daysUntilCrack: 'Day 0',
    performanceImpact: '',
    notes: '',
  });

  // =========================================================================
  // 5. GAMING COMMUNITY THREADS (BOARDS) & POSTS MODERATION STATE
  // =========================================================================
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

  const [posts, setPosts] = useState([]);
  const [postsMeta, setPostsMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 20 });
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsSearch, setPostsSearch] = useState('');
  const [postsPage, setPostsPage] = useState(1);

  // =========================================================================
  // 6. BROADCASTS & MASS COMMUNICATIONS QUEUE STATE
  // =========================================================================
  const [notificationsList, setNotificationsList] = useState([]);
  const [notificationsMeta, setNotificationsMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 20 });
  const [notificationsSearch, setNotificationsSearch] = useState('');
  const [notifDialogOpen, setNotifDialogOpen] = useState(false);
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState('system');
  const [notifAudience, setNotifAudience] = useState('all');
  const [notifChannel, setNotifChannel] = useState('both');
  const [notifSubmitting, setNotifSubmitting] = useState(false);

  // =========================================================================
  // 7. DROPDOWN OPTIONS CRUD STATE
  // =========================================================================
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [dropdownCategories, setDropdownCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOrigin, setSelectedOrigin] = useState('all');
  const [optionsSearch, setOptionsSearch] = useState('');
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionsStats, setOptionsStats] = useState({ total: 0, seeded: 0, manual: 0 });
  const [optionsVisibleCount, setOptionsVisibleCount] = useState(25);

  const [addOptionOpen, setAddOptionOpen] = useState(false);
  const [editingOption, setEditingOption] = useState(null);
  const [newOptCategory, setNewOptCategory] = useState('resolution');
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [newOptLabel, setNewOptLabel] = useState('');
  const [newOptValue, setNewOptValue] = useState('');
  const [newOptDesc, setNewOptDesc] = useState('');
  const [newOptSort, setNewOptSort] = useState(0);
  const [addOptionSubmitting, setAddOptionSubmitting] = useState(false);
  const [deleteConfirmOption, setDeleteConfirmOption] = useState(null);
  const [deletingOption, setDeletingOption] = useState(false);

  const showSuccess = (msg) => {
    setActionNotice(msg);
    setErrorNotice(null);
    setTimeout(() => setActionNotice(null), 4500);
  };

  const showError = (msg) => {
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(null), 5000);
  };

  useEffect(() => {
    if (defaultTab) {
      setCurrentTab(defaultTab);
    }
  }, [defaultTab]);

  // =========================================================================
  // DATA LOADERS WITH SEARCH, FILTERS & PAGINATION
  // =========================================================================
  const loadStatsAndCharts = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await api.get('/admin/stats');
      if (res.data) {
        setStats(res.data.overview || null);
        setChartsData(res.data.charts || null);
        setRecentActivity(res.data.recentActivity || null);
      }
    } catch (e) {
      console.warn('Stats load warning:', e);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadUsers = useCallback(
    async (targetPage = usersPage, append = false) => {
      setUsersLoading(true);
      try {
        const res = await api.get('/admin/users', {
          params: {
            page: targetPage,
            limit: 20,
            q: usersSearch || undefined,
            role: usersRoleFilter !== 'all' ? usersRoleFilter : undefined,
            status: usersStatusFilter !== 'all' ? usersStatusFilter : undefined,
            userType: usersTypeFilter !== 'all' ? usersTypeFilter : undefined,
          },
        });
        const list = res.data?.data || res.data || [];
        setUsers((prev) => (append ? [...prev, ...(Array.isArray(list) ? list : [])] : Array.isArray(list) ? list : []));
        if (res.data?.meta) setUsersMeta({ ...res.data.meta, counts: res.data?.counts });
      } catch (e) {
        console.warn('Users load error:', e);
      } finally {
        setUsersLoading(false);
      }
    },
    [usersPage, usersSearch, usersRoleFilter, usersStatusFilter, usersTypeFilter]
  );

  const loadGames = useCallback(
    async (targetPage = gamesPage, append = false) => {
      setGamesLoading(true);
      try {
        const res = await api.get('/admin/games', {
          params: {
            page: targetPage,
            limit: 20,
            q: gamesSearch || undefined,
          },
        });
        const list = res.data?.data || res.data || [];
        setGames((prev) => (append ? [...prev, ...(Array.isArray(list) ? list : [])] : Array.isArray(list) ? list : []));
        if (res.data?.meta) setGamesMeta(res.data.meta);
      } catch (e) {
        console.warn('Games load error:', e);
      } finally {
        setGamesLoading(false);
      }
    },
    [gamesPage, gamesSearch]
  );

  const loadBenchmarks = useCallback(
    async (targetPage = benchmarksPage, append = false) => {
      setBenchmarksLoading(true);
      try {
        const res = await api.get('/admin/benchmarks', {
          params: {
            page: targetPage,
            limit: 20,
            q: benchmarksSearch || undefined,
            status: benchmarksStatus !== 'all' ? benchmarksStatus : undefined,
            resolution: benchmarksResolution !== 'all' ? benchmarksResolution : undefined,
          },
        });
        const list = res.data?.data || res.data || [];
        setBenchmarks((prev) =>
          append ? [...prev, ...(Array.isArray(list) ? list : [])] : Array.isArray(list) ? list : []
        );
        if (res.data?.meta) setBenchmarksMeta(res.data.meta);
      } catch (e) {
        console.warn('Benchmarks load error:', e);
      } finally {
        setBenchmarksLoading(false);
      }
    },
    [benchmarksPage, benchmarksSearch, benchmarksStatus, benchmarksResolution]
  );

  const loadCracks = useCallback(
    async (targetPage = cracksPage, append = false) => {
      setCracksLoading(true);
      try {
        const [cracksRes, subsRes] = await Promise.allSettled([
          api.get('/admin/cracks', {
            params: {
              page: targetPage,
              limit: 20,
              q: cracksSearch || undefined,
              status: cracksStatusFilter !== 'all' ? cracksStatusFilter : undefined,
            },
          }),
          api.get('/admin/crack-submissions', {
            params: {
              page: 1,
              limit: 25,
              status: crackSubmissionsStatus,
            },
          }),
        ]);

        if (cracksRes.status === 'fulfilled') {
          const list = cracksRes.value.data?.data || cracksRes.value.data || [];
          setCracks((prev) =>
            append ? [...prev, ...(Array.isArray(list) ? list : [])] : Array.isArray(list) ? list : []
          );
          if (cracksRes.value.data?.meta) setCracksMeta(cracksRes.value.data.meta);
        }

        if (subsRes.status === 'fulfilled') {
          const sList = subsRes.value.data?.data || subsRes.value.data || [];
          setCrackSubmissions(Array.isArray(sList) ? sList : []);
        }
      } catch (e) {
        console.warn('Cracks load error:', e);
      } finally {
        setCracksLoading(false);
      }
    },
    [cracksPage, cracksSearch, cracksStatusFilter, crackSubmissionsStatus]
  );

  const loadThreadsAndPosts = useCallback(
    async (targetPostsPage = postsPage, appendPosts = false) => {
      setThreadsLoading(true);
      setPostsLoading(true);
      try {
        const [threadsRes, postsRes] = await Promise.allSettled([
          api.get('/admin/threads', { params: { q: threadsSearch || undefined } }),
          api.get('/admin/posts', {
            params: {
              page: targetPostsPage,
              limit: 20,
              q: postsSearch || undefined,
            },
          }),
        ]);

        if (threadsRes.status === 'fulfilled') {
          const tList = threadsRes.value.data?.data || threadsRes.value.data || [];
          setThreads(Array.isArray(tList) ? tList : []);
        }

        if (postsRes.status === 'fulfilled') {
          const pList = postsRes.value.data?.data || postsRes.value.data || [];
          setPosts((prev) =>
            appendPosts ? [...prev, ...(Array.isArray(pList) ? pList : [])] : Array.isArray(pList) ? pList : []
          );
          if (postsRes.value.data?.meta) setPostsMeta(postsRes.value.data.meta);
        }
      } catch (e) {
        console.warn('Threads/posts load error:', e);
      } finally {
        setThreadsLoading(false);
        setPostsLoading(false);
      }
    },
    [threadsSearch, postsPage, postsSearch]
  );

  const loadNotifications = useCallback(async () => {
    try {
      const res = await api.get('/admin/notifications', {
        params: { page: 1, limit: 25, q: notificationsSearch || undefined },
      });
      const list = res.data?.data || res.data || [];
      setNotificationsList(Array.isArray(list) ? list : []);
      if (res.data?.meta) setNotificationsMeta(res.data.meta);
    } catch (e) {
      console.warn('Notifications load error:', e);
    }
  }, [notificationsSearch]);

  const loadDropdownOptions = useCallback(async () => {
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
    } catch (err) {
      console.warn('Dropdown options error:', err);
    } finally {
      setOptionsLoading(false);
    }
  }, []);

  const loadSectionData = useCallback(
    async (tab = currentTab) => {
      setLoading(true);
      try {
        await loadStatsAndCharts();
        if (tab === 'users') await loadUsers(1, false);
        else if (tab === 'games') await loadGames(1, false);
        else if (tab === 'benchmarks') await loadBenchmarks(1, false);
        else if (tab === 'cracks') await loadCracks(1, false);
        else if (tab === 'threads') await loadThreadsAndPosts(1, false);
        else if (tab === 'notifications') await loadNotifications();
        else if (tab === 'options') await loadDropdownOptions();
      } finally {
        setLoading(false);
      }
    },
    [
      currentTab,
      loadStatsAndCharts,
      loadUsers,
      loadGames,
      loadBenchmarks,
      loadCracks,
      loadThreadsAndPosts,
      loadNotifications,
      loadDropdownOptions,
    ]
  );

  const loadDashboardData = useCallback(() => loadSectionData(currentTab), [loadSectionData, currentTab]);

  useEffect(() => {
    loadStatsAndCharts();
  }, [loadStatsAndCharts]);

  useEffect(() => {
    if (currentTab === 'users') loadUsers(usersPage, false);
    else if (currentTab === 'games') loadGames(gamesPage, false);
    else if (currentTab === 'benchmarks') loadBenchmarks(benchmarksPage, false);
    else if (currentTab === 'cracks') loadCracks(cracksPage, false);
    else if (currentTab === 'threads') loadThreadsAndPosts(postsPage, false);
    else if (currentTab === 'notifications') loadNotifications();
    else if (currentTab === 'options') loadDropdownOptions();
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab]);

  useEffect(() => {
    if (currentTab !== 'users') return undefined;
    const t = setTimeout(() => loadUsers(usersPage, false), 250);
    return () => clearTimeout(t);
  }, [currentTab, usersSearch, usersRoleFilter, usersStatusFilter, usersTypeFilter, usersPage, loadUsers]);

  useEffect(() => {
    if (currentTab !== 'games') return undefined;
    const t = setTimeout(() => loadGames(gamesPage, false), 250);
    return () => clearTimeout(t);
  }, [currentTab, gamesSearch, gamesPage, loadGames]);

  useEffect(() => {
    if (currentTab !== 'benchmarks') return undefined;
    const t = setTimeout(() => loadBenchmarks(benchmarksPage, false), 250);
    return () => clearTimeout(t);
  }, [currentTab, benchmarksSearch, benchmarksStatus, benchmarksResolution, benchmarksPage, loadBenchmarks]);

  useEffect(() => {
    if (currentTab !== 'cracks') return undefined;
    const t = setTimeout(() => loadCracks(cracksPage, false), 250);
    return () => clearTimeout(t);
  }, [currentTab, cracksSearch, cracksStatusFilter, crackSubmissionsStatus, cracksPage, loadCracks]);

  useEffect(() => {
    if (currentTab !== 'threads') return undefined;
    const t = setTimeout(() => loadThreadsAndPosts(postsPage, false), 250);
    return () => clearTimeout(t);
  }, [currentTab, threadsSearch, postsSearch, postsPage, loadThreadsAndPosts]);

  useEffect(() => {
    if (currentTab !== 'notifications') return undefined;
    const t = setTimeout(() => loadNotifications(), 250);
    return () => clearTimeout(t);
  }, [currentTab, notificationsSearch, loadNotifications]);

  // =========================================================================
  // USER & ACL + BAN/UNBAN HANDLERS
  // =========================================================================
  const handleOpenCreateUser = () => {
    setEditingUser(null);
    setUserForm({ fullName: '', email: '', password: '', role: 'user', karma: 10 });
    setUserModalOpen(true);
  };

  const handleOpenEditUser = (u) => {
    setEditingUser(u);
    setUserForm({
      fullName: u.fullName || '',
      email: u.email || '',
      password: '',
      role: u.role || 'user',
      karma: u.karma ?? 10,
    });
    setUserModalOpen(true);
  };

  const handleSaveUser = async () => {
    if (!userForm.fullName.trim() || !userForm.email.trim()) {
      showError('Full name and email address are required.');
      return;
    }
    setUserSubmitting(true);
    try {
      if (editingUser) {
        const payload = {
          fullName: userForm.fullName.trim(),
          email: userForm.email.trim(),
          role: userForm.role,
          karma: Number(userForm.karma) || 0,
        };
        if (userForm.password.trim()) payload.password = userForm.password.trim();
        await api.put(`/admin/users/${editingUser.id}`, payload);
        showSuccess(`Updated account ${userForm.email}`);
      } else {
        await api.post('/admin/users', {
          fullName: userForm.fullName.trim(),
          email: userForm.email.trim(),
          password: userForm.password.trim() || 'GamerBase#2026!',
          role: userForm.role,
          karma: Number(userForm.karma) || 10,
        });
        showSuccess(`Created user account ${userForm.email}`);
      }
      setUserModalOpen(false);
      await loadUsers(usersPage, false);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to save user');
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleUserRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      showSuccess(`User role updated to ${newRole.toUpperCase()}`);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update user role');
    }
  };

  const handleOpenBanModal = (u) => {
    setBanDialogUser(u);
    setBanReason(u.banReason || 'Violation of GamerBase community and benchmark integrity standards.');
  };

  const handleConfirmBanToggle = async () => {
    if (!banDialogUser) return;
    setBanSubmitting(true);
    const nextBanned = !banDialogUser.isBanned;
    try {
      const res = await api.patch(`/admin/users/${banDialogUser.id}/ban`, {
        isBanned: nextBanned,
        banReason: nextBanned ? banReason.trim() : null,
      });
      setUsers((prev) =>
        prev.map((u) =>
          u.id === banDialogUser.id
            ? { ...u, isBanned: nextBanned, banReason: nextBanned ? banReason.trim() : null }
            : u
        )
      );
      showSuccess(res.data?.message || `User ${banDialogUser.email} ${nextBanned ? 'BANNED' : 'UNBANNED'}`);
      setBanDialogUser(null);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update ban status');
    } finally {
      setBanSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    try {
      await api.delete(`/admin/users/${deleteConfirmUser.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== deleteConfirmUser.id));
      showSuccess(`Deleted user ${deleteConfirmUser.email}`);
      setDeleteConfirmUser(null);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete user');
    }
  };

  // =========================================================================
  // GAMES & IGDB SYNC HANDLERS
  // =========================================================================
  const handleOpenCreateGame = () => {
    setEditingGame(null);
    setGameForm({
      title: '',
      slug: '',
      genre: 'Action RPG',
      releaseYear: 2025,
      metascore: 85,
      coverImage: '',
      summary: '',
    });
    setGameModalOpen(true);
  };

  const handleOpenEditGame = (g) => {
    setEditingGame(g);
    setGameForm({
      title: g.title || '',
      slug: g.slug || '',
      genre: g.genre || 'Action RPG',
      releaseYear: g.releaseYear || 2025,
      metascore: g.metascore || 85,
      coverImage: g.coverImage || '',
      summary: g.summary || '',
    });
    setGameModalOpen(true);
  };

  const handleSaveGame = async () => {
    if (!gameForm.title.trim()) {
      showError('Game title is required');
      return;
    }
    setGameSubmitting(true);
    try {
      if (editingGame) {
        await api.put(`/admin/games/${editingGame.id}`, gameForm);
        showSuccess(`Updated game "${gameForm.title}"`);
      } else {
        await api.post('/admin/games', gameForm);
        showSuccess(`Created game "${gameForm.title}" with default hardware requirements`);
      }
      setGameModalOpen(false);
      await loadGames(gamesPage, false);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to save game');
    } finally {
      setGameSubmitting(false);
    }
  };

  const handleDeleteGame = async () => {
    if (!deleteConfirmGame) return;
    try {
      await api.delete(`/admin/games/${deleteConfirmGame.id}`);
      setGames((prev) => prev.filter((g) => g.id !== deleteConfirmGame.id));
      showSuccess(`Deleted game "${deleteConfirmGame.title}"`);
      setDeleteConfirmGame(null);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete game');
    }
  };

  const handleSearchIgdb = async () => {
    if (!igdbSearchTitle.trim()) return;
    setIgdbLoading(true);
    try {
      const res = await api.post('/admin/games/sync-igdb', {
        title: igdbSearchTitle.trim(),
        searchOnly: true,
      });
      setIgdbResults(res.data.candidates || []);
    } catch (err) {
      showError(err.response?.data?.error || 'IGDB search failed');
    } finally {
      setIgdbLoading(false);
    }
  };

  const handleImportIgdbCandidate = async (candidate) => {
    setIgdbImportingId(candidate.id);
    try {
      const res = await api.post('/admin/games/sync-igdb', {
        igdbId: candidate.id,
        title: candidate.name,
      });
      showSuccess(res.data?.message || `Imported "${candidate.name}" from IGDB into catalog!`);
      setIgdbDialogOpen(false);
      await loadGames(1, false);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to import game from IGDB');
    } finally {
      setIgdbImportingId(null);
    }
  };

  // =========================================================================
  // BENCHMARK AUDITING HANDLERS
  // =========================================================================
  const handleVerifyBenchmark = async (benchmarkId, nextVerified = true) => {
    try {
      await api.patch(`/admin/benchmarks/${benchmarkId}/verify`, { isVerified: nextVerified });
      setBenchmarks((prev) => prev.map((b) => (b.id === benchmarkId ? { ...b, isVerified: nextVerified } : b)));
      showSuccess(
        nextVerified
          ? `Benchmark #${benchmarkId} certified (+25 Rep awarded)`
          : `Benchmark #${benchmarkId} marked as unverified`
      );
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update benchmark verification');
    }
  };

  const handleOpenEditBenchmark = (row) => {
    setEditBenchmarkRow(row);
    setBenchEditForm({
      avgFps: row.avgFps || 60,
      minFps1Percent: row.minFps1Percent || 45,
      resolution: row.resolution || '1440p',
      graphicsPreset: row.graphicsPreset || 'Ultra',
      notes: row.notes || '',
      isVerified: Boolean(row.isVerified),
    });
  };

  const handleSaveBenchmarkEdit = async () => {
    if (!editBenchmarkRow) return;
    try {
      await api.put(`/admin/benchmarks/${editBenchmarkRow.id}`, benchEditForm);
      showSuccess(`Updated benchmark #${editBenchmarkRow.id}`);
      setEditBenchmarkRow(null);
      await loadBenchmarks(benchmarksPage, false);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update benchmark');
    }
  };

  const handleDeleteBenchmark = async (benchmarkId) => {
    try {
      await api.delete(`/admin/benchmarks/${benchmarkId}`);
      setBenchmarks((prev) => prev.filter((b) => b.id !== benchmarkId));
      showSuccess(`Deleted benchmark #${benchmarkId}`);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete benchmark');
    }
  };

  // =========================================================================
  // DRM & CRACK TRACKER + COMMUNITY SUBMISSIONS HANDLERS
  // =========================================================================
  const handleOpenCrackDialog = (crack = null) => {
    if (crack) {
      setCrackForm({
        gameTitle: crack.gameTitle || '',
        slug: crack.slug || '',
        drmProtection: crack.drmProtection || 'Denuvo v18',
        status: crack.status || 'cracked',
        sceneGroup: crack.sceneGroup || '',
        daysUntilCrack: crack.daysUntilCrack || 'Day 0',
        performanceImpact: crack.performanceImpact || '',
        notes: crack.notes || '',
      });
    } else {
      setCrackForm({
        gameTitle: '',
        slug: '',
        drmProtection: 'Denuvo v18',
        status: 'cracked',
        sceneGroup: '',
        daysUntilCrack: 'Day 0',
        performanceImpact: '',
        notes: '',
      });
    }
    setCrackDialogOpen(true);
  };

  const handleSaveCrackStatus = async () => {
    if (!crackForm.gameTitle.trim()) return;
    setCrackSubmitting(true);
    try {
      const slug =
        crackForm.slug ||
        crackForm.gameTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');
      await api.post('/admin/cracks', { ...crackForm, slug });
      showSuccess(`Crack status saved for ${crackForm.gameTitle}`);
      setCrackDialogOpen(false);
      await loadCracks(cracksPage, false);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update crack status');
    } finally {
      setCrackSubmitting(false);
    }
  };

  const handleDeleteCrack = async (crackId) => {
    try {
      await api.delete(`/admin/cracks/${crackId}`);
      setCracks((prev) => prev.filter((c) => c.id !== crackId));
      showSuccess(`Deleted crack record #${crackId}`);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete crack record');
    }
  };

  const handleModerateCrackSubmission = async (subId, action) => {
    try {
      const res = await api.patch(`/admin/crack-submissions/${subId}/moderate`, { action });
      showSuccess(res.data?.message || `Moderated submission #${subId}`);
      await loadCracks(cracksPage, false);
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to moderate crack submission');
    }
  };

  // =========================================================================
  // THREADS & COMMUNITY POSTS HANDLERS
  // =========================================================================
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

  const handleSaveThread = async () => {
    if (!threadName.trim()) {
      showError('Thread name is required');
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
        showSuccess(`Thread '${threadName}' updated successfully!`);
      } else {
        await api.post('/admin/threads', {
          name: threadName.trim(),
          slug: threadSlug.trim() || undefined,
          description: threadDesc.trim(),
          rules: threadRules.split('\n').filter(Boolean),
          subscriberCount: Number(threadSubscribers),
        });
        showSuccess(`New thread '${threadName}' created successfully!`);
      }
      setThreadModalOpen(false);
      await loadThreadsAndPosts(postsPage, false);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to save thread');
    } finally {
      setThreadSubmitting(false);
    }
  };

  const handleDeleteThread = async () => {
    if (!deleteConfirmThread) return;
    setDeletingThread(true);
    try {
      await api.delete(`/admin/threads/${deleteConfirmThread.id}`);
      showSuccess(`Thread '${deleteConfirmThread.name}' deleted.`);
      setDeleteConfirmThread(null);
      await loadThreadsAndPosts(postsPage, false);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete thread');
    } finally {
      setDeletingThread(false);
    }
  };

  const handleModeratePost = async (post, patch) => {
    try {
      await api.patch(`/admin/posts/${post.id}`, patch);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, ...patch } : p)));
      showSuccess(`Updated post #${post.id}`);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to update post');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await api.delete(`/admin/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showSuccess(`Deleted community post #${postId}`);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete post');
    }
  };

  // =========================================================================
  // MASS COMMUNICATION / BROADCAST HANDLERS
  // =========================================================================
  const handleBroadcastNotification = async () => {
    if (!notifTitle.trim() || !notifMessage.trim()) return;
    setNotifSubmitting(true);
    try {
      const res = await api.post('/admin/communications/campaigns', {
        title: notifTitle.trim(),
        subject: notifTitle.trim(),
        message: notifMessage.trim(),
        audience: notifAudience,
        channel: notifChannel,
        template: notifType === 'crack_alert' ? 'crack_alert' : 'newsletter',
      });
      showSuccess(
        res.data?.message ||
          `Broadcast & Mass Email Campaign "${notifTitle}" enqueued for asynchronous delivery (202 Accepted)`
      );
      setNotifDialogOpen(false);
      setNotifTitle('');
      setNotifMessage('');
      await loadNotifications();
      await loadStatsAndCharts();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to dispatch broadcast');
    } finally {
      setNotifSubmitting(false);
    }
  };

  const handleDeleteNotification = async (notifId) => {
    try {
      await api.delete(`/admin/notifications/${notifId}`);
      setNotificationsList((prev) => prev.filter((n) => n.id !== notifId));
      showSuccess(`Deleted notification #${notifId}`);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete notification');
    }
  };

  // =========================================================================
  // DROPDOWN OPTIONS HANDLERS
  // =========================================================================
  const handleOpenCreateOption = () => {
    setEditingOption(null);
    setNewOptCategory('resolution');
    setCustomCategoryInput('');
    setNewOptLabel('');
    setNewOptValue('');
    setNewOptDesc('');
    setNewOptSort(0);
    setAddOptionOpen(true);
  };

  const handleOpenEditOption = (opt) => {
    setEditingOption(opt);
    setNewOptCategory(opt.category || 'resolution');
    setCustomCategoryInput('');
    setNewOptLabel(opt.label || '');
    setNewOptValue(opt.value || '');
    setNewOptDesc(opt.description || '');
    setNewOptSort(opt.sortOrder || 0);
    setAddOptionOpen(true);
  };

  const handleSaveOption = async () => {
    const finalCategory =
      newOptCategory === '__custom__' ? customCategoryInput.trim().toLowerCase() : newOptCategory;
    if (!finalCategory || !newOptLabel.trim()) {
      showError('Please provide a category and label.');
      return;
    }
    setAddOptionSubmitting(true);
    try {
      if (editingOption) {
        await api.put(`/admin/dropdown-options/${editingOption.id}`, {
          category: finalCategory,
          label: newOptLabel.trim(),
          value: newOptValue.trim() || undefined,
          description: newOptDesc.trim() || null,
          sortOrder: Number(newOptSort) || 0,
        });
        showSuccess(`Updated option "${newOptLabel}"`);
      } else {
        const res = await api.post('/admin/dropdown-options', {
          category: finalCategory,
          label: newOptLabel.trim(),
          value: newOptValue.trim() || undefined,
          description: newOptDesc.trim() || null,
          sortOrder: Number(newOptSort) || 0,
        });
        showSuccess(`Added option "${res.data.label}" under "${finalCategory}"`);
      }
      setAddOptionOpen(false);
      await loadDropdownOptions();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to save option');
    } finally {
      setAddOptionSubmitting(false);
    }
  };

  const handleDeleteOption = async () => {
    if (!deleteConfirmOption) return;
    setDeletingOption(true);
    try {
      await api.delete(`/admin/dropdown-options/${deleteConfirmOption.id}`);
      showSuccess(`Option "${deleteConfirmOption.label}" deleted`);
      setDeleteConfirmOption(null);
      await loadDropdownOptions();
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete option');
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

  // =========================================================================
  // APEXCHARTS CONFIGURATIONS
  // =========================================================================
  const activityTimeline = chartsData?.activityTimeline;
  const timelineCategories =
    Array.isArray(activityTimeline?.categories) && activityTimeline.categories.length > 0
      ? activityTimeline.categories
      : ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'];

  const areaChartOptions = useChart({
    xaxis: { categories: timelineCategories },
    colors: ['#00A76F', '#22C55E', '#4F46E5', '#F59E0B'],
    stroke: { width: 2.5, curve: 'smooth' },
    legend: { show: true, position: 'top', horizontalAlign: 'right' },
  });

  const areaChartSeries =
    Array.isArray(activityTimeline?.series) && activityTimeline.series.length > 0
      ? activityTimeline.series
      : [
          { name: 'Benchmarks', data: [0, 0, 0, 0, 0, 0, 0] },
          { name: 'Community Posts', data: [0, 0, 0, 0, 0, 0, 0] },
          { name: 'New Gamers', data: [0, 0, 0, 0, 0, 0, 0] },
          { name: 'Audit Events', data: [0, 0, 0, 0, 0, 0, 0] },
        ];

  const drmSeries =
    Array.isArray(chartsData?.drmDistribution?.series) && chartsData.drmDistribution.series.length > 0
      ? chartsData.drmDistribution.series
      : [stats?.crackedCount || 0, stats?.uncrackedDenuvoCount || 0, stats?.drmFreeCount || 0];

  const drmChartOptions = useChart({
    labels: chartsData?.drmDistribution?.labels || ['Cracked', 'Uncracked (Denuvo)', 'DRM-Free'],
    colors: ['#22C55E', '#EF4444', '#00A76F'],
    legend: { show: true, position: 'bottom' },
    plotOptions: { pie: { donut: { size: '70%' } } },
  });

  const resSeries =
    Array.isArray(chartsData?.benchmarksByResolution?.series) && chartsData.benchmarksByResolution.series.length > 0
      ? chartsData.benchmarksByResolution.series
      : [
          { name: 'Certified Runs', data: [0, 0, 0] },
          { name: 'Pending Audit', data: [0, 0, 0] },
        ];

  const resChartOptions = useChart({
    xaxis: {
      categories: chartsData?.benchmarksByResolution?.categories || ['1080p', '1440p', '4K'],
    },
    colors: ['#00A76F', '#F59E0B'],
    plotOptions: { bar: { borderRadius: 6, columnWidth: '48%' } },
    legend: { show: true, position: 'top', horizontalAlign: 'right' },
  });

  return (
    <DashboardContent maxWidth="xl">
      {actionNotice && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setActionNotice(null)}>
          {actionNotice}
        </Alert>
      )}
      {errorNotice && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorNotice(null)}>
          {errorNotice}
        </Alert>
      )}

      {/* 1. SECTION-SPECIFIC ADMIN HEADER */}
      {(() => {
        const SECTION_META = {
          overview: {
            eyebrow: 'PLATFORM TELEMETRY',
            title: 'Admin Operations Overview',
            subtitle: 'Traffic trends, content volume, moderation queue totals, and recent security events.',
            actions: (
              <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Iconify icon="solar:refresh-bold" />}
                  onClick={loadDashboardData}
                  sx={{ fontWeight: 700 }}
                >
                  Refresh
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  href="/admin/audit-logs"
                  startIcon={<Iconify icon="solar:shield-check-bold" />}
                  sx={{ fontWeight: 700 }}
                >
                  Audit Logs
                </Button>
              </Stack>
            ),
          },
          users: {
            eyebrow: 'IDENTITY & ACCESS',
            title: 'Users, Roles & Moderation',
            subtitle: 'Manage accounts, ACL role permissions, reputation balances, and account suspensions.',
            actions: (
              <Button
                size="small"
                variant="contained"
                startIcon={<Iconify icon="solar:user-plus-bold" />}
                onClick={handleOpenCreateUser}
                sx={{ fontWeight: 700 }}
              >
                Create User
              </Button>
            ),
          },
          games: {
            eyebrow: 'CATALOG & METADATA',
            title: 'Games & IGDB Synchronization',
            subtitle: 'Review platform coverage (PC vs Console), edit system requirements, and sync IGDB records.',
            actions: (
              <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Iconify icon="solar:add-circle-bold" />}
                  onClick={handleOpenCreateGame}
                  sx={{ fontWeight: 700 }}
                >
                  Create Game
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<Iconify icon="solar:clapperboard-play-bold" />}
                  onClick={() => setIgdbDialogOpen(true)}
                  sx={{ fontWeight: 700 }}
                >
                  Sync IGDB
                </Button>
              </Stack>
            ),
          },
          benchmarks: {
            eyebrow: 'PERFORMANCE AUDIT',
            title: 'Benchmark Verification Queue',
            subtitle: 'Inspect submitted GPU/CPU framerates and 1% low stability before certifying live.',
            actions: (
              <Button
                size="small"
                variant="outlined"
                startIcon={<Iconify icon="solar:refresh-bold" />}
                onClick={() => loadBenchmarks(1, false)}
                sx={{ fontWeight: 700 }}
              >
                Refresh Queue
              </Button>
            ),
          },
          cracks: {
            eyebrow: 'PC DRM PRESERVATION',
            title: 'DRM & Crack Status Manager',
            subtitle: 'Maintain official PC anti-tamper records and approve or reject community release reports.',
            actions: (
              <Button
                size="small"
                variant="contained"
                startIcon={<Iconify icon="solar:add-circle-bold" />}
                onClick={() => handleOpenCrackDialog(null)}
                sx={{ fontWeight: 700 }}
              >
                Add Tracked Release
              </Button>
            ),
          },
          threads: {
            eyebrow: 'COMMUNITY FORUMS',
            title: 'Discussion Boards & Posts',
            subtitle: 'Configure topic boards, rules, and moderate member threads across the community.',
            actions: (
              <Button
                size="small"
                variant="contained"
                startIcon={<Iconify icon="solar:add-circle-bold" />}
                onClick={handleOpenCreateThread}
                sx={{ fontWeight: 700 }}
              >
                Create Board
              </Button>
            ),
          },
          notifications: {
            eyebrow: 'IN-APP MESSAGING',
            title: 'Broadcasts & In-App Alerts',
            subtitle: 'Send targeted in-app announcements to members, moderators, or specific groups.',
            actions: (
              <Button
                size="small"
                variant="contained"
                startIcon={<Iconify icon="solar:bell-bing-bold" />}
                onClick={() => setNotifDialogOpen(true)}
                sx={{ fontWeight: 700 }}
              >
                New Broadcast
              </Button>
            ),
          },
          options: {
            eyebrow: 'SYSTEM CONFIGURATION',
            title: 'Dropdown Options & Selectors',
            subtitle: 'Manage curated selector values for resolutions, presets, categories, and hardware forms.',
            actions: (
              <Button
                size="small"
                variant="contained"
                startIcon={<Iconify icon="solar:add-circle-bold" />}
                onClick={handleOpenCreateOption}
                sx={{ fontWeight: 700 }}
              >
                Add Option
              </Button>
            ),
          },
        };

        const meta = SECTION_META[currentTab] || SECTION_META.overview;
        const pendingTotal = Number(stats?.pendingBenchmarks || 0) + Number(stats?.pendingCrackSubmissions || 0);

        const SECTION_KPIS = {
          overview: [
            { label: 'TOTAL USERS', value: (stats?.totalUsers ?? 0).toLocaleString(), sub: `${stats?.realUsersCount ?? 0} real • ${stats?.seededUsersCount ?? 0} seeded`, color: 'text.primary' },
            { label: 'CATALOGED GAMES', value: (stats?.totalGames ?? 0).toLocaleString(), sub: 'Indexed across PC & Console', color: 'primary.main' },
            { label: 'PENDING MODERATION', value: pendingTotal.toLocaleString(), sub: `${stats?.pendingBenchmarks ?? 0} benchmarks • ${stats?.pendingCrackSubmissions ?? 0} crack reports`, color: pendingTotal > 0 ? 'warning.main' : 'success.main' },
            { label: 'TRACKED PC RELEASES', value: (stats?.totalCracks ?? 0).toLocaleString(), sub: `${stats?.crackedGames ?? 0} cracked • ${stats?.uncrackedGames ?? 0} protected`, color: 'info.main' },
          ],
          users: [
            { label: 'TOTAL ACCOUNTS', value: (usersMeta.counts?.total ?? usersMeta.total ?? stats?.totalUsers ?? 0).toLocaleString(), sub: 'All registered members', color: 'text.primary' },
            { label: 'REAL ACCOUNTS', value: (usersMeta.counts?.real ?? stats?.realUsersCount ?? 0).toLocaleString(), sub: 'Organic registrations', color: 'success.main' },
            { label: 'SEEDED ACCOUNTS', value: (usersMeta.counts?.seeded ?? stats?.seededUsersCount ?? 0).toLocaleString(), sub: 'Fixture profiles', color: 'text.secondary' },
            { label: 'SHOWING ON PAGE', value: users.length.toLocaleString(), sub: `Filter: ${usersRoleFilter} / ${usersStatusFilter}`, color: 'primary.main' },
          ],
          games: [
            { label: 'TOTAL GAMES', value: (gamesMeta.total || stats?.totalGames || 0).toLocaleString(), sub: 'Cataloged in PostgreSQL', color: 'text.primary' },
            { label: 'PC RELEASES (PAGE)', value: games.filter((g) => getGamePlatformInfo(g).isPc).length.toLocaleString(), sub: 'Native PC support', color: 'success.main' },
            { label: 'CONSOLE EXCLUSIVES (PAGE)', value: games.filter((g) => !getGamePlatformInfo(g).isPc).length.toLocaleString(), sub: 'No native PC build', color: 'info.main' },
            { label: 'IGDB LINKED (PAGE)', value: games.filter((g) => Boolean(g.igdbId)).length.toLocaleString(), sub: 'Synced external IDs', color: 'primary.main' },
          ],
          benchmarks: [
            { label: 'TOTAL BENCHMARKS', value: (benchmarksMeta.total || stats?.totalBenchmarks || 0).toLocaleString(), sub: 'Submitted telemetry runs', color: 'text.primary' },
            { label: 'PENDING AUDIT', value: (stats?.pendingBenchmarks ?? benchmarks.filter((b) => !b.isVerified).length).toLocaleString(), sub: 'Awaiting certification', color: 'warning.main' },
            { label: 'CERTIFIED (PAGE)', value: benchmarks.filter((b) => b.isVerified).length.toLocaleString(), sub: 'Approved on current view', color: 'success.main' },
            { label: 'RESOLUTION FILTER', value: benchmarksResolution === 'all' ? 'ALL' : benchmarksResolution.toUpperCase(), sub: `Status: ${benchmarksStatus}`, color: 'info.main' },
          ],
          cracks: [
            { label: 'TRACKED PC RELEASES', value: (cracksMeta.total || stats?.totalCracks || 0).toLocaleString(), sub: 'PC anti-tamper records', color: 'text.primary' },
            { label: 'PENDING REPORTS', value: (stats?.pendingCrackSubmissions ?? crackSubmissions.length).toLocaleString(), sub: 'Community verification queue', color: 'warning.main' },
            { label: 'CRACKED / BYPASSED', value: (stats?.crackedGames ?? cracks.filter((c) => c.status === 'cracked').length).toLocaleString(), sub: 'Verified scene releases', color: 'success.main' },
            { label: 'UNCRACKED / PROTECTED', value: (stats?.uncrackedGames ?? cracks.filter((c) => c.status === 'uncracked').length).toLocaleString(), sub: 'Active DRM protection', color: 'error.main' },
          ],
          threads: [
            { label: 'DISCUSSION BOARDS', value: threads.length.toLocaleString(), sub: 'Configured topic hubs', color: 'primary.main' },
            { label: 'COMMUNITY POSTS', value: (postsMeta.total || posts.length).toLocaleString(), sub: 'Indexed threads & guides', color: 'text.primary' },
            { label: 'BOARD FILTER', value: threadsSearch ? 'Active' : 'All', sub: threadsSearch || 'No active filter', color: 'info.main' },
            { label: 'POST FILTER', value: postsSearch ? 'Active' : 'All', sub: postsSearch || 'No active filter', color: 'text.secondary' },
          ],
          notifications: [
            { label: 'BROADCASTS SENT', value: (notificationsMeta.total || notificationsList.length).toLocaleString(), sub: 'Stored in dispatch feed', color: 'primary.main' },
            { label: 'LOADED BATCH', value: notificationsList.length.toLocaleString(), sub: 'Most recent announcements', color: 'text.primary' },
            { label: 'DELIVERY CHANNEL', value: 'In-App', sub: 'For SMTP campaigns see Email', color: 'info.main' },
            { label: 'SEARCH FILTER', value: notificationsSearch ? 'Active' : 'All', sub: notificationsSearch || 'Showing latest items', color: 'text.secondary' },
          ],
          options: [
            { label: 'TOTAL OPTIONS', value: (optionsStats.total || dropdownOptions.length).toLocaleString(), sub: 'Selector values stored', color: 'text.primary' },
            { label: 'SEEDED DEFAULTS', value: (optionsStats.seeded || 0).toLocaleString(), sub: 'System baseline items', color: 'info.main' },
            { label: 'MANUAL ENTRIES', value: (optionsStats.manual || 0).toLocaleString(), sub: 'Admin-created values', color: 'success.main' },
            { label: 'CATEGORIES', value: dropdownCategories.length.toLocaleString(), sub: 'Distinct selector groups', color: 'primary.main' },
          ],
        };

        const kpis = SECTION_KPIS[currentTab] || SECTION_KPIS.overview;
        const isKpiLoading =
          (currentTab === 'overview' && statsLoading) ||
          (currentTab === 'users' && (statsLoading || (usersLoading && users.length === 0))) ||
          (currentTab === 'games' && (statsLoading || (gamesLoading && games.length === 0))) ||
          (currentTab === 'benchmarks' && (statsLoading || (benchmarksLoading && benchmarks.length === 0))) ||
          (currentTab === 'cracks' && (statsLoading || (cracksLoading && cracks.length === 0))) ||
          (currentTab === 'threads' && (threadsLoading || postsLoading) && threads.length === 0 && posts.length === 0) ||
          (currentTab === 'notifications' && loading && notificationsList.length === 0) ||
          (currentTab === 'options' && optionsLoading && dropdownOptions.length === 0);

        return (
          <>
            <Card
              sx={{
                p: { xs: 2.5, md: 3 },
                mb: 3,
                borderRadius: 2.5,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={2}
              >
                <Box>
                  <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800 }}>
                    {meta.eyebrow}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.25 }}>
                    {meta.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                    {meta.subtitle}
                  </Typography>
                </Box>
                {meta.actions}
              </Stack>
            </Card>

            <Grid container spacing={2.5} sx={{ mb: 4 }}>
              {kpis.map((item) => (
                <Grid xs={12} sm={6} md={3} key={item.label}>
                  <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                      {item.label}
                    </Typography>
                    {isKpiLoading ? (
                      <>
                        <Skeleton variant="rounded" width={88} height={38} sx={{ my: 0.75 }} />
                        <Skeleton variant="text" width="75%" height={18} />
                      </>
                    ) : (
                      <>
                        <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: item.color }}>
                          {(() => {
                            const strVal = String(item.value ?? '');
                            if (/^[\d,]+$/.test(strVal)) {
                              return (
                                <AnimatedCounter
                                  value={Number(strVal.replace(/,/g, ''))}
                                  duration={650}
                                />
                              );
                            }
                            return item.value;
                          })()}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          {item.sub}
                        </Typography>
                      </>
                    )}
                  </Card>
                </Grid>
              ))}
            </Grid>
          </>
        );
      })()}

      {/* 3. OVERVIEW CHARTS (SHOWN ON OVERVIEW TAB) */}
      {currentTab === 'overview' && (
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid xs={12} lg={8}>
            <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    7-Day Platform Activity
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Live time-series aggregation of Benchmarks, Community Discussions, Audit Events, and User Signups.
                  </Typography>
                </Box>
                <Chip label="LIVE DB METRICS" color="primary" size="small" sx={{ fontWeight: 900, fontSize: 10 }} />
              </Stack>
              {statsLoading && !chartsData ? (
                <Skeleton variant="rounded" height={310} sx={{ borderRadius: 1.5 }} />
              ) : (
                <Chart type="area" series={areaChartSeries} options={areaChartOptions} height={310} />
              )}
            </Card>
          </Grid>

          <Grid xs={12} md={6} lg={4}>
            <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                DRM Protection Breakdown
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
                Distribution of Cracked, Uncracked Denuvo, and DRM-Free titles.
              </Typography>
              {statsLoading && !chartsData ? (
                <Skeleton variant="rounded" height={290} sx={{ borderRadius: 1.5 }} />
              ) : (
                <Chart type="donut" series={drmSeries} options={drmChartOptions} height={290} />
              )}
            </Card>
          </Grid>

          <Grid xs={12} md={6} lg={6}>
            <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Crowdsourced Benchmarks by Resolution
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
                Submitted benchmarks across 1080p, 1440p, and 4K Ultra presets.
              </Typography>
              {statsLoading && !chartsData ? (
                <Skeleton variant="rounded" height={260} sx={{ borderRadius: 1.5 }} />
              ) : (
                <Chart type="bar" series={resSeries} options={resChartOptions} height={260} />
              )}
            </Card>
          </Grid>

          <Grid xs={12} lg={6}>
            <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    Recent Security & System Event Stream
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Latest persistent entries recorded in `event_logs`.
                  </Typography>
                </Box>
                <Button size="small" href="/admin/audit-logs" sx={{ fontWeight: 800 }}>
                  View All Logs
                </Button>
              </Stack>

              <Stack spacing={1.25}>
                {statsLoading && !recentActivity ? (
                  [1, 2, 3, 4].map((idx) => (
                    <Skeleton key={idx} variant="rounded" height={52} sx={{ borderRadius: 1.5 }} />
                  ))
                ) : (
                  <>
                    {(recentActivity?.recentEvents || []).slice(0, 5).map((ev) => (
                      <Box
                        key={ev.id}
                        sx={{
                          p: 1.25,
                          borderRadius: 1.5,
                          bgcolor: 'background.neutral',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 1.5,
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              label={ev.event}
                              size="small"
                              color={ev.severity === 'error' ? 'error' : ev.severity === 'warning' ? 'warning' : 'info'}
                              sx={{ height: 20, fontSize: 10, fontWeight: 900 }}
                            />
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                              {ev.actor}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" noWrap sx={{ fontSize: 12, mt: 0.5 }}>
                            {ev.details}
                          </Typography>
                        </Box>
                        <Typography variant="caption" sx={{ color: 'text.disabled', flexShrink: 0 }}>
                          {fRelativeOrDate(ev.createdAt)}
                        </Typography>
                      </Box>
                    ))}
                    {(!recentActivity?.recentEvents || recentActivity.recentEvents.length === 0) && (
                      <Typography variant="body2" sx={{ color: 'text.secondary', py: 4, textAlign: 'center' }}>
                        All new admin, auth, queue, and CRUD events will appear here in real time.
                      </Typography>
                    )}
                  </>
                )}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* 4. OVERVIEW MODERATION QUEUE SUMMARY */}
      {currentTab === 'overview' && (
        <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ md: 'center' }}
            spacing={2}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Moderation Queue Summary
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                Pending submissions awaiting moderator verification before publishing.
              </Typography>
            </Box>
            {statsLoading && !stats ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Skeleton variant="rounded" width={180} height={38} />
                <Skeleton variant="rounded" width={180} height={38} />
              </Stack>
            ) : (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  variant="outlined"
                  color={Number(stats?.pendingBenchmarks || 0) > 0 ? 'warning' : 'inherit'}
                  href="/admin/benchmarks"
                  startIcon={<Iconify icon="solar:speedometer-low-bold" />}
                  sx={{ fontWeight: 800 }}
                >
                  Benchmark Queue ({stats?.pendingBenchmarks ?? 0})
                </Button>
                <Button
                  variant="outlined"
                  color={Number(stats?.pendingCrackSubmissions || 0) > 0 ? 'warning' : 'inherit'}
                  href="/admin/cracks"
                  startIcon={<Iconify icon="solar:lock-keyhole-minimalistic-bold" />}
                  sx={{ fontWeight: 800 }}
                >
                  Crack Reports ({stats?.pendingCrackSubmissions ?? 0})
                </Button>
              </Stack>
            )}
          </Stack>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* TAB: BENCHMARK AUDITING (DEDICATED /admin/benchmarks ROUTE)           */}
      {/* ===================================================================== */}
      {currentTab === 'benchmarks' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
          <Box sx={{ p: 2.5 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Benchmark Review Queue ({benchmarksMeta.total || benchmarks.length})
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Verify submitted 1% low and average FPS runs (+25 Rep), edit benchmark details, or remove invalid runs.
                </Typography>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small"
                  placeholder="Search game, author, GPU, CPU..."
                  value={benchmarksSearch}
                  onChange={(e) => {
                    setBenchmarksSearch(e.target.value);
                    setBenchmarksPage(1);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 240 }}
                />
                <TextField
                  select
                  size="small"
                  label="Status"
                  value={benchmarksStatus}
                  onChange={(e) => {
                    setBenchmarksStatus(e.target.value);
                    setBenchmarksPage(1);
                  }}
                  sx={{ minWidth: 130 }}
                >
                  <MenuItem value="all">All Runs</MenuItem>
                  <MenuItem value="pending">Pending Audit</MenuItem>
                  <MenuItem value="verified">Certified</MenuItem>
                </TextField>
                <TextField
                  select
                  size="small"
                  label="Resolution"
                  value={benchmarksResolution}
                  onChange={(e) => {
                    setBenchmarksResolution(e.target.value);
                    setBenchmarksPage(1);
                  }}
                  sx={{ minWidth: 130 }}
                >
                  <MenuItem value="all">All Res</MenuItem>
                  <MenuItem value="1080p">1080p</MenuItem>
                  <MenuItem value="1440p">1440p</MenuItem>
                  <MenuItem value="4k">4K</MenuItem>
                </TextField>
              </Stack>
            </Stack>
          </Box>

          {benchmarksLoading && <LinearProgress />}

          <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <Table sx={{ minWidth: 840 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Hardware Specs</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Resolution / Preset</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Average FPS</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>1% Low</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Author</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {benchmarks.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{row.game?.title || 'Unknown Title'}</TableCell>
                    <TableCell sx={{ fontSize: 12, fontFamily: 'monospace' }}>
                      {row.gpu?.model || 'Discrete GPU'} + {row.cpu?.model || 'Multi-Core CPU'}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                      {row.resolution} • {row.graphicsPreset || 'High'}
                    </TableCell>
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
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        {!row.isVerified ? (
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            onClick={() => handleVerifyBenchmark(row.id, true)}
                            sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                          >
                            Certify (+25 Rep)
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            variant="outlined"
                            color="warning"
                            onClick={() => handleVerifyBenchmark(row.id, false)}
                            sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                          >
                            Unverify
                          </Button>
                        )}
                        <IconButton size="small" color="primary" onClick={() => handleOpenEditBenchmark(row)}>
                          <Iconify icon="solar:pen-bold" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteBenchmark(row.id)}>
                          <Iconify icon="solar:trash-bin-trash-bold" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            {benchmarksMeta.currentPage < benchmarksMeta.lastPage ? (
              <Button
                size="small"
                variant="outlined"
                disabled={benchmarksLoading}
                onClick={() => loadBenchmarks(benchmarksMeta.currentPage + 1, true)}
                sx={{ fontWeight: 800 }}
              >
                Load More Benchmarks ({benchmarks.length} of {benchmarksMeta.total})
              </Button>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                Showing {benchmarks.length} of {benchmarksMeta.total || benchmarks.length} benchmark runs
              </Typography>
            )}
            <TablePagination
              component="div"
              count={benchmarksMeta.total || benchmarks.length}
              page={Math.max(0, (benchmarksMeta.currentPage || 1) - 1)}
              rowsPerPage={20}
              onPageChange={(e, newPage) => setBenchmarksPage(newPage + 1)}
              rowsPerPageOptions={[20]}
            />
          </Stack>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* TAB: USERS, ROLE ACCESS (ACL) & BAN / UNBAN MANAGEMENT                */}
      {/* ===================================================================== */}
      {currentTab === 'users' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={2}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  User Directory, Role Access Control (ACL) & Ban Management ({usersMeta.counts?.total ?? usersMeta.total ?? users.length})
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                  Create accounts, edit profiles, assign roles, or Ban/Unban users (banning immediately revokes active access tokens).
                </Typography>
              </Box>

              <Button
                variant="contained"
                startIcon={<Iconify icon="solar:user-plus-bold" />}
                onClick={handleOpenCreateUser}
                sx={{ fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0 }}
              >
                Create User
              </Button>
            </Stack>

            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
              <TextField
                size="small"
                placeholder="Search name, email, role..."
                value={usersSearch}
                onChange={(e) => {
                  setUsersSearch(e.target.value);
                  setUsersPage(1);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ flexGrow: 1, minWidth: { xs: '100%', sm: 240 } }}
              />
              <TextField
                select
                size="small"
                label="Role"
                value={usersRoleFilter}
                onChange={(e) => {
                  setUsersRoleFilter(e.target.value);
                  setUsersPage(1);
                }}
                sx={{ minWidth: 120, flexGrow: { xs: 1, sm: 0 } }}
              >
                <MenuItem value="all">All Roles</MenuItem>
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="moderator">Moderator</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
              <TextField
                select
                size="small"
                label="Standing"
                value={usersStatusFilter}
                onChange={(e) => {
                  setUsersStatusFilter(e.target.value);
                  setUsersPage(1);
                }}
                sx={{ minWidth: 120, flexGrow: { xs: 1, sm: 0 } }}
              >
                <MenuItem value="all">All Standing</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="banned">Banned</MenuItem>
              </TextField>
              <TextField
                select
                size="small"
                label="Account Origin"
                value={usersTypeFilter}
                onChange={(e) => {
                  setUsersTypeFilter(e.target.value);
                  setUsersPage(1);
                }}
                sx={{ minWidth: 140, flexGrow: { xs: 1, sm: 0 } }}
              >
                <MenuItem value="all">All ({usersMeta.counts?.total ?? usersMeta.total ?? users.length})</MenuItem>
                <MenuItem value="real">Real Users ({usersMeta.counts?.real ?? 0})</MenuItem>
                <MenuItem value="seeded">Seeded Demo ({usersMeta.counts?.seeded ?? 0})</MenuItem>
              </TextField>
            </Stack>
          </Box>

          {usersLoading && <LinearProgress />}

          {selectedUserIds.length > 0 && (
            <Box
              sx={{
                p: 1.5,
                px: 2.5,
                bgcolor: 'action.selected',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                {selectedUserIds.length} user{selectedUserIds.length > 1 ? 's' : ''} selected
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<Iconify icon="solar:user-block-bold" />}
                  onClick={() => handleBulkUserAction('ban')}
                  sx={{ fontWeight: 800 }}
                >
                  Bulk Ban
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="success"
                  startIcon={<Iconify icon="solar:shield-check-bold" />}
                  onClick={() => handleBulkUserAction('unban')}
                  sx={{ fontWeight: 800 }}
                >
                  Bulk Unban
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
                  onClick={() => handleBulkUserAction('delete')}
                  sx={{ fontWeight: 800 }}
                >
                  Bulk Delete
                </Button>
              </Stack>
            </Box>
          )}
          <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <Table sx={{ minWidth: 840 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={users.length > 0 && selectedUserIds.length === users.length}
                      indeterminate={selectedUserIds.length > 0 && selectedUserIds.length < users.length}
                      onChange={handleSelectAllUsers}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>User</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Origin</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Email Address</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Karma</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Account Standing</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Role Assignment</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} hover selected={selectedUserIds.includes(u.id)}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={selectedUserIds.includes(u.id)}
                        onChange={() => handleSelectUser(u.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar src={u.avatarUrl} alt={u.fullName} sx={{ width: 34, height: 34, border: '1px solid', borderColor: 'divider' }} />
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                            {u.fullName}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                            ID #{u.id}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {u.isSeeded ? (
                        <Chip
                          label="Seeded Demo"
                          size="small"
                          variant="soft"
                          color="default"
                          sx={{ fontWeight: 700, fontSize: 10, height: 22 }}
                        />
                      ) : (
                        <Chip
                          label="Real User"
                          size="small"
                          variant="soft"
                          color="success"
                          sx={{ fontWeight: 800, fontSize: 10, height: 22 }}
                        />
                      )}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 13 }}>{u.email}</TableCell>
                    <TableCell sx={{ fontWeight: 800, color: 'primary.main' }}>{u.karma || 0} pts</TableCell>
                    <TableCell>
                      {u.isBanned ? (
                        <Stack spacing={0.5} alignItems="flex-start">
                          <Chip label="BANNED" color="error" size="small" sx={{ fontWeight: 900, fontSize: 10 }} />
                          {u.banReason && (
                            <Typography variant="caption" sx={{ color: 'error.main', fontSize: 11 }}>
                              {u.banReason}
                            </Typography>
                          )}
                        </Stack>
                      ) : (
                        <Chip label="ACTIVE" color="success" size="small" sx={{ fontWeight: 900, fontSize: 10 }} />
                      )}
                    </TableCell>
                    <TableCell>
                      <TextField
                        select
                        size="small"
                        value={u.role || 'user'}
                        onChange={(e) => handleUserRoleChange(u.id, e.target.value)}
                        sx={{ minWidth: 130 }}
                      >
                        <MenuItem value="user">USER</MenuItem>
                        <MenuItem value="moderator">MODERATOR</MenuItem>
                        <MenuItem value="admin">ADMIN</MenuItem>
                      </TextField>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title={u.isBanned ? 'Unban User Account' : 'Ban User Account'}>
                          <IconButton
                            size="small"
                            color={u.isBanned ? 'success' : 'error'}
                            onClick={() => handleOpenBanModal(u)}
                            sx={{
                              bgcolor: u.isBanned ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                              '&:hover': {
                                bgcolor: u.isBanned ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                              },
                            }}
                          >
                            <Iconify icon={u.isBanned ? 'solar:shield-check-bold' : 'solar:shield-cross-bold'} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit User Profile & Role">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEditUser(u)}
                            sx={{
                              bgcolor: 'rgba(0, 167, 111, 0.08)',
                              '&:hover': { bgcolor: 'rgba(0, 167, 111, 0.16)' },
                            }}
                          >
                            <Iconify icon="solar:pen-bold" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete User Account">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteConfirmUser(u)}
                            sx={{
                              bgcolor: 'rgba(239, 68, 68, 0.08)',
                              '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.18)' },
                            }}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            {usersMeta.currentPage < usersMeta.lastPage ? (
              <Button
                size="small"
                variant="outlined"
                disabled={usersLoading}
                onClick={() => loadUsers(usersMeta.currentPage + 1, true)}
                sx={{ fontWeight: 800 }}
              >
                Load More Users ({users.length} of {usersMeta.total})
              </Button>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                Showing {users.length} of {usersMeta.total || users.length} users
              </Typography>
            )}
            <TablePagination
              component="div"
              count={usersMeta.total || users.length}
              page={Math.max(0, (usersMeta.currentPage || 1) - 1)}
              rowsPerPage={20}
              onPageChange={(e, newPage) => setUsersPage(newPage + 1)}
              rowsPerPageOptions={[20]}
            />
          </Stack>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* TAB: GAMES & IGDB SYNC CRUD                                          */}
      {/* ===================================================================== */}
      {currentTab === 'games' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Synchronized Game Database Catalog ({gamesMeta.total || games.length})
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Create games manually, edit metadata & requirements, delete entries, or 1-click import from IGDB.
                </Typography>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small"
                  placeholder="Search title, genre, slug..."
                  value={gamesSearch}
                  onChange={(e) => {
                    setGamesSearch(e.target.value);
                    setGamesPage(1);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 240 }}
                />
                <Button
                  variant="outlined"
                  startIcon={<Iconify icon="solar:add-circle-bold" />}
                  onClick={handleOpenCreateGame}
                  sx={{ fontWeight: 800 }}
                >
                  Create Game
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setIgdbDialogOpen(true)}
                  startIcon={<Iconify icon="solar:clapperboard-play-bold" />}
                  sx={{ fontWeight: 800 }}
                >
                  Sync from IGDB
                </Button>
              </Stack>
            </Stack>
          </Box>

          {gamesLoading && <LinearProgress />}

          <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <Table sx={{ minWidth: 840 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Title & Slug</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Platform</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Release Year</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Genre</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Metascore</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>IGDB ID</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {games.map((g) => {
                  const platformInfo = getGamePlatformInfo(g);
                  const metascore = formatMetascore(g.metacriticScore ?? g.metascore);
                  const year = g.releaseYear || (g.releaseDate ? new Date(g.releaseDate).getFullYear() : null);

                  return (
                  <TableRow key={g.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>#{g.id}</TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {g.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                        /{g.slug}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={platformInfo.primaryPlatform}
                        size="small"
                        variant="outlined"
                        color={platformInfo.isPc ? 'primary' : 'info'}
                        sx={{ fontWeight: 700, fontSize: 11 }}
                      />
                    </TableCell>
                    <TableCell>{year || '—'}</TableCell>
                    <TableCell>{g.genre || '—'}</TableCell>
                    <TableCell>
                      {metascore !== null ? (
                        <Chip
                          label={`${metascore}/100`}
                          color={metascore >= 75 ? 'success' : metascore >= 50 ? 'warning' : 'error'}
                          size="small"
                          sx={{ fontWeight: 800 }}
                        />
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          —
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                      {g.igdbId ? `#${g.igdbId}` : '—'}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        <IconButton size="small" color="primary" onClick={() => handleOpenEditGame(g)}>
                          <Iconify icon="solar:pen-bold" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => setDeleteConfirmGame(g)}>
                          <Iconify icon="solar:trash-bin-trash-bold" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
            {gamesMeta.currentPage < gamesMeta.lastPage ? (
              <Button
                size="small"
                variant="outlined"
                disabled={gamesLoading}
                onClick={() => loadGames(gamesMeta.currentPage + 1, true)}
                sx={{ fontWeight: 800 }}
              >
                Load More Games ({games.length} of {gamesMeta.total})
              </Button>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                Showing {games.length} of {gamesMeta.total || games.length} games
              </Typography>
            )}
            <TablePagination
              component="div"
              count={gamesMeta.total || games.length}
              page={Math.max(0, (gamesMeta.currentPage || 1) - 1)}
              rowsPerPage={20}
              onPageChange={(e, newPage) => setGamesPage(newPage + 1)}
              rowsPerPageOptions={[20]}
            />
          </Stack>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* TAB: DRM & CRACK TRACKER + COMMUNITY SUBMISSIONS MODERATION           */}
      {/* ===================================================================== */}
      {currentTab === 'cracks' && (
        <Stack spacing={3}>
          <Paper variant="outlined" sx={{ px: 2, borderRadius: 2 }}>
            <Tabs
              value={cracksSubTab}
              onChange={(_, v) => setCracksSubTab(v)}
              sx={{ minHeight: 46 }}
            >
              <Tab
                value="releases"
                label={`Tracked Releases (${cracksMeta.total || cracks.length})`}
                sx={{ fontWeight: 700, textTransform: 'none' }}
              />
              <Tab
                value="reports"
                label={`Community Reports (${crackSubmissions.length})`}
                sx={{ fontWeight: 700, textTransform: 'none' }}
              />
            </Tabs>
          </Paper>

          {cracksSubTab === 'reports' && (
          <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Community Crack Submissions Moderation Queue ({crackSubmissions.length})
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Approve genuine community crack reports (+50 Rep + auto-upsert official GameCrack & email alert) or reject false reports.
                </Typography>
              </Box>
              <TextField
                select
                size="small"
                label="Submission Status"
                value={crackSubmissionsStatus}
                onChange={(e) => setCrackSubmissionsStatus(e.target.value)}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="pending">Pending Review</MenuItem>
                <MenuItem value="verified">Verified</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="all">All Submissions</MenuItem>
              </TextField>
            </Box>

            {selectedSubmissionIds.length > 0 && (
              <Box
                sx={{
                  p: 1.5,
                  px: 2.5,
                  bgcolor: 'action.selected',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                  {selectedSubmissionIds.length} submission{selectedSubmissionIds.length > 1 ? 's' : ''} selected
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    startIcon={<Iconify icon="solar:check-circle-bold" />}
                    onClick={() => handleBulkSubmissionsAction('approve')}
                    sx={{ fontWeight: 800 }}
                  >
                    Bulk Approve (+50 Rep)
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    startIcon={<Iconify icon="solar:close-circle-bold" />}
                    onClick={() => handleBulkSubmissionsAction('reject')}
                    sx={{ fontWeight: 800 }}
                  >
                    Bulk Reject
                  </Button>
                </Stack>
              </Box>
            )}
            <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <Table sx={{ minWidth: 840 }}>
                <TableHead sx={{ bgcolor: 'background.neutral' }}>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={crackSubmissions.length > 0 && selectedSubmissionIds.length === crackSubmissions.length}
                        indeterminate={selectedSubmissionIds.length > 0 && selectedSubmissionIds.length < crackSubmissions.length}
                        onChange={handleSelectAllSubmissions}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Proposed Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>DRM / Scene Group</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Submitter</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Peer Votes</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>State</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>Moderate</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {crackSubmissions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                        No community crack submissions in `{crackSubmissionsStatus}` state.
                      </TableCell>
                    </TableRow>
                  ) : (
                    crackSubmissions.map((sub) => (
                      <TableRow key={sub.id} hover selected={selectedSubmissionIds.includes(sub.id)}>
                        <TableCell padding="checkbox">
                          <Checkbox
                            size="small"
                            checked={selectedSubmissionIds.includes(sub.id)}
                            onChange={() => handleSelectSubmission(sub.id)}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>{sub.gameTitle}</TableCell>
                        <TableCell>
                          <Chip
                            label={(sub.proposedStatus || 'cracked').toUpperCase()}
                            color={sub.proposedStatus === 'cracked' ? 'success' : 'info'}
                            size="small"
                            sx={{ fontWeight: 900, fontSize: 10 }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontSize: 12, fontFamily: 'monospace' }}>
                          {sub.drmProtection} • {sub.sceneGroup || 'Scene'}
                        </TableCell>
                        <TableCell sx={{ fontSize: 13 }}>{sub.user?.fullName || `User #${sub.userId}`}</TableCell>
                        <TableCell sx={{ fontWeight: 800 }}>
                          +{sub.upvotesCount || 0} / -{sub.downvotesCount || 0} (Net {sub.score || 0})
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={(sub.verificationStatus || 'pending').toUpperCase()}
                            color={
                              sub.verificationStatus === 'verified'
                                ? 'success'
                                : sub.verificationStatus === 'rejected'
                                  ? 'error'
                                  : 'warning'
                            }
                            size="small"
                            sx={{ fontWeight: 900, fontSize: 10 }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                            <Tooltip title="Approve Submission (+50 Karma to Submitter & Publish Official Crack Status)">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleModerateCrackSubmission(sub.id, 'verify')}
                                sx={{
                                  bgcolor: 'rgba(34, 197, 94, 0.12)',
                                  border: '1px solid',
                                  borderColor: 'success.main',
                                }}
                              >
                                <Iconify icon="solar:check-circle-bold" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject Submission (Flag Report as False / Inaccurate)">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleModerateCrackSubmission(sub.id, 'reject')}
                                sx={{
                                  bgcolor: 'rgba(239, 68, 68, 0.12)',
                                  border: '1px solid',
                                  borderColor: 'error.main',
                                }}
                              >
                                <Iconify icon="solar:close-circle-bold" />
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

          {cracksSubTab === 'releases' && (
          <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ p: 2.5 }}>
              <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    Official PC Game Anti-Tamper & DRM Database ({cracksMeta.total || cracks.length})
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Create, update, and delete official DRM protection and scene group records.
                  </Typography>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <TextField
                    size="small"
                    placeholder="Search game, DRM, scene group..."
                    value={cracksSearch}
                    onChange={(e) => {
                      setCracksSearch(e.target.value);
                      setCracksPage(1);
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ minWidth: 230 }}
                  />
                  <TextField
                    select
                    size="small"
                    label="Status"
                    value={cracksStatusFilter}
                    onChange={(e) => {
                      setCracksStatusFilter(e.target.value);
                      setCracksPage(1);
                    }}
                    sx={{ minWidth: 130 }}
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="cracked">Cracked</MenuItem>
                    <MenuItem value="uncracked">Uncracked</MenuItem>
                    <MenuItem value="drm_free">DRM-Free</MenuItem>
                  </TextField>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Iconify icon="solar:add-circle-bold" />}
                    onClick={() => handleOpenCrackDialog(null)}
                    sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}
                  >
                    Add / Update Crack
                  </Button>
                </Stack>
              </Stack>
            </Box>

            {cracksLoading && <LinearProgress />}

            <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <Table sx={{ minWidth: 840 }}>
                <TableHead sx={{ bgcolor: 'background.neutral' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>DRM / Protection</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Scene Group / Method</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Timeline</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cracks.map((crack) => (
                    <TableRow key={crack.id || crack.slug} hover>
                      <TableCell sx={{ fontWeight: 700, minWidth: 220 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            component="img"
                            src={getSafeGameCover(crack.game?.coverUrl || crack.coverUrl, crack.slug || crack.gameTitle)}
                            alt={crack.gameTitle}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = getSafeGameCover(null, crack.slug || crack.gameTitle);
                            }}
                            sx={{
                              width: 36,
                              minWidth: 36,
                              height: 48,
                              aspectRatio: '3 / 4',
                              objectFit: 'cover',
                              display: 'block',
                              borderRadius: 1,
                              bgcolor: 'background.neutral',
                              border: '1px solid',
                              borderColor: 'divider',
                              flexShrink: 0,
                            }}
                          />
                          <span>{crack.gameTitle}</span>
                        </Stack>
                      </TableCell>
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
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                          <Tooltip title="Edit DRM Protection & Scene Release Record">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleOpenCrackDialog(crack)}
                            >
                              <Iconify icon="solar:pen-bold" />
                            </IconButton>
                          </Tooltip>
                          {crack.id && (
                            <Tooltip title="Delete Official DRM Record Permanently">
                              <IconButton size="small" color="error" onClick={() => handleDeleteCrack(crack.id)}>
                                <Iconify icon="solar:trash-bin-trash-bold" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
              {cracksMeta.currentPage < cracksMeta.lastPage ? (
                <Button
                  size="small"
                  variant="outlined"
                  disabled={cracksLoading}
                  onClick={() => loadCracks(cracksMeta.currentPage + 1, true)}
                  sx={{ fontWeight: 800 }}
                >
                  Load More Crack Records ({cracks.length} of {cracksMeta.total})
                </Button>
              ) : (
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  Showing {cracks.length} of {cracksMeta.total || cracks.length} records
                </Typography>
              )}
              <TablePagination
                component="div"
                count={cracksMeta.total || cracks.length}
                page={Math.max(0, (cracksMeta.currentPage || 1) - 1)}
                rowsPerPage={20}
                onPageChange={(e, newPage) => setCracksPage(newPage + 1)}
                rowsPerPageOptions={[20]}
              />
            </Stack>
          </Card>
          )}
        </Stack>
      )}

      {/* ===================================================================== */}
      {/* TAB: GAMING THREADS (BOARDS) & COMMUNITY POSTS MODERATION             */}
      {/* ===================================================================== */}
      {currentTab === 'threads' && (
        <Stack spacing={4}>
          {/* BOARDS CRUD */}
          <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { sm: 'center' }, gap: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Gaming Community Threads & Discussion Boards ({threads.length})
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

            <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <Table sx={{ minWidth: 840 }}>
                <TableHead sx={{ bgcolor: 'background.neutral' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Thread & Slug</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Subscribers</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Posts</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Rules</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {threads.map((thread) => (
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
                      <TableCell sx={{ fontWeight: 800 }}>
                        {thread.$extras?.posts_count || thread.postsCount || 0}
                      </TableCell>
                      <TableCell sx={{ fontSize: 12, color: 'text.secondary' }}>
                        {Array.isArray(thread.rules) ? `${thread.rules.length} rules` : 'Default rules'}
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <IconButton size="small" color="primary" onClick={() => handleOpenEditThread(thread)}>
                            <Iconify icon="solar:pen-bold" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => setDeleteConfirmThread(thread)}>
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          {/* COMMUNITY POSTS MODERATION TABLE */}
          <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Community Discussions & Troubleshooting Posts Moderation ({postsMeta.total || posts.length})
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Certify Verified Fixes, pin important threads, or delete spam posts.
                </Typography>
              </Box>
              <TextField
                size="small"
                placeholder="Search post title, content..."
                value={postsSearch}
                onChange={(e) => {
                  setPostsSearch(e.target.value);
                  setPostsPage(1);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 250 }}
              />
            </Box>

            {postsLoading && <LinearProgress />}

            <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <Table sx={{ minWidth: 840 }}>
                <TableHead sx={{ bgcolor: 'background.neutral' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Post Title</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Board</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Author</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Score / Comments</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Badges</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>Moderation</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {posts.map((post) => (
                    <TableRow key={post.id} hover>
                      <TableCell sx={{ maxWidth: 320 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {post.title}
                        </Typography>
                        <Typography variant="caption" noWrap sx={{ color: 'text.secondary', display: 'block' }}>
                          {post.content}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={post.board?.name || 'General'} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                      </TableCell>
                      <TableCell sx={{ fontSize: 13 }}>{post.author?.fullName || 'Gamer'}</TableCell>
                      <TableCell sx={{ fontWeight: 800 }}>
                        {post.upvotes || 0} pts • {post.$extras?.comments_count || 0} replies
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5}>
                          {post.isSolved && <Chip label="SOLVED" color="success" size="small" sx={{ fontWeight: 900, fontSize: 10 }} />}
                          {post.isPinned && <Chip label="PINNED" color="info" size="small" sx={{ fontWeight: 900, fontSize: 10 }} />}
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                          <Tooltip title={post.isSolved ? 'Mark Post as Unsolved' : 'Verify as Solved Community Solution'}>
                            <IconButton
                              size="small"
                              color={post.isSolved ? 'success' : 'default'}
                              onClick={() => handleModeratePost(post, { isSolved: !post.isSolved })}
                              sx={{
                                bgcolor: post.isSolved ? 'rgba(34, 197, 94, 0.12)' : 'transparent',
                                border: '1px solid',
                                borderColor: post.isSolved ? 'success.main' : 'divider',
                              }}
                            >
                              <Iconify icon={post.isSolved ? 'solar:check-circle-bold' : 'solar:check-circle-outline'} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title={post.isPinned ? 'Unpin Post from Top of Board' : 'Pin Post to Top of Board'}>
                            <IconButton
                              size="small"
                              color={post.isPinned ? 'info' : 'default'}
                              onClick={() => handleModeratePost(post, { isPinned: !post.isPinned })}
                              sx={{
                                bgcolor: post.isPinned ? 'rgba(0, 184, 217, 0.12)' : 'transparent',
                                border: '1px solid',
                                borderColor: post.isPinned ? 'info.main' : 'divider',
                              }}
                            >
                              <Iconify icon={post.isPinned ? 'solar:pin-bold' : 'solar:pin-outline'} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete Post Permanently">
                            <IconButton size="small" color="error" onClick={() => handleDeletePost(post.id)}>
                              <Iconify icon="solar:trash-bin-trash-bold" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Stack>
      )}

      {/* ===================================================================== */}
      {/* TAB: BROADCASTS & MASS QUEUE NOTIFICATIONS                            */}
      {/* ===================================================================== */}
      {currentTab === 'notifications' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Platform Broadcasts & Queued Notification Dispatches ({notificationsMeta.total || notificationsList.length})
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Dispatch mass emails and instant live alerts via platform event queues.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <TextField
                size="small"
                placeholder="Search dispatches..."
                value={notificationsSearch}
                onChange={(e) => setNotificationsSearch(e.target.value)}
                sx={{ minWidth: 220 }}
              />
              <Button
                variant="contained"
                color="secondary"
                startIcon={<Iconify icon="solar:plain-bold" />}
                onClick={() => setNotifDialogOpen(true)}
                sx={{ fontWeight: 800 }}
              >
                New Mass Broadcast
              </Button>
            </Stack>
          </Box>

          <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <Table sx={{ minWidth: 840 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Title & Message</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Dispatched</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {notificationsList.map((n) => (
                  <TableRow key={n.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace' }}>#{n.id}</TableCell>
                    <TableCell>
                      <Chip label={(n.type || 'system').toUpperCase()} size="small" sx={{ fontWeight: 800, fontSize: 10 }} />
                    </TableCell>
                    <TableCell>
                      <strong>{n.title}</strong> — {n.message}
                    </TableCell>
                    <TableCell sx={{ fontSize: 12, color: 'text.secondary' }}>
                      {fRelativeOrDate(n.createdAt)}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" color="error" onClick={() => handleDeleteNotification(n.id)}>
                        <Iconify icon="solar:trash-bin-trash-bold" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* ===================================================================== */}
      {/* TAB: DROPDOWN & SYSTEM OPTIONS MANAGEMENT                             */}
      {/* ===================================================================== */}
      {currentTab === 'options' && (
        <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 2.5, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { md: 'center' }, gap: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Platform Dropdowns & Option Management Engine ({filteredDropdownOptions.length})
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                Full CRUD over all selectors and dropdown values. Create, edit, filter, or remove options.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Button
                variant="contained"
                color="primary"
                startIcon={<Iconify icon="solar:add-circle-bold" />}
                onClick={handleOpenCreateOption}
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

          <Box sx={{ px: 2.5, pb: 2 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }} justifyContent="space-between" sx={{ mb: 2 }}>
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
                  label={`Seeded (${optionsStats.seeded || dropdownOptions.filter((o) => o.isSeeded).length})`}
                  color={selectedOrigin === 'seeded' ? 'info' : 'default'}
                  variant={selectedOrigin === 'seeded' ? 'filled' : 'outlined'}
                  onClick={() => setSelectedOrigin('seeded')}
                  size="small"
                  sx={{ fontWeight: 800, cursor: 'pointer' }}
                />
                <Chip
                  label={`Manual (${optionsStats.manual || dropdownOptions.filter((o) => !o.isSeeded).length})`}
                  color={selectedOrigin === 'manual' ? 'warning' : 'default'}
                  variant={selectedOrigin === 'manual' ? 'filled' : 'outlined'}
                  onClick={() => setSelectedOrigin('manual')}
                  size="small"
                  sx={{ fontWeight: 800, cursor: 'pointer' }}
                />
              </Stack>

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

          <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <Table sx={{ minWidth: 840 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Origin</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Display Label</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>System Key</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Sort Order</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDropdownOptions.slice(0, optionsVisibleCount).map((opt) => (
                  <TableRow key={opt.id} hover>
                    <TableCell>
                      <Chip
                        label={opt.isSeeded ? 'Default' : 'Custom'}
                        color={opt.isSeeded ? 'info' : 'warning'}
                        size="small"
                        variant={opt.isSeeded ? 'outlined' : 'filled'}
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip label={opt.category} size="small" sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 11 }} />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>{opt.label}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, color: 'primary.main' }}>{opt.value}</TableCell>
                    <TableCell sx={{ fontSize: 13, color: 'text.secondary', maxWidth: 280 }}>{opt.description || '—'}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{opt.sortOrder || 0}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <IconButton size="small" color="primary" onClick={() => handleOpenEditOption(opt)}>
                          <Iconify icon="solar:pen-bold" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => setDeleteConfirmOption(opt)}>
                          <Iconify icon="solar:trash-bin-trash-bold" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {optionsVisibleCount < filteredDropdownOptions.length && (
            <Box sx={{ p: 2, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
              <Button
                variant="outlined"
                onClick={() => setOptionsVisibleCount((c) => c + 25)}
                sx={{ fontWeight: 800 }}
              >
                Load More Options ({Math.min(optionsVisibleCount, filteredDropdownOptions.length)} of {filteredDropdownOptions.length})
              </Button>
            </Box>
          )}
        </Card>
      )}

      {/* ===================================================================== */}
      {/* MODALS & DIALOGS                                                      */}
      {/* ===================================================================== */}



      {/* CREATE / EDIT USER MODAL */}
      <Dialog open={userModalOpen} onClose={() => setUserModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingUser ? `Edit User: ${editingUser.email}` : 'Create New User Account'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Full Name / Gamer Handle"
              value={userForm.fullName}
              onChange={(e) => setUserForm((p) => ({ ...p, fullName: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Email Address"
              value={userForm.email}
              onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
              fullWidth
            />
            <TextField
              label={editingUser ? 'New Password (leave blank to keep current)' : 'Initial Password'}
              type="password"
              value={userForm.password}
              onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Role"
                value={userForm.role}
                onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
                fullWidth
              >
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="moderator">Moderator</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
              <TextField
                label="Reputation Karma"
                type="number"
                value={userForm.karma}
                onChange={(e) => setUserForm((p) => ({ ...p, karma: e.target.value }))}
                fullWidth
              />
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserModalOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={userSubmitting} onClick={handleSaveUser} sx={{ fontWeight: 800 }}>
            {userSubmitting ? 'Saving...' : 'Save User'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* BAN / UNBAN USER MODAL */}
      <Dialog open={Boolean(banDialogUser)} onClose={() => setBanDialogUser(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, color: banDialogUser?.isBanned ? 'success.main' : 'error.main' }}>
          {banDialogUser?.isBanned ? `Unban ${banDialogUser?.fullName}?` : `Ban ${banDialogUser?.fullName}?`}
        </DialogTitle>
        <DialogContent dividers>
          {banDialogUser?.isBanned ? (
            <Typography variant="body2">
              Restoring <strong>{banDialogUser?.email}</strong> will re-enable login and API access immediately.
            </Typography>
          ) : (
            <Stack spacing={2}>
              <Alert severity="warning">
                Banning <strong>{banDialogUser?.email}</strong> immediately revokes all active bearer tokens and blocks future logins.
              </Alert>
              <TextField
                label="Ban Reason (Shown to user & logged in event_logs)"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                fullWidth
                multiline
                rows={3}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBanDialogUser(null)}>Cancel</Button>
          <Button
            variant="contained"
            color={banDialogUser?.isBanned ? 'success' : 'error'}
            disabled={banSubmitting}
            onClick={handleConfirmBanToggle}
            sx={{ fontWeight: 800 }}
          >
            {banSubmitting ? 'Processing...' : banDialogUser?.isBanned ? 'Confirm Unban' : 'Confirm Ban & Revoke Tokens'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE USER CONFIRM DIALOG */}
      <Dialog open={Boolean(deleteConfirmUser)} onClose={() => setDeleteConfirmUser(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, color: 'error.main' }}>Delete User Account?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Permanently delete <strong>{deleteConfirmUser?.fullName}</strong> ({deleteConfirmUser?.email})?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmUser(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteUser} sx={{ fontWeight: 800 }}>
            Delete User
          </Button>
        </DialogActions>
      </Dialog>

      {/* CREATE / EDIT GAME MODAL */}
      <Dialog open={gameModalOpen} onClose={() => setGameModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingGame ? `Edit Game: ${editingGame.title}` : 'Add New Game to Catalog'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Game Title"
              value={gameForm.title}
              onChange={(e) => setGameForm((p) => ({ ...p, title: e.target.value }))}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Genre"
                value={gameForm.genre}
                onChange={(e) => setGameForm((p) => ({ ...p, genre: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Release Year"
                type="number"
                value={gameForm.releaseYear}
                onChange={(e) => setGameForm((p) => ({ ...p, releaseYear: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Metascore"
                type="number"
                value={gameForm.metascore}
                onChange={(e) => setGameForm((p) => ({ ...p, metascore: e.target.value }))}
                fullWidth
              />
            </Stack>
            <TextField
              label="Cover Image URL"
              value={gameForm.coverImage}
              onChange={(e) => setGameForm((p) => ({ ...p, coverImage: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Technical Summary"
              value={gameForm.summary}
              onChange={(e) => setGameForm((p) => ({ ...p, summary: e.target.value }))}
              fullWidth
              multiline
              rows={3}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGameModalOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={gameSubmitting} onClick={handleSaveGame} sx={{ fontWeight: 800 }}>
            {gameSubmitting ? 'Saving...' : 'Save Game'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE GAME CONFIRM DIALOG */}
      <Dialog open={Boolean(deleteConfirmGame)} onClose={() => setDeleteConfirmGame(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, color: 'error.main' }}>Delete Game?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Delete <strong>{deleteConfirmGame?.title}</strong> and its associated requirements?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmGame(null)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteGame} sx={{ fontWeight: 800 }}>
            Confirm Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* EDIT BENCHMARK DIALOG */}
      <Dialog open={Boolean(editBenchmarkRow)} onClose={() => setEditBenchmarkRow(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Edit Benchmark #{editBenchmarkRow?.id}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Average FPS"
                type="number"
                value={benchEditForm.avgFps}
                onChange={(e) => setBenchEditForm((p) => ({ ...p, avgFps: e.target.value }))}
                fullWidth
              />
              <TextField
                label="1% Low FPS"
                type="number"
                value={benchEditForm.minFps1Percent}
                onChange={(e) => setBenchEditForm((p) => ({ ...p, minFps1Percent: e.target.value }))}
                fullWidth
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Resolution"
                value={benchEditForm.resolution}
                onChange={(e) => setBenchEditForm((p) => ({ ...p, resolution: e.target.value }))}
                fullWidth
              >
                <MenuItem value="1080p">1080p</MenuItem>
                <MenuItem value="1440p">1440p</MenuItem>
                <MenuItem value="4k">4K</MenuItem>
              </TextField>
              <TextField
                label="Graphics Preset"
                value={benchEditForm.graphicsPreset}
                onChange={(e) => setBenchEditForm((p) => ({ ...p, graphicsPreset: e.target.value }))}
                fullWidth
              />
            </Stack>
            <TextField
              label="Notes"
              value={benchEditForm.notes}
              onChange={(e) => setBenchEditForm((p) => ({ ...p, notes: e.target.value }))}
              fullWidth
              multiline
              rows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditBenchmarkRow(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveBenchmarkEdit} sx={{ fontWeight: 800 }}>
            Save Benchmark
          </Button>
        </DialogActions>
      </Dialog>

      {/* ADD / EDIT DROPDOWN OPTION DIALOG */}
      <Dialog open={addOptionOpen} onClose={() => setAddOptionOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingOption ? `Edit Dropdown Option: ${editingOption.label}` : 'Add New Dropdown / Selector Option'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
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
                value={customCategoryInput}
                onChange={(e) => setCustomCategoryInput(e.target.value)}
                fullWidth
              />
            )}

            <TextField
              label="Display Label"
              value={newOptLabel}
              onChange={(e) => {
                setNewOptLabel(e.target.value);
                if (!editingOption && !newOptValue) {
                  setNewOptValue(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)+/g, ''));
                }
              }}
              fullWidth
              required
            />

            <TextField
              label="Internal Option Key (Slug)"
              value={newOptValue}
              onChange={(e) => setNewOptValue(e.target.value)}
              fullWidth
            />

            <TextField
              label="Description"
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
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddOptionOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            disabled={addOptionSubmitting || !newOptLabel.trim()}
            onClick={handleSaveOption}
            sx={{ fontWeight: 800 }}
          >
            {addOptionSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Save Option'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE OPTION CONFIRMATION DIALOG */}
      <Dialog open={Boolean(deleteConfirmOption)} onClose={() => setDeleteConfirmOption(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Confirm Deletion</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Delete option <b>{deleteConfirmOption?.label}</b> ({deleteConfirmOption?.value})?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOption(null)}>Cancel</Button>
          <Button variant="contained" color="error" disabled={deletingOption} onClick={handleDeleteOption} sx={{ fontWeight: 800 }}>
            {deletingOption ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* IGDB 1-CLICK SYNC DIALOG */}
      <Dialog open={igdbDialogOpen} onClose={() => setIgdbDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Global Games Catalog Import (IGDB v4)</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Search the IGDB directory and click &ldquo;Import to Database&rdquo; to persist cover art, metadata, and baseline hardware requirements.
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. Alan Wake 2, Helldivers 2, Space Marine 2"
              value={igdbSearchTitle}
              onChange={(e) => setIgdbSearchTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchIgdb()}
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
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    IGDB ID: #{candidate.id} • Score: {Math.round(candidate.aggregated_rating || 88)}%
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="contained"
                  color="primary"
                  disabled={igdbImportingId === candidate.id}
                  onClick={() => handleImportIgdbCandidate(candidate)}
                  sx={{ fontWeight: 800, textTransform: 'none' }}
                >
                  {igdbImportingId === candidate.id ? 'Importing...' : 'Import to Database'}
                </Button>
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIgdbDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* MASS BROADCAST / QUEUE NOTIFICATION DIALOG */}
      <Dialog open={notifDialogOpen} onClose={() => setNotifDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Enqueue Mass Broadcast & Email Campaign</DialogTitle>
        <DialogContent dividers>
          <Alert severity="info" sx={{ mb: 2 }}>
            Dispatched via asynchronous event queues so HTTP requests never block.
          </Alert>

          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Category"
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
                select
                label="Target Audience"
                value={notifAudience}
                onChange={(e) => setNotifAudience(e.target.value)}
                fullWidth
              >
                <MenuItem value="all">All Active Users</MenuItem>
                <MenuItem value="verified_users">Verified Contributors</MenuItem>
                <MenuItem value="moderators">Moderators & Admins</MenuItem>
                <MenuItem value="admins">Admins Only</MenuItem>
              </TextField>
            </Stack>

            <TextField
              select
              label="Delivery Transport"
              value={notifChannel}
              onChange={(e) => setNotifChannel(e.target.value)}
              fullWidth
            >
              <MenuItem value="both">Mass Email Queue + Instant Live Notification</MenuItem>
              <MenuItem value="notification">In-App & Instant Live Broadcast Only</MenuItem>
              <MenuItem value="email">Mass Email Queue Only</MenuItem>
            </TextField>

            <TextField
              label="Headline / Subject"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              fullWidth
              placeholder="e.g. Patch 2.13 Live with FSR 3.1 Frame Gen"
            />

            <TextField
              label="Message Body (Supports {{userName}})"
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
          <Button
            variant="contained"
            color="secondary"
            disabled={notifSubmitting}
            onClick={handleBroadcastNotification}
            sx={{ fontWeight: 800 }}
          >
            {notifSubmitting ? 'Enqueuing...' : 'Enqueue Campaign'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* CREATE / EDIT COMMUNITY THREAD DIALOG */}
      <Dialog open={threadModalOpen} onClose={() => setThreadModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingThread ? `Edit Thread: ${editingThread.name}` : 'Create New Gaming Thread / Board'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <TextField
              label="Thread Title / Name"
              value={threadName}
              onChange={(e) => {
                setThreadName(e.target.value);
                if (!editingThread && !threadSlug) {
                  setThreadSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                }
              }}
              fullWidth
              required
            />
            <TextField
              label="Slug Identifier"
              value={threadSlug}
              onChange={(e) => setThreadSlug(e.target.value)}
              fullWidth
              disabled={!!editingThread}
            />
            <TextField
              label="Board Description"
              value={threadDesc}
              onChange={(e) => setThreadDesc(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />
            <TextField
              label="Subscriber Count"
              type="number"
              value={threadSubscribers}
              onChange={(e) => setThreadSubscribers(e.target.value)}
              fullWidth
            />
            <TextField
              label="Community Rules (One per line)"
              value={threadRules}
              onChange={(e) => setThreadRules(e.target.value)}
              multiline
              rows={3}
              fullWidth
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
            {threadSubmitting ? 'Saving...' : editingThread ? 'Save Changes' : 'Create Thread'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* DELETE THREAD CONFIRMATION DIALOG */}
      <Dialog open={!!deleteConfirmThread} onClose={() => setDeleteConfirmThread(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, color: 'error.main' }}>Delete Community Thread?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Delete thread <strong>{deleteConfirmThread?.name}</strong> (#{deleteConfirmThread?.slug})?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmThread(null)}>Cancel</Button>
          <Button variant="contained" color="error" disabled={deletingThread} onClick={handleDeleteThread} sx={{ fontWeight: 800 }}>
            {deletingThread ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ADMIN CREATE / UPDATE CRACK STATUS DIALOG */}
      <Dialog open={crackDialogOpen} onClose={() => setCrackDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Post / Update Game Crack Status</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 0.5 }}>
            <GameLookupAutocomplete
              label="Select Game (Catalog & IGDB Lookup)"
              value={crackForm.gameTitle}
              onChange={(selected) => {
                if (!selected) {
                  setCrackForm((prev) => ({ ...prev, gameTitle: '', slug: '' }));
                } else if (typeof selected === 'string') {
                  const slug = selected.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                  setCrackForm((prev) => ({ ...prev, gameTitle: selected, slug }));
                } else {
                  setCrackForm((prev) => ({
                    ...prev,
                    gameTitle: selected.title,
                    slug: selected.slug || prev.slug,
                  }));
                }
              }}
              required
            />

            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  select
                  label="Crack Status"
                  value={crackForm.status}
                  onChange={(e) => setCrackForm({ ...crackForm, status: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="cracked">Cracked</MenuItem>
                  <MenuItem value="uncracked">Uncracked</MenuItem>
                  <MenuItem value="drm_free">DRM-Free</MenuItem>
                </TextField>
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="DRM / Protection"
                  value={crackForm.drmProtection}
                  onChange={(e) => setCrackForm({ ...crackForm, drmProtection: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Scene Group / Bypass"
                  value={crackForm.sceneGroup}
                  onChange={(e) => setCrackForm({ ...crackForm, sceneGroup: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Protection Duration"
                  value={crackForm.daysUntilCrack}
                  onChange={(e) => setCrackForm({ ...crackForm, daysUntilCrack: e.target.value })}
                  fullWidth
                />
              </Grid>
              <Grid xs={12}>
                <TextField
                  label="Performance & Frame-Time Notes"
                  value={crackForm.performanceImpact}
                  onChange={(e) => setCrackForm({ ...crackForm, performanceImpact: e.target.value })}
                  fullWidth
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCrackDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            disabled={crackSubmitting || !crackForm.gameTitle.trim()}
            onClick={handleSaveCrackStatus}
            sx={{ fontWeight: 800 }}
          >
            {crackSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Save & Broadcast'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
