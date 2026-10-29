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
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Tooltip from '@mui/material/Tooltip';
import Paper from '@mui/material/Paper';

import { io } from 'socket.io-client';
import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { paths } from 'src/routes/paths';
import { api } from 'src/utils/api';
import { useAuthContext } from 'src/auth/hooks';
import { playNotificationSound } from 'src/utils/notification-sound';
import { GameAvatarPickerDialog } from 'src/components/avatar/game-avatar-picker-dialog';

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
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [updatingAvatar, setUpdatingAvatar] = useState(false);

  // Edit Rig Form State
  const [cpuModel, setCpuModel] = useState('');
  const [gpuModel, setGpuModel] = useState('');
  const [ramGb, setRamGb] = useState(32);

  // Community Crack Status Tracker & Peer Validation State
  const [crackSubmissions, setCrackSubmissions] = useState([]);
  const [crackTab, setCrackTab] = useState('pending'); // 'pending', 'verified', 'my'
  const [crackModalOpen, setCrackModalOpen] = useState(false);
  const [submittingCrack, setSubmittingCrack] = useState(false);
  const [crackNotice, setCrackNotice] = useState('');
  const [votingSubmissionId, setVotingSubmissionId] = useState(null);

  const [crackForm, setCrackForm] = useState({
    gameTitle: '',
    proposedStatus: 'cracked',
    drmProtection: 'Denuvo v18',
    sceneGroup: '',
    crackDate: '',
    proofUrl: '',
    notes: '',
  });
  const [crackFormError, setCrackFormError] = useState('');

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

  const fetchCrackSubmissions = useCallback(async () => {
    try {
      const res = await api.get('/user/crack-submissions');
      if (res.data?.data) {
        setCrackSubmissions(res.data.data);
      } else if (Array.isArray(res.data)) {
        setCrackSubmissions(res.data);
      }
    } catch {
      // Fallback sample data
      setCrackSubmissions([
        {
          id: 1,
          gameTitle: 'Warhammer 40,000: Space Marine 2',
          slug: 'warhammer-40k-space-marine-2',
          proposedStatus: 'cracked',
          drmProtection: 'EOS + Steam DRM',
          sceneGroup: 'RUNE',
          crackDate: '2024-09-09',
          proofUrl: 'https://steamdb.info/app/2183900/',
          notes: 'DRM-Free emulated release. EAC offline bypass included.',
          upvotesCount: 2,
          downvotesCount: 0,
          score: 2,
          verificationStatus: 'pending',
          user: { fullName: 'Pixel Hunter', karma: 1250, rankTier: 'Silicon Master' },
        },
        {
          id: 2,
          gameTitle: "Ghost of Tsushima: Director's Cut",
          slug: 'ghost-of-tsushima-directors-cut',
          proposedStatus: 'cracked',
          drmProtection: 'PlayStation PC SDK',
          sceneGroup: 'FLT',
          crackDate: '2024-05-16',
          proofUrl: 'https://steamdb.info/app/2215430/',
          notes: 'PSN requirement bypassed for single-player campaign.',
          upvotesCount: 4,
          downvotesCount: 0,
          score: 4,
          verificationStatus: 'verified',
          karmaAwarded: true,
          user: { fullName: 'Apex Moderator', karma: 8500, rankTier: 'Rig Overlord' },
        },
      ]);
    }
  }, []);

  useEffect(() => {
    fetchUserData();
    fetchCrackSubmissions();
  }, [fetchUserData, fetchCrackSubmissions]);

  // Live WebSockets listener for real-time crack submissions, peer votes, and awards
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333';
    const socket = io(socketUrl, { transports: ['websocket'] });

    if (authUser?.id) {
      socket.emit('authenticate_user', authUser.id);
    }

    socket.on('new_crack_submission', (newSub) => {
      setCrackSubmissions((prev) => {
        if (prev.some((s) => s.id === newSub.id)) return prev;
        return [newSub, ...prev];
      });
      playNotificationSound('crack');
      setCrackNotice(`🚨 New Community Crack Report: "${newSub.gameTitle}" (${newSub.proposedStatus?.toUpperCase()})`);
      setTimeout(() => setCrackNotice(''), 5000);
    });

    socket.on('crack_submission_vote_updated', (data) => {
      setCrackSubmissions((prev) =>
        prev.map((s) =>
          s.id === data.submissionId
            ? {
                ...s,
                upvotesCount: data.upvotesCount,
                downvotesCount: data.downvotesCount,
                score: data.score,
                verificationStatus: data.verificationStatus,
                karmaAwarded: data.karmaAwarded ?? s.karmaAwarded,
              }
            : s
        )
      );

      if (data.verificationStatus === 'verified') {
        playNotificationSound('reward');
        setCrackNotice(`🏆 Community Consensus: Crack report #${data.submissionId} verified! +50 Rep awarded.`);
        setTimeout(() => setCrackNotice(''), 5000);
      }
    });

    socket.on('notification', (notif) => {
      if (notif.type === 'crack_alert') {
        playNotificationSound('crack');
      } else if (notif.type === 'rank_up') {
        playNotificationSound('reward');
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [authUser?.id]);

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

  const handleUpdateAvatar = async (avatarUrl) => {
    setUpdatingAvatar(true);
    try {
      await api.patch('/user/avatar', { avatarUrl });
      await checkUserSession?.();
      setProbeSuccess('Gaming avatar equipped successfully from Avatar Vault!');
      setTimeout(() => setProbeSuccess(''), 4000);
      playNotificationSound('reward');
      fetchUserData();
    } catch (err) {
      setCrackNotice(err.response?.data?.error || err.response?.data?.message || 'Failed to update avatar');
    } finally {
      setUpdatingAvatar(false);
      setAvatarModalOpen(false);
    }
  };

  // Submit crack status report
  const handleSubmitCrack = async () => {
    if (!crackForm.gameTitle.trim()) {
      setCrackFormError('Game Title is required');
      return;
    }
    if (!crackForm.proofUrl.trim()) {
      setCrackFormError('Proof / Source URL is required to prevent false reports (e.g. Steam announcement, NFO link, Reddit thread)');
      return;
    }

    setSubmittingCrack(true);
    setCrackFormError('');

    try {
      const res = await api.post('/user/crack-submissions', {
        gameTitle: crackForm.gameTitle.trim(),
        proposedStatus: crackForm.proposedStatus,
        drmProtection: crackForm.drmProtection.trim(),
        sceneGroup: crackForm.sceneGroup.trim() || undefined,
        crackDate: crackForm.crackDate || undefined,
        proofUrl: crackForm.proofUrl.trim(),
        notes: crackForm.notes.trim() || undefined,
      });

      playNotificationSound('crack');
      if (res.data?.submission) {
        setCrackSubmissions((prev) => [res.data.submission, ...prev]);
      }
      setCrackModalOpen(false);
      setCrackNotice('Crack status update submitted for community peer review! You will earn +50 Karma when verified (+3 consensus).');
      setTimeout(() => setCrackNotice(''), 5000);
      setCrackForm({
        gameTitle: '',
        proposedStatus: 'cracked',
        drmProtection: 'Denuvo v18',
        sceneGroup: '',
        crackDate: '',
        proofUrl: '',
        notes: '',
      });
      fetchCrackSubmissions();
    } catch (err) {
      setCrackFormError(err.response?.data?.error || err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmittingCrack(false);
    }
  };

  // Peer vote: Validate or Flag Fake
  const handleVoteSubmission = async (submissionId, voteType) => {
    setVotingSubmissionId(submissionId);
    playNotificationSound(voteType === 'verify' ? 'vote' : 'flag');

    try {
      const res = await api.post(`/user/crack-submissions/${submissionId}/vote`, {
        voteType,
      });

      if (res.data?.submission) {
        setCrackSubmissions((prev) =>
          prev.map((s) => (s.id === submissionId ? { ...s, ...res.data.submission } : s))
        );
      }

      if (res.data?.consensusAwardGranted) {
        playNotificationSound('reward');
        setCrackNotice('🎉 Community Consensus Verified! Submitter earned +50 Rep and verifiers earned +5 Rep.');
      } else {
        setCrackNotice(voteType === 'verify' ? 'Validation vote recorded! (+1 Genuine Confirmation)' : 'Flag recorded! (+1 False Report Flag)');
      }
      setTimeout(() => setCrackNotice(''), 4000);
      fetchUserData();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Vote failed';
      setCrackNotice(msg);
      setTimeout(() => setCrackNotice(''), 4000);
    } finally {
      setVotingSubmissionId(null);
    }
  };

  // Admin / Moderator fast action
  const handleModerateSubmission = async (submissionId, action) => {
    try {
      const res = await api.patch(`/admin/crack-submissions/${submissionId}/moderate`, { action });
      if (res.data?.submission) {
        setCrackSubmissions((prev) =>
          prev.map((s) => (s.id === submissionId ? { ...s, ...res.data.submission } : s))
        );
      }
      playNotificationSound(action === 'verify' ? 'reward' : 'flag');
      setCrackNotice(`Submission #${submissionId} ${action === 'verify' ? 'VERIFIED' : 'REJECTED'}`);
      setTimeout(() => setCrackNotice(''), 4000);
      fetchUserData();
    } catch (e) {
      console.error(e);
    }
  };

  const user = data?.user || {
    fullName: authUser?.displayName || 'PC Gamer',
    email: authUser?.email || 'user@gamerbase.gg',
    role: authUser?.role || 'user',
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

  // Filtered crack submissions
  const filteredSubmissions = crackSubmissions.filter((sub) => {
    if (crackTab === 'pending') return sub.verificationStatus === 'pending';
    if (crackTab === 'verified') return sub.verificationStatus === 'verified';
    if (crackTab === 'my') return sub.userId === authUser?.id;
    return true;
  });

  const isModerator = authUser?.role === 'admin' || authUser?.role === 'moderator';

  return (
    <DashboardContent maxWidth="xl">
      {probeSuccess && (
        <Alert severity="success" sx={{ mb: 3, fontWeight: 700 }}>
          {probeSuccess}
        </Alert>
      )}

      {crackNotice && (
        <Alert severity="info" sx={{ mb: 3, fontWeight: 700 }}>
          {crackNotice}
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
                  +50 Rep per verified crack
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
                  CRACK VERIFICATIONS
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, my: 0.5, color: '#10B981' }}>
                  {crackSubmissions.filter((s) => s.verificationStatus === 'verified').length}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 700 }}>
                  Consensus certified
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'success.light', color: 'success.dark', width: 48, height: 48 }}>
                <Iconify icon="solar:shield-check-bold" width={28} />
              </Avatar>
            </Stack>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  PENDING PEER AUDITS
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 900, my: 0.5, color: 'warning.main' }}>
                  {crackSubmissions.filter((s) => s.verificationStatus === 'pending').length}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  +5 Rep per validation vote
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'warning.light', color: 'warning.dark', width: 48, height: 48 }}>
                <Iconify icon="solar:users-group-two-rounded-bold" width={28} />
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

      {/* 3. COMMUNITY CRACK TRACKER & STATUS UPDATE DESK (CORE FEATURE) */}
      <Card
        sx={{
          mb: 4,
          borderRadius: 3,
          border: '1.5px solid',
          borderColor: 'primary.main',
          bgcolor: 'background.paper',
          boxShadow: '0 0 20px rgba(0, 240, 255, 0.08)',
        }}
      >
        <Box
          sx={{
            p: 3,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { md: 'center' },
            gap: 2,
          }}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Iconify icon="solar:shield-keyhole-bold-duotone" sx={{ width: 26, height: 26, color: '#00F0FF' }} />
              <Typography variant="h5" sx={{ fontWeight: 900 }}>
                Community Crack Tracker & Peer Validation Desk
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 820 }}>
              Crowdsourced anti-tamper DRM status tracker. Submit verified crack releases, confirm genuine reports (+5 Rep), and earn <strong style={{ color: '#00F0FF' }}>+50 Karma</strong> when your submission achieves community consensus (+3 net verify votes). False reports or malware links are flagged and incur a <strong style={{ color: '#EF4444' }}>-20 Karma penalty</strong>.
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            startIcon={<Iconify icon="solar:add-circle-bold" />}
            onClick={() => {
              setCrackFormError('');
              setCrackModalOpen(true);
            }}
            sx={{ fontWeight: 800, whiteSpace: 'nowrap', px: 3, py: 1 }}
          >
            Update Crack Status
          </Button>
        </Box>

        {/* Filter Tabs & Anti-False-Post Indicator */}
        <Box sx={{ px: 3, pt: 2, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
          <Tabs
            value={crackTab}
            onChange={(_, val) => setCrackTab(val)}
            sx={{ minHeight: 40 }}
          >
            <Tab
              label={`Pending Peer Review (${crackSubmissions.filter((s) => s.verificationStatus === 'pending').length})`}
              value="pending"
              sx={{ fontWeight: 800, fontSize: 13 }}
            />
            <Tab
              label={`Verified Live Cracks (${crackSubmissions.filter((s) => s.verificationStatus === 'verified').length})`}
              value="verified"
              sx={{ fontWeight: 800, fontSize: 13 }}
            />
            <Tab
              label={`My Submissions (${crackSubmissions.filter((s) => s.userId === authUser?.id).length})`}
              value="my"
              sx={{ fontWeight: 800, fontSize: 13 }}
            />
          </Tabs>

          <Chip
            icon={<Iconify icon="solar:shield-check-bold" sx={{ color: '#10B981' }} />}
            label="Anti-Troll Consensus Filter Active (+3 Threshold)"
            size="small"
            sx={{
              fontWeight: 800,
              fontSize: 11,
              bgcolor: 'rgba(16, 185, 129, 0.1)',
              color: '#10B981',
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          />
        </Box>

        {/* Submissions Feed List */}
        <Box sx={{ p: 3 }}>
          {filteredSubmissions.length === 0 ? (
            <Paper
              variant="outlined"
              sx={{ p: 5, textAlign: 'center', borderRadius: 2, borderColor: 'divider' }}
            >
              <Iconify icon="solar:shield-warning-bold-duotone" sx={{ width: 44, height: 44, color: 'text.disabled', mb: 1 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                No {crackTab} crack reports
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
                {crackTab === 'pending'
                  ? 'All pending crack submissions have been peer-reviewed!'
                  : 'Submit a new game crack status update to earn Contributor Rep!'}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setCrackModalOpen(true)}
                sx={{ fontWeight: 800 }}
              >
                Submit Crack Report
              </Button>
            </Paper>
          ) : (
            <Stack spacing={2.5}>
              {filteredSubmissions.map((sub) => {
                const isAuthor = sub.userId === authUser?.id;
                const statusColor =
                  sub.proposedStatus === 'cracked'
                    ? 'success'
                    : sub.proposedStatus === 'drm_free'
                    ? 'info'
                    : 'error';

                return (
                  <Card
                    key={sub.id}
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      borderColor:
                        sub.verificationStatus === 'verified'
                          ? 'success.main'
                          : sub.verificationStatus === 'rejected'
                          ? 'error.main'
                          : 'divider',
                      boxShadow:
                        sub.verificationStatus === 'verified'
                          ? '0 0 16px rgba(16, 185, 129, 0.1)'
                          : undefined,
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', md: 'row' }}
                      justifyContent="space-between"
                      alignItems={{ md: 'center' }}
                      spacing={2}
                    >
                      {/* Game & Release Info */}
                      <Box sx={{ flexGrow: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 1 }}>
                          <Chip
                            label={sub.proposedStatus.replace('_', ' ').toUpperCase()}
                            size="small"
                            color={statusColor}
                            sx={{ fontWeight: 900, fontSize: 10, letterSpacing: 0.5 }}
                          />
                          <Chip
                            icon={<Iconify icon="solar:lock-bold" sx={{ fontSize: 13 }} />}
                            label={sub.drmProtection || 'Denuvo'}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 700, fontSize: 10 }}
                          />
                          {sub.sceneGroup && (
                            <Chip
                              label={`Group: ${sub.sceneGroup}`}
                              size="small"
                              sx={{ fontWeight: 800, fontSize: 10, bgcolor: 'background.neutral' }}
                            />
                          )}
                          {sub.verificationStatus === 'verified' && (
                            <Chip
                              icon={<Iconify icon="solar:check-circle-bold" />}
                              label="VERIFIED (+50 REP AWARDED)"
                              color="success"
                              size="small"
                              sx={{ fontWeight: 900, fontSize: 10 }}
                            />
                          )}
                          {sub.verificationStatus === 'rejected' && (
                            <Chip
                              icon={<Iconify icon="solar:close-circle-bold" />}
                              label="FLAGGED AS FALSE REPORT"
                              color="error"
                              size="small"
                              sx={{ fontWeight: 900, fontSize: 10 }}
                            />
                          )}
                          {sub.verificationStatus === 'pending' && (
                            <Chip
                              label={`${Math.max(0, 3 - (sub.score || 0))} more votes needed`}
                              color="warning"
                              size="small"
                              sx={{ fontWeight: 800, fontSize: 10 }}
                            />
                          )}
                        </Stack>

                        <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
                          {sub.gameTitle}
                        </Typography>

                        {sub.notes && (
                          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1, lineHeight: 1.5 }}>
                            {sub.notes}
                          </Typography>
                        )}

                        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Reported by u/{sub.user?.fullName || 'Community Gamer'} ({sub.user?.karma || 100} Rep)
                          </Typography>

                          {sub.proofUrl && (
                            <Button
                              size="small"
                              component="a"
                              href={sub.proofUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              startIcon={<Iconify icon="solar:link-bold" sx={{ fontSize: 14 }} />}
                              sx={{ fontSize: 11, fontWeight: 700, p: 0 }}
                            >
                              Inspect Proof Source
                            </Button>
                          )}
                        </Stack>
                      </Box>

                      {/* Consensus Score Meter & Interactive Voting */}
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: 'background.neutral',
                          border: '1px solid',
                          borderColor: 'divider',
                          minWidth: { xs: '100%', md: 240 },
                          textAlign: 'center',
                        }}
                      >
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, display: 'block' }}>
                          COMMUNITY CONSENSUS SCORE
                        </Typography>
                        <Typography
                          variant="h5"
                          sx={{
                            fontWeight: 900,
                            my: 0.5,
                            color: sub.score > 0 ? 'success.main' : sub.score < 0 ? 'error.main' : 'text.primary',
                          }}
                        >
                          {sub.score > 0 ? `+${sub.score}` : sub.score}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                          {sub.upvotesCount} Confirmed • {sub.downvotesCount} Flagged
                        </Typography>

                        {sub.verificationStatus === 'pending' ? (
                          <Stack direction="row" spacing={1} justifyContent="center">
                            <Tooltip title={isAuthor ? 'Cannot vote on your own submission' : 'Confirm Genuine (+1 vote • earn +5 Rep)'}>
                              <span>
                                <Button
                                  size="small"
                                  variant={sub.userVoted === 'verify' ? 'contained' : 'outlined'}
                                  color="success"
                                  disabled={isAuthor || votingSubmissionId === sub.id}
                                  onClick={() => handleVoteSubmission(sub.id, 'verify')}
                                  startIcon={<Iconify icon="solar:like-bold" />}
                                  sx={{ fontWeight: 800, fontSize: 11, textTransform: 'none' }}
                                >
                                  Confirm Genuine
                                </Button>
                              </span>
                            </Tooltip>

                            <Tooltip title={isAuthor ? 'Cannot vote on your own submission' : 'Flag Fake / Troll Report (-1 vote)'}>
                              <span>
                                <Button
                                  size="small"
                                  variant={sub.userVoted === 'flag_fake' ? 'contained' : 'outlined'}
                                  color="error"
                                  disabled={isAuthor || votingSubmissionId === sub.id}
                                  onClick={() => handleVoteSubmission(sub.id, 'flag_fake')}
                                  startIcon={<Iconify icon="solar:shield-warning-bold" />}
                                  sx={{ fontWeight: 800, fontSize: 11, textTransform: 'none' }}
                                >
                                  Flag Fake
                                </Button>
                              </span>
                            </Tooltip>
                          </Stack>
                        ) : (
                          <Chip
                            label={sub.verificationStatus === 'verified' ? 'CONSENSUS VERIFIED' : 'REJECTED AS FALSE'}
                            color={sub.verificationStatus === 'verified' ? 'success' : 'error'}
                            size="small"
                            sx={{ fontWeight: 900, fontSize: 10 }}
                          />
                        )}

                        {/* Moderator Direct Action */}
                        {isModerator && sub.verificationStatus === 'pending' && (
                          <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 1.5, pt: 1, borderTop: '1px dashed', borderColor: 'divider' }}>
                            <Button
                              size="small"
                              color="primary"
                              variant="text"
                              onClick={() => handleModerateSubmission(sub.id, 'verify')}
                              sx={{ fontSize: 10, fontWeight: 800 }}
                            >
                              Mod Approve
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              variant="text"
                              onClick={() => handleModerateSubmission(sub.id, 'reject')}
                              sx={{ fontSize: 10, fontWeight: 800 }}
                            >
                              Mod Reject
                            </Button>
                          </Stack>
                        )}
                      </Box>
                    </Stack>
                  </Card>
                );
              })}
            </Stack>
          )}
        </Box>
      </Card>

      {/* 4. HARDWARE CLEARANCE RADAR & SUBMISSIONS */}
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

      {/* 5. MY VERIFIED BENCHMARKS TABLE */}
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

      {/* SUBMIT CRACK STATUS MODAL WITH ANTI-FALSE-POST SAFEGUARDS */}
      <Dialog open={crackModalOpen} onClose={() => setCrackModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Iconify icon="solar:shield-keyhole-bold" sx={{ color: '#00F0FF' }} />
          Submit PC Game Crack Status Update
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            <Alert
              severity="warning"
              icon={<Iconify icon="solar:shield-warning-bold" />}
              sx={{ fontWeight: 600, fontSize: 13 }}
            >
              <strong>Community Verification & Anti-False-Report Safeguards:</strong> Submissions are audited by community peers. Verified submissions (+3 net confirmation votes) reward you with <strong>+50 Contributor Karma</strong> and status prestige. Fraudulent, troll, or malware reports will be flagged by the community and result in a <strong>-20 Karma penalty</strong>.
            </Alert>

            {crackFormError && (
              <Alert severity="error" sx={{ fontWeight: 700 }}>
                {crackFormError}
              </Alert>
            )}

            <TextField
              label="Game Title"
              value={crackForm.gameTitle}
              onChange={(e) => setCrackForm({ ...crackForm, gameTitle: e.target.value })}
              placeholder="e.g. Silent Hill 2, Black Myth: Wukong, Dragon's Dogma 2"
              fullWidth
              required
            />

            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  select
                  label="Proposed Crack Status"
                  value={crackForm.proposedStatus}
                  onChange={(e) => setCrackForm({ ...crackForm, proposedStatus: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="cracked">🟢 Cracked (Working scene release)</MenuItem>
                  <MenuItem value="uncracked">🔴 Uncracked (Active Denuvo / Anti-Tamper)</MenuItem>
                  <MenuItem value="drm_free">🔵 DRM-Free (Denuvo stripped / GOG native)</MenuItem>
                </TextField>
              </Grid>

              <Grid xs={12} sm={6}>
                <TextField
                  label="DRM Protection Engine"
                  value={crackForm.drmProtection}
                  onChange={(e) => setCrackForm({ ...crackForm, drmProtection: e.target.value })}
                  placeholder="e.g. Denuvo v18, VMProtect, Steam DRM, EAC"
                  fullWidth
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Scene Group / Cracker"
                  value={crackForm.sceneGroup}
                  onChange={(e) => setCrackForm({ ...crackForm, sceneGroup: e.target.value })}
                  placeholder="e.g. RUNE, FLT, EMPRESS, SKIDROW, Official Patch"
                  fullWidth
                />
              </Grid>

              <Grid xs={12} sm={6}>
                <TextField
                  label="Crack Release Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  value={crackForm.crackDate}
                  onChange={(e) => setCrackForm({ ...crackForm, crackDate: e.target.value })}
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Proof / Source Verification Link"
              value={crackForm.proofUrl}
              onChange={(e) => setCrackForm({ ...crackForm, proofUrl: e.target.value })}
              placeholder="https://steamdb.info/... or NFO url or official publisher patch notes"
              helperText="Mandatory source link to prevent false claims and enable peer verification"
              fullWidth
              required
            />

            <TextField
              label="Technical Details & Performance Impact"
              multiline
              rows={3}
              value={crackForm.notes}
              onChange={(e) => setCrackForm({ ...crackForm, notes: e.target.value })}
              placeholder="Notes on whether Denuvo was removed in patch, offline EAC bypass details, or CPU stutters fixed..."
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCrackModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            disabled={submittingCrack}
            onClick={handleSubmitCrack}
            sx={{ fontWeight: 800 }}
          >
            {submittingCrack ? <CircularProgress size={20} /> : 'Submit for Peer Verification'}
          </Button>
        </DialogActions>
      </Dialog>
      <GameAvatarPickerDialog
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        selectedAvatarUrl={authUser?.photoURL || user?.avatarUrl}
        onSelectAvatar={handleUpdateAvatar}
        isLoading={updatingAvatar}
        title="Avatar Vault • Equip Official Gaming Identity"
      />
    </DashboardContent>
  );
}
