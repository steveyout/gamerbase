'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Alert from '@mui/material/Alert';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Grid from '@mui/material/Unstable_Grid2';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { api } from 'src/utils/api';
import { useAuthContext } from 'src/auth/hooks';
import { getGravatarUrl } from 'src/utils/user-url';
import { GameAvatarPickerDialog } from 'src/components/avatar/game-avatar-picker-dialog';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

export function UserSettingsView() {
  const { user: authUser, checkUserSession } = useAuthContext();

  const [currentTab, setCurrentTab] = useState('profile');
  const [loading, setLoading] = useState(true);


  // Profile State
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    bio: '',
    avatarUrl: '',
    hardwareProfile: {},
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  // Security / Password State
  const [securityForm, setSecurityForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState({ current: false, new: false, confirm: false });
  const [savingPassword, setSavingPassword] = useState(false);

  // Notifications State
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    threadReplyAlerts: true,
    crackAlerts: true,
    benchmarkVerificationAlerts: true,
  });
  const [savingNotifications, setSavingNotifications] = useState(false);

  // Subscribed Threads State
  const [subscribedThreads, setSubscribedThreads] = useState([]);
  const [loadingThreads, setLoadingThreads] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, threadsRes] = await Promise.all([
        api.get('/user/settings'),
        api.get('/user/subscribed-threads'),
      ]);

      if (settingsRes.data) {
        setProfile({
          fullName: settingsRes.data.profile?.fullName || authUser?.displayName || '',
          email: settingsRes.data.profile?.email || authUser?.email || '',
          bio: settingsRes.data.profile?.bio || '',
          avatarUrl: settingsRes.data.profile?.avatarUrl || authUser?.photoURL || '',
          hardwareProfile: settingsRes.data.profile?.hardwareProfile || {},
        });
        if (settingsRes.data.settings) {
          setNotificationSettings(settingsRes.data.settings);
        }
      }

      if (threadsRes.data?.data) {
        setSubscribedThreads(threadsRes.data.data);
      }
    } catch (e) {
      console.warn('Failed to load user settings:', e);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
    setTimeout(() => setToast({ open: false, message: '', severity: 'success' }), 4000);
  };

  // 1. Save Profile
  const handleSaveProfile = async () => {
    if (!profile.fullName.trim()) {
      showToast('Full name is required', 'warning');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.patch('/user/profile', {
        fullName: profile.fullName,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
      });
      showToast(res.data?.message || 'Profile saved successfully!');
      if (checkUserSession) checkUserSession();
    } catch (err) {
      showToast(err?.response?.data?.error || err?.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // 2. Select Avatar from Vault
  const handleSelectVaultAvatar = async (url) => {
    setProfile((prev) => ({ ...prev, avatarUrl: url }));
    try {
      await api.patch('/user/avatar', { avatarUrl: url });
      showToast('Avatar equipped successfully!');
      if (checkUserSession) checkUserSession();
    } catch (err) {
      showToast(err?.response?.data?.error || err?.message || 'Failed to equip avatar', 'error');
    }
  };

  // 3. Select Gravatar Style
  const handleSelectGravatarStyle = (variant) => {
    const url = getGravatarUrl(profile.email || authUser?.email || 'gamer', variant, 240);
    setProfile((prev) => ({ ...prev, avatarUrl: url }));
    showToast(`Switched avatar to Gravatar (${variant}) style! Click Save Profile to lock in.`);
  };

  // 4. Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!securityForm.currentPassword || !securityForm.newPassword) {
      showToast('Please enter both current and new password', 'warning');
      return;
    }
    if (securityForm.newPassword.length < 8) {
      showToast('New password must be at least 8 characters long', 'warning');
      return;
    }
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      showToast('New password and confirmation do not match', 'warning');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.post('/user/change-password', securityForm);
      showToast(res.data?.message || 'Password changed successfully!');
      setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err?.response?.data?.error || err?.message || 'Failed to change password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  // 5. Save Notifications
  const handleSaveNotifications = async () => {
    setSavingNotifications(true);
    try {
      const res = await api.put('/user/settings', notificationSettings);
      showToast(res.data?.message || 'Notification preferences saved!');
    } catch (err) {
      showToast(err?.response?.data?.error || err?.message || 'Failed to save notifications', 'error');
    } finally {
      setSavingNotifications(false);
    }
  };

  // 6. Unsubscribe from Thread
  const handleUnsubscribe = async (postId) => {
    try {
      await api.post(`/community/posts/${postId}/subscribe`);
      setSubscribedThreads((prev) => prev.filter((t) => t.post?.id !== postId));
      showToast('Unsubscribed from thread notifications.');
    } catch (err) {
      showToast(err?.response?.data?.error || err?.message || 'Failed to unsubscribe', 'error');
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      <Stack spacing={3}>
        {/* Page Header */}
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            Account & Security Settings
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Manage your personal profile, gaming avatar, account credentials, thread subscriptions, and notification preferences.
          </Typography>
        </Box>

        {/* Global Toast Alert */}
        {toast.open && (
          <Alert severity={toast.severity} sx={{ fontWeight: 800 }}>
            {toast.message}
          </Alert>
        )}

        {/* Settings Navigation Tabs */}
        <Card sx={{ borderRadius: 2 }}>
          <Tabs
            value={currentTab}
            onChange={(e, val) => setCurrentTab(val)}
            sx={{ px: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Tab
              label="Profile & Avatar"
              value="profile"
              icon={<Iconify icon="solar:user-id-bold" />}
              iconPosition="start"
              sx={{ fontWeight: 800 }}
            />
            <Tab
              label="Security & Password"
              value="security"
              icon={<Iconify icon="solar:shield-keyhole-bold" />}
              iconPosition="start"
              sx={{ fontWeight: 800 }}
            />
            <Tab
              label="Notification Preferences"
              value="notifications"
              icon={<Iconify icon="solar:bell-bing-bold" />}
              iconPosition="start"
              sx={{ fontWeight: 800 }}
            />
            <Tab
              label={`Subscribed Threads (${subscribedThreads.length})`}
              value="threads"
              icon={<Iconify icon="solar:bookmark-opened-bold" />}
              iconPosition="start"
              sx={{ fontWeight: 800 }}
            />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {/* ---------------- TAB 1: PROFILE & AVATAR ---------------- */}
            {currentTab === 'profile' && (
              <Grid container spacing={3}>
                {/* Left: Avatar Management */}
                <Grid xs={12} md={4}>
                  <Card sx={{ p: 3, textAlign: 'center', border: '1px solid', borderColor: 'divider' }}>
                    <Avatar
                      src={profile.avatarUrl}
                      alt={profile.fullName}
                      sx={{
                        width: 120,
                        height: 120,
                        mx: 'auto',
                        mb: 2,
                        boxShadow: '0 8px 24px rgba(0, 240, 255, 0.25)',
                        border: '3px solid',
                        borderColor: 'primary.main',
                      }}
                    >
                      {profile.fullName?.charAt(0) || 'G'}
                    </Avatar>

                    <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                      {profile.fullName || 'PC Gamer'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
                      {profile.email}
                    </Typography>

                    <Button
                      fullWidth
                      variant="contained"
                      color="primary"
                      startIcon={<Iconify icon="solar:gamepad-bold" />}
                      onClick={() => setAvatarPickerOpen(true)}
                      sx={{ fontWeight: 800, mb: 1.5 }}
                    >
                      Choose From 20 Free Gravatars
                    </Button>

                    <Divider sx={{ my: 2 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        OR GENERATE GRAVATAR
                      </Typography>
                    </Divider>

                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1, textAlign: 'left' }}>
                      Deterministic Gamer Gravatars:
                    </Typography>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap justifyContent="center">
                      {['robohash', 'monsterid', 'retro', 'wavatar', 'identicon'].map((style) => (
                        <Chip
                          key={style}
                          label={style}
                          size="small"
                          onClick={() => handleSelectGravatarStyle(style)}
                          sx={{ textTransform: 'capitalize', fontWeight: 700, fontSize: 11 }}
                        />
                      ))}
                    </Stack>
                  </Card>
                </Grid>

                {/* Right: Profile Details Form */}
                <Grid xs={12} md={8}>
                  <Card sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" sx={{ fontWeight: 900, mb: 2.5 }}>
                      Personal Gamer Details
                    </Typography>

                    <Stack spacing={2.5}>
                      <TextField
                        fullWidth
                        label="Full Display Name"
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        helperText="Visible across community threads, verified benchmarks, and leaderboards."
                      />

                      <TextField
                        fullWidth
                        disabled
                        label="Account Email Address"
                        value={profile.email}
                        helperText="Email is permanently bound to your GamerBase account ID."
                      />

                      <TextField
                        fullWidth
                        label="Direct Avatar Image URL"
                        placeholder="https://... or gravatar URL"
                        value={profile.avatarUrl}
                        onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                        helperText="You can also paste any custom direct image link here."
                      />

                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Gamer Bio / Rig Signature"
                        placeholder="Share your favorite gaming genres, rig build philosophy, or competitive history..."
                        value={profile.bio}
                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      />

                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={handleSaveProfile}
                          disabled={savingProfile}
                          startIcon={savingProfile ? <CircularProgress size={18} color="inherit" /> : <Iconify icon="solar:diskette-bold" />}
                          sx={{ fontWeight: 800, px: 3 }}
                        >
                          {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
                        </Button>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* ---------------- TAB 2: SECURITY & PASSWORD ---------------- */}
            {currentTab === 'security' && (
              <Grid container spacing={3}>
                <Grid xs={12} md={7}>
                  <Card sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
                      Change Account Password
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                      Protect your benchmarks, contributor reputation, and discussions with a secure, highly-encrypted password.
                    </Typography>

                    <Stack spacing={2.5} component="form" onSubmit={handleChangePassword}>
                      <TextField
                        fullWidth
                        type={showPassword.current ? 'text' : 'password'}
                        label="Current Password"
                        value={securityForm.currentPassword}
                        onChange={(e) => setSecurityForm({ ...securityForm, currentPassword: e.target.value })}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                              >
                                <Iconify icon={showPassword.current ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />

                      <TextField
                        fullWidth
                        type={showPassword.new ? 'text' : 'password'}
                        label="New Password"
                        value={securityForm.newPassword}
                        onChange={(e) => setSecurityForm({ ...securityForm, newPassword: e.target.value })}
                        helperText="Must be at least 8 characters long."
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                              >
                                <Iconify icon={showPassword.new ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />

                      <TextField
                        fullWidth
                        type={showPassword.confirm ? 'text' : 'password'}
                        label="Confirm New Password"
                        value={securityForm.confirmPassword}
                        onChange={(e) => setSecurityForm({ ...securityForm, confirmPassword: e.target.value })}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                size="small"
                                onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                              >
                                <Iconify icon={showPassword.confirm ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />

                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
                        <Button
                          type="submit"
                          variant="contained"
                          color="primary"
                          disabled={savingPassword}
                          startIcon={savingPassword ? <CircularProgress size={18} color="inherit" /> : <Iconify icon="solar:lock-password-bold" />}
                          sx={{ fontWeight: 800, px: 3 }}
                        >
                          {savingPassword ? 'Updating Password...' : 'Update Password'}
                        </Button>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>

                <Grid xs={12} md={5}>
                  <Card sx={{ p: 3, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6" sx={{ fontWeight: 900, mb: 1.5 }}>
                      Session & Security Telemetry
                    </Typography>

                    <Stack spacing={2}>
                      <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'background.neutral' }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, display: 'block' }}>
                          SECURITY & ENCRYPTION STANDARD
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'success.main' }}>
                          Enterprise Military-Grade Salted Hashing
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                          Multi-pass key derivation defends against offline unauthorized access.
                        </Typography>
                      </Box>

                      <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'background.neutral' }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, display: 'block' }}>
                          ACTIVE LOGIN STATE
                        </Typography>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                          Authenticated Session Active
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                          Authorization: <strong>{authUser?.role?.toUpperCase() || 'USER'}</strong> • Verified secure session.
                        </Typography>
                      </Box>
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* ---------------- TAB 3: NOTIFICATIONS ---------------- */}
            {currentTab === 'notifications' && (
              <Card sx={{ p: 3, border: '1px solid', borderColor: 'divider', maxWidth: 720 }}>
                <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
                  Notification & Email Preferences
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                  Configure what platform events trigger in-app bell notifications and email communications.
                </Typography>

                <Stack spacing={3}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ pr: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                        Email Notifications & Platform Updates
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Receive welcome emails, security alerts, and essential system notifications.
                      </Typography>
                    </Box>
                    <Switch
                      checked={Boolean(notificationSettings.emailNotifications)}
                      onChange={(e) =>
                        setNotificationSettings({ ...notificationSettings, emailNotifications: e.target.checked })
                      }
                      color="primary"
                    />
                  </Box>

                  <Divider />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ pr: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                        Subscribed Thread Reply Alerts
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Get notified whenever other gamers post replies, fixes, or solutions on discussions you follow.
                      </Typography>
                    </Box>
                    <Switch
                      checked={Boolean(notificationSettings.threadReplyAlerts)}
                      onChange={(e) =>
                        setNotificationSettings({ ...notificationSettings, threadReplyAlerts: e.target.checked })
                      }
                      color="primary"
                    />
                  </Box>

                  <Divider />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ pr: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                        Crack & DRM Removal Watch Alerts
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Receive alerts when game DRM status changes (e.g. Denuvo removed or cracked).
                      </Typography>
                    </Box>
                    <Switch
                      checked={Boolean(notificationSettings.crackAlerts)}
                      onChange={(e) =>
                        setNotificationSettings({ ...notificationSettings, crackAlerts: e.target.checked })
                      }
                      color="warning"
                    />
                  </Box>

                  <Divider />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ pr: 2 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                        Benchmark Verification Alerts (+25 Rep)
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Get notified when community moderators audit and certify your submitted hardware benchmark runs.
                      </Typography>
                    </Box>
                    <Switch
                      checked={Boolean(notificationSettings.benchmarkVerificationAlerts)}
                      onChange={(e) =>
                        setNotificationSettings({
                          ...notificationSettings,
                          benchmarkVerificationAlerts: e.target.checked,
                        })
                      }
                      color="success"
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleSaveNotifications}
                      disabled={savingNotifications}
                      startIcon={savingNotifications ? <CircularProgress size={18} color="inherit" /> : <Iconify icon="solar:diskette-bold" />}
                      sx={{ fontWeight: 800, px: 3 }}
                    >
                      {savingNotifications ? 'Saving...' : 'Save Notification Preferences'}
                    </Button>
                  </Box>
                </Stack>
              </Card>
            )}

            {/* ---------------- TAB 4: SUBSCRIBED THREADS ---------------- */}
            {currentTab === 'threads' && (
              <Card sx={{ border: '1px solid', borderColor: 'divider' }}>
                <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    My Subscribed Discussions & Fixes ({subscribedThreads.length})
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    You will receive real-time notifications when new comments or solutions are posted to these threads.
                  </Typography>
                </Box>

                {subscribedThreads.length === 0 ? (
                  <Box sx={{ p: 5, textAlign: 'center' }}>
                    <Iconify icon="solar:bookmark-opened-bold-duotone" width={48} sx={{ color: 'text.disabled', mb: 1.5 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      No Subscribed Discussions Yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
                      Click the &ldquo;Subscribe&rdquo; button on any community discussion thread to follow replies and technical fixes.
                    </Typography>
                    <Button
                      component={Link}
                      href="/community"
                      variant="outlined"
                      color="primary"
                      startIcon={<Iconify icon="solar:chat-round-dots-bold" />}
                      sx={{ fontWeight: 800 }}
                    >
                      Explore Community Threads
                    </Button>
                  </Box>
                ) : (
                  <TableContainer sx={{ overflowX: 'auto' }}>
                    <Table>
                      <TableHead sx={{ bgcolor: 'background.neutral' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 800 }}>Discussion Title</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Board / Game</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Author</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Replies</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Subscribed</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {subscribedThreads.map(({ subscriptionId, subscribedAt, post }) => (
                          <TableRow key={subscriptionId} hover>
                            <TableCell sx={{ maxWidth: 360 }}>
                              <Typography
                                component={Link}
                                href={`/community/${post.boardSlug}/${post.slug}`}
                                variant="subtitle2"
                                noWrap
                                sx={{
                                  fontWeight: 800,
                                  color: 'text.primary',
                                  textDecoration: 'none',
                                  '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                                }}
                              >
                                {post.title}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={post.boardName || post.boardSlug}
                                size="small"
                                variant="outlined"
                                color="primary"
                                sx={{ fontWeight: 700, fontSize: 11 }}
                              />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {post.author?.fullName || 'Community Gamer'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={`${post.commentsCount || 0} replies`}
                                size="small"
                                sx={{ fontWeight: 800, fontSize: 11 }}
                              />
                            </TableCell>
                            <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>
                              {fRelativeOrDate(subscribedAt)}
                            </TableCell>
                            <TableCell align="right">
                              <Stack direction="row" spacing={1} justifyContent="flex-end">
                                <Button
                                  size="small"
                                  component={Link}
                                  href={`/community/${post.boardSlug}/${post.slug}`}
                                  variant="outlined"
                                  color="info"
                                  sx={{ fontWeight: 800, textTransform: 'none' }}
                                >
                                  View Thread
                                </Button>
                                <Tooltip title="Unsubscribe from thread notifications">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    onClick={() => handleUnsubscribe(post.id)}
                                  >
                                    <Iconify icon="solar:bell-off-bold" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Card>
            )}
          </Box>
        </Card>
      </Stack>

      {/* Gaming Avatar Picker Vault Dialog */}
      <GameAvatarPickerDialog
        userEmail={profile.email || authUser?.email}
        title='Choose From 20 Free Gravatars'
        open={avatarPickerOpen}
        onClose={() => setAvatarPickerOpen(false)}
        selectedAvatarUrl={profile.avatarUrl}
        onSelectAvatar={handleSelectVaultAvatar}
      />
    </DashboardContent>
  );
}
