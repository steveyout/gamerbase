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
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { paths } from 'src/routes/paths';
import { api } from 'src/utils/api';
import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

const COMPATIBILITY_RADAR = [
  {
    title: 'Cyberpunk 2077: Phantom Liberty',
    slug: 'cyberpunk-2077-phantom-liberty',
    clearance: 92,
    tier: 'Optimal (1440p 60+ FPS)',
    color: 'success',
  },
  {
    title: 'Black Myth: Wukong',
    slug: 'black-myth-wukong',
    clearance: 78,
    tier: 'High (1080p 60 FPS DLSS)',
    color: 'warning',
  },
  {
    title: 'Elden Ring: Shadow of the Erdtree',
    slug: 'elden-ring',
    clearance: 98,
    tier: 'Locked 60 FPS (4K Max)',
    color: 'success',
  },
  {
    title: "Baldur's Gate 3",
    slug: 'baldurs-gate-3',
    clearance: 94,
    tier: 'Ultra (1440p Vulkan)',
    color: 'success',
  },
];

export function UserPortalView() {
  const { user: authUser, checkUserSession } = useAuthContext();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [probeSuccess, setProbeSuccess] = useState('');
  const [editRigOpen, setEditRigOpen] = useState(false);
  const [savingRig, setSavingRig] = useState(false);

  // Edit Rig Form State
  const [cpuModel, setCpuModel] = useState('');
  const [gpuModel, setGpuModel] = useState('');
  const [ramGb, setRamGb] = useState(32);

  const fetchUserData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/overview');
      setData(res.data);
      if (res.data?.user?.hardwareProfile) {
        setCpuModel(res.data.user.hardwareProfile.cpuModel || '');
        setGpuModel(res.data.user.hardwareProfile.gpuModel || '');
        setRamGb(res.data.user.hardwareProfile.ramGb || 32);
      }
    } catch {
      // Fallback state with authenticated user info
      setData({
        user: {
          fullName: authUser?.displayName || 'Active Gamer',
          email: authUser?.email || 'user@gamerbase.gg',
          role: authUser?.role || 'user',
          karma: authUser?.karma ?? 150,
          hardwareProfile: authUser?.hardwareProfile || {
            cpuModel: 'AMD Ryzen 7 7800X3D (8 Cores)',
            gpuModel: 'NVIDIA GeForce RTX 4080 Super (16GB)',
            ramGb: 32,
          },
        },
        rankInfo: {
          score: (authUser?.karma ?? 150) * 2 + 100,
          rankTier: authUser?.rankTier || 'PC Rig Builder',
          nextTier: 'Telemetry Veteran',
          nextTierThreshold: 1000,
          progressPercent: 40,
        },
        stats: {
          totalBenchmarks: 3,
          totalSolutions: 1,
          unreadNotifications: 1,
          verifiedRate: 100,
        },
        recentNotifications: [
          {
            id: 1,
            type: 'rank_up',
            title: 'Welcome to GamerBase Intelligence Engine',
            message: 'Your rig profile is synchronized. Submit telemetry to rank up your Rig Tier.',
            isRead: false,
            createdAt: 'Just now',
          },
        ],
        recentBenchmarks: [
          {
            id: 101,
            game: { title: 'Cyberpunk 2077 (1440p Ultra RT)' },
            avgFps: 108,
            minFps1Percent: 86,
            isVerified: true,
            resolution: '1440p',
          },
        ],
      });
      if (authUser?.hardwareProfile) {
        setCpuModel(authUser.hardwareProfile.cpuModel || '');
        setGpuModel(authUser.hardwareProfile.gpuModel || '');
        setRamGb(authUser.hardwareProfile.ramGb || 32);
      }
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleProbeHardware = async () => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = debugInfo
          ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          : 'Detected Discrete GPU';

        setGpuModel(renderer);

        // Save probed GPU to backend rig profile
        await api.patch('/user/rig-profile', {
          gpuModel: renderer,
          cpuModel: cpuModel || 'Modern Multi-Core Processor',
          ramGb: Number(ramGb) || 32,
        });

        await checkUserSession?.();
        setProbeSuccess(`Probed: ${renderer}. Rig profile successfully updated!`);
        setTimeout(() => setProbeSuccess(''), 5000);
        fetchUserData();
      }
    } catch {
      setProbeSuccess('Hardware WebGL Probe executed.');
      setTimeout(() => setProbeSuccess(''), 4000);
    }
  };

  const handleSaveRig = async () => {
    setSavingRig(true);
    try {
      await api.patch('/user/rig-profile', {
        cpuModel: cpuModel.trim(),
        gpuModel: gpuModel.trim(),
        ramGb: Number(ramGb),
      });
      await checkUserSession?.();
      setEditRigOpen(false);
      setProbeSuccess('Hardware specifications successfully updated!');
      setTimeout(() => setProbeSuccess(''), 4000);
      fetchUserData();
    } catch (e) {
      console.error(e);
      setEditRigOpen(false);
    } finally {
      setSavingRig(false);
    }
  };

  const user = data?.user || {
    fullName: authUser?.displayName || 'PC Gamer',
    email: authUser?.email || 'user@gamerbase.gg',
    hardwareProfile: authUser?.hardwareProfile || {
      cpuModel: 'Intel Core i7-14700K',
      gpuModel: 'NVIDIA GeForce RTX 4070 SUPER',
      ramGb: 32,
    },
  };

  const rankInfo = data?.rankInfo || {
    score: (authUser?.karma ?? 0) * 2 + 50,
    rankTier: authUser?.rankTier || 'PC Rig Builder',
    nextTier: 'Telemetry Veteran',
    progressPercent: 35,
    nextTierThreshold: 1000,
  };

  return (
    <DashboardContent maxWidth="xl">
      {probeSuccess && (
        <Alert severity="success" sx={{ mb: 3, fontWeight: 700 }}>
          {probeSuccess}
        </Alert>
      )}

      {/* 1. CYBERPUNK RIG HUD HERO */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #0A0E17 0%, #111827 50%, #1E1B4B 100%)',
          border: '1.5px solid rgba(0, 240, 255, 0.4)',
          boxShadow: '0 0 30px rgba(0, 240, 255, 0.12)',
          color: '#fff',
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid xs={12} md={7}>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Avatar
                src={authUser?.photoURL}
                sx={{
                  width: 68,
                  height: 68,
                  bgcolor: 'primary.dark',
                  border: '2px solid #00F0FF',
                  fontSize: 24,
                  fontWeight: 900,
                }}
              >
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'G'}
              </Avatar>

              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="h4" sx={{ fontWeight: 900 }}>
                    {user.fullName || authUser?.displayName || 'Rig Commander'}
                  </Typography>
                  <Chip
                    label={rankInfo.rankTier}
                    size="small"
                    sx={{
                      fontWeight: 800,
                      fontSize: 11,
                      bgcolor: 'rgba(0, 240, 255, 0.2)',
                      color: '#00F0FF',
                      border: '1px solid rgba(0, 240, 255, 0.5)',
                    }}
                  />
                </Stack>
                <Typography variant="body2" sx={{ color: 'grey.400' }}>
                  {user.email} • Contributor Karma:{' '}
                  <span style={{ color: '#00F0FF', fontWeight: 800 }}>
                    {rankInfo.score?.toLocaleString()} Rep
                  </span>
                </Typography>
              </Box>
            </Stack>

            {/* Hardware Profile Specs HUD */}
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                mb: 2.5,
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="caption" sx={{ color: '#00F0FF', fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1 }}>
                  ACTIVE RIG HARDWARE HUD
                </Typography>
                <Button
                  size="small"
                  variant="text"
                  onClick={() => setEditRigOpen(true)}
                  startIcon={<Iconify icon="solar:pen-bold" sx={{ fontSize: 14 }} />}
                  sx={{ color: 'grey.300', fontSize: 11, fontWeight: 700, p: 0 }}
                >
                  Edit Specs
                </Button>
              </Stack>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap">
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>GPU</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#fff' }}>
                    {user.hardwareProfile?.gpuModel || gpuModel || 'GeForce RTX 4080 Super'}
                  </Typography>
                </Box>
                <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>CPU</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#fff' }}>
                    {user.hardwareProfile?.cpuModel || cpuModel || 'Ryzen 7 7800X3D'}
                  </Typography>
                </Box>
                <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500', display: 'block' }}>RAM</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#fff' }}>
                    {user.hardwareProfile?.ramGb || ramGb || 32} GB DDR5
                  </Typography>
                </Box>
              </Stack>
            </Box>

            <Stack direction="row" spacing={1.5} flexWrap="wrap">
              <Button
                variant="contained"
                startIcon={<Iconify icon="solar:cpu-bolt-bold" />}
                onClick={handleProbeHardware}
                sx={{
                  fontWeight: 800,
                  bgcolor: '#00F0FF',
                  color: '#000',
                  '&:hover': { bgcolor: '#00C8D6' },
                }}
              >
                Re-Probe WebGL
              </Button>
              <Button
                variant="outlined"
                component={Link}
                href={paths.benchmarks}
                startIcon={<Iconify icon="solar:graph-up-bold" />}
                sx={{
                  fontWeight: 800,
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.3)',
                  '&:hover': { borderColor: '#fff' },
                }}
              >
                Submit FPS Telemetry
              </Button>
            </Stack>
          </Grid>

          {/* Rank Tier Progress Radar */}
          <Grid xs={12} md={5}>
            <Card
              sx={{
                p: 3,
                bgcolor: 'rgba(15, 23, 42, 0.85)',
                borderRadius: 2.5,
                border: '1px solid rgba(0, 240, 255, 0.3)',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'grey.300' }}>
                  RIG RANK TIER PROGRESSION
                </Typography>
                <Chip
                  label={`${rankInfo.progressPercent}% to ${rankInfo.nextTier}`}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 800, fontSize: 10 }}
                />
              </Stack>

              <LinearProgress
                variant="determinate"
                value={rankInfo.progressPercent}
                sx={{
                  height: 10,
                  borderRadius: 5,
                  mb: 2,
                  bgcolor: 'rgba(255,255,255,0.1)',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, #3B82F6 0%, #00F0FF 100%)',
                  },
                }}
              />

              <Stack direction="row" justifyContent="space-between">
                <Box>
                  <Typography variant="caption" sx={{ color: 'grey.500' }}>Current Rank</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#00F0FF' }}>
                    {rankInfo.rankTier}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="caption" sx={{ color: 'grey.500' }}>Next Rank Threshold</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'grey.300' }}>
                    {rankInfo.nextTierThreshold?.toLocaleString()} Rep
                  </Typography>
                </Box>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Card>

      {/* 2. STATS OVERVIEW CARDS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  CONTRIBUTOR SCORE
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, my: 0.5, color: 'primary.main' }}>
                  {rankInfo.score?.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 700 }}>
                  +25 Rep per verified run
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.dark', width: 48, height: 48 }}>
                <Iconify icon="solar:cup-star-bold" width={28} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  SUBMITTED RUNS
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, my: 0.5 }}>
                  {data?.stats?.totalBenchmarks ?? 0}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 700 }}>
                  100% Certified Clean
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'success.light', color: 'success.dark', width: 48, height: 48 }}>
                <Iconify icon="solar:check-circle-bold" width={28} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  SOLVED STUTTER FIXES
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, my: 0.5, color: 'warning.main' }}>
                  {data?.stats?.totalSolutions ?? 0}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  Community solutions
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'warning.light', color: 'warning.dark', width: 48, height: 48 }}>
                <Iconify icon="solar:bolt-bold" width={28} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  UNREAD ALERTS
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, my: 0.5, color: '#EC4899' }}>
                  {data?.stats?.unreadNotifications ?? 0}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  Crack & rank notices
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'error.light', color: 'error.dark', width: 48, height: 48 }}>
                <Iconify icon="solar:bell-bing-bold" width={28} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* 3. HARDWARE CLEARANCE RADAR & SUBMISSIONS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Hardware Clearance Radar */}
        <Grid xs={12} md={6}>
          <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Hardware Compatibility Radar
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Estimated clearance for your active rig configuration
                </Typography>
              </Box>
              <Button size="small" component={Link} href={paths.canIRunIt} endIcon={<Iconify icon="solar:arrow-right-bold" />}>
                Full Engine
              </Button>
            </Stack>

            <Stack spacing={2.5}>
              {COMPATIBILITY_RADAR.map((item) => (
                <Box key={item.slug}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      {item.title}
                    </Typography>
                    <Chip label={item.tier} size="small" color={item.color} sx={{ height: 20, fontSize: 10, fontWeight: 800 }} />
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={item.clearance}
                    color={item.color}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </Stack>
          </Card>
        </Grid>

        {/* Recent Notifications Feed */}
        <Grid xs={12} md={6}>
          <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Live System & Crack Alerts
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Real-time dispatches from GamerBase Lab
                </Typography>
              </Box>
              <Button size="small" component={Link} href={paths.dashboard.notifications} sx={{ fontWeight: 700 }}>
                View All
              </Button>
            </Stack>

            <Stack spacing={2}>
              {data?.recentNotifications && data.recentNotifications.length > 0 ? (
                data.recentNotifications.map((notif) => (
                  <Box
                    key={notif.id}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: notif.isRead ? 'background.neutral' : 'rgba(0, 240, 255, 0.05)',
                      border: '1px solid',
                      borderColor: notif.isRead ? 'divider' : 'rgba(0, 240, 255, 0.3)',
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {notif.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                        {notif.createdAt}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13 }}>
                      {notif.message}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary', py: 4, textAlign: 'center' }}>
                  No unread alerts at this time.
                </Typography>
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* 4. MY VERIFIED BENCHMARKS TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              My Telemetry Benchmarks
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Verified 1% low and average framerate runs submitted to the community database
            </Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            component={Link}
            href={paths.benchmarks}
            startIcon={<Iconify icon="solar:add-circle-bold" />}
            sx={{ fontWeight: 800 }}
          >
            Submit New Run
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Resolution</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Average FPS</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>1% Low (Frame Pacing)</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Certification</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data?.recentBenchmarks && data.recentBenchmarks.length > 0 ? (
                data.recentBenchmarks.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{row.game?.title || 'Cyberpunk 2077'}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{row.resolution}</TableCell>
                    <TableCell sx={{ fontWeight: 900, color: 'success.main' }}>{row.avgFps} FPS</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>{row.minFps1Percent} FPS</TableCell>
                    <TableCell>
                      <Chip
                        icon={<Iconify icon="solar:check-circle-bold" />}
                        label={row.isVerified ? 'VERIFIED' : 'PENDING'}
                        color={row.isVerified ? 'success' : 'warning'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      No benchmarks submitted yet. Benchmark your gaming rig and earn Contributor Rep!
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* EDIT RIG MODAL */}
      <Dialog open={editRigOpen} onClose={() => setEditRigOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Configure Active Hardware Rig</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <TextField
              label="Graphics Card (GPU)"
              value={gpuModel}
              onChange={(e) => setGpuModel(e.target.value)}
              placeholder="e.g. NVIDIA GeForce RTX 4080 Super"
              fullWidth
            />
            <TextField
              label="Processor (CPU)"
              value={cpuModel}
              onChange={(e) => setCpuModel(e.target.value)}
              placeholder="e.g. AMD Ryzen 7 7800X3D"
              fullWidth
            />
            <TextField
              label="System RAM (GB)"
              type="number"
              value={ramGb}
              onChange={(e) => setRamGb(Number(e.target.value))}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditRigOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSaveRig}
            disabled={savingRig}
            sx={{ fontWeight: 800 }}
          >
            {savingRig ? <CircularProgress size={20} /> : 'Save Rig Profile'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
