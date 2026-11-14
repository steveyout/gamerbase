'use client';

import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Rating from '@mui/material/Rating';
import LinearProgress from '@mui/material/LinearProgress';

import SpeedIcon from '@mui/icons-material/Speed';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import BarChartIcon from '@mui/icons-material/BarChart';
import ForumIcon from '@mui/icons-material/Forum';
import CalculateIcon from '@mui/icons-material/Calculate';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import SecurityIcon from '@mui/icons-material/Security';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import BoltIcon from '@mui/icons-material/Bolt';
import TvIcon from '@mui/icons-material/Tv';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import MemoryIcon from '@mui/icons-material/Memory';

import { paths } from 'src/routes/paths';
import { getUserProfileUrl, getGravatarUrl, toUsernameSlug } from 'src/utils/user-url';
import { stylesMode } from 'src/theme/styles';
import { useAuthContext } from 'src/auth/hooks';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const getTierBadgeStyle = (tier) => {
  switch (tier) {
    case 'Extreme':
      return {
        bg: 'rgba(239, 68, 68, 0.22)',
        border: '1px solid rgba(239, 68, 68, 0.7)',
        text: '#FCA5A5',
        glow: '0 0 14px rgba(239, 68, 68, 0.45)',
        dot: '#EF4444',
      };
    case 'Demanding':
      return {
        bg: 'rgba(245, 158, 11, 0.22)',
        border: '1px solid rgba(245, 158, 11, 0.7)',
        text: '#FDE68A',
        glow: '0 0 14px rgba(245, 158, 11, 0.45)',
        dot: '#F59E0B',
      };
    case 'Moderate':
    case 'Well-Optimized':
      return {
        bg: 'rgba(16, 185, 129, 0.22)',
        border: '1px solid rgba(16, 185, 129, 0.7)',
        text: '#6EE7B7',
        glow: '0 0 14px rgba(16, 185, 129, 0.45)',
        dot: '#10B981',
      };
    case 'CPU Heavy':
      return {
        bg: 'rgba(168, 85, 247, 0.22)',
        border: '1px solid rgba(168, 85, 247, 0.7)',
        text: '#D8B4FE',
        glow: '0 0 14px rgba(168, 85, 247, 0.45)',
        dot: '#A855F7',
      };
    default:
      return {
        bg: 'rgba(56, 189, 248, 0.22)',
        border: '1px solid rgba(56, 189, 248, 0.7)',
        text: '#BAE6FD',
        glow: '0 0 14px rgba(56, 189, 248, 0.45)',
        dot: '#38BDF8',
      };
  }
};

function mapGameToFeaturedCard(g) {
  const reqs = Array.isArray(g.requirements) ? g.requirements : [];
  const minReq = reqs.find((r) => r.tier === 'minimum') || reqs[0] || {};
  const recReq = reqs.find((r) => r.tier === 'recommended') || minReq || {};
  const gpuTierNum = Number(recReq.gpuTier || 55);

  let tier = 'Moderate';
  if (gpuTierNum >= 75) tier = 'Extreme';
  else if (gpuTierNum >= 62) tier = 'Demanding';
  else if (Number(recReq.cpuTier || 50) > gpuTierNum + 8) tier = 'CPU Heavy';
  else if (gpuTierNum <= 45) tier = 'Well-Optimized';

  const rawStatus = (g.crack?.status || '').toLowerCase();
  const crackStatus =
    rawStatus === 'uncracked'
      ? 'Uncracked'
      : rawStatus === 'drm_free'
        ? 'DRM-Free'
        : 'Cracked';

  return {
    title: g.title,
    slug: g.slug,
    coverUrl: getSafeGameCover(g.coverUrl, g.slug || g.title),
    developer: g.developer || 'PC Studio',
    genre: g.genre || 'PC Action / RPG',
    metacritic: Number(g.metacriticScore || 85),
    userRating: Number(g.userRating || 4.6),
    minGpu: minReq.gpuLabel || 'GTX 1060 6GB',
    recGpu: recReq.gpuLabel || 'RTX 3060 / RX 6600',
    tier,
    drm: g.crack?.drmProtection || 'Steam DRM',
    crackStatus,
    sceneGroup: g.crack?.sceneGroup || null,
  };
}

function mapGameToRadarItem(g) {
  const intel = g.intel || {};
  const shader = intel.shaderRadar || {};
  const vram = intel.vramIndex || {};
  const handheld = intel.handheldIndex || {};
  const ac = intel.antiCheat || {};

  return {
    title: g.title,
    slug: g.slug,
    coverUrl: getSafeGameCover(g.coverUrl, g.slug || g.title),
    engine: shader.engine || 'DirectX 12 / Vulkan Architecture',
    shaderScore: Number(shader.score || 88),
    shaderStatus: shader.status || 'Pre-cached (Smooth)',
    shaderDetails: shader.details || 'PSO shader compilation pre-cached on boot. Stable frame pacing.',
    shaderFix: shader.fixAdvice || 'Keep graphics drivers updated and set GPU shader cache size to 10GB.',
    vram1080p: Number(((vram.vram1080pMb || 5800) / 1000).toFixed(1)),
    vram1440p: Number(((vram.vram1440pMb || 7800) / 1000).toFixed(1)),
    vram4k: Number(((vram.vram4kMb || 11200) / 1000).toFixed(1)),
    vram8gbStatus: vram.safety8gb || 'Safe',
    pcieImpact: vram.pcieImpact || 'Standard PCIe 3.0 / 4.0 bandwidth clearance.',
    deckStatus: handheld.steamDeckStatus || 'Verified',
    deckPreset: handheld.deckPreset || 'Medium Preset • 40 FPS Cap • FSR Balanced',
    deckWatts: Number(handheld.deckTdpWatts || 13),
    deckBattery: `${handheld.deckBatteryHours || 2.8} hrs`,
    allyPreset: handheld.rogAllyPreset || '900p RSR • 60 FPS • 15W',
    antiCheat: ac.type || g.crack?.drmProtection || 'Standard DRM',
    ringLevel: ac.ringLevel || 'Ring 3 (User Space)',
    protonRating: ac.linuxProtonStatus || 'Gold (Proton GE)',
  };
}

function mapCrackToTrackerRow(c) {
  const rawStatus = (c.status || '').toLowerCase();
  const statusLabel =
    rawStatus === 'uncracked'
      ? 'Uncracked'
      : rawStatus === 'drm_free'
        ? 'DRM-Free'
        : 'Cracked';
  const statusColor =
    rawStatus === 'uncracked'
      ? 'error'
      : rawStatus === 'drm_free'
        ? 'info'
        : 'success';

  let daysUntilCrack = 'Day 0';
  if (rawStatus === 'uncracked') {
    daysUntilCrack = 'Uncracked (Active)';
  } else if (c.releaseDate && c.crackDate) {
    const rel = new Date(c.releaseDate).getTime();
    const crk = new Date(c.crackDate).getTime();
    const diffDays = Math.max(0, Math.round((crk - rel) / (1000 * 60 * 60 * 24)));
    daysUntilCrack = diffDays === 0 ? 'Day 0' : `${diffDays} Days`;
  }

  return {
    title: c.gameTitle || c.game?.title || 'PC Title',
    slug: c.game?.slug || c.slug || 'cyberpunk-2077-phantom-liberty',
    drm: c.drmProtection || 'Steam DRM',
    status: statusLabel,
    sceneGroup: c.sceneGroup || (rawStatus === 'uncracked' ? 'None' : 'Official'),
    crackDate: c.crackDate || 'Pending',
    daysUntilCrack,
    performanceImpact:
      c.notes ||
      (rawStatus === 'uncracked'
        ? 'Active anti-tamper VM instruction overhead'
        : rawStatus === 'drm_free'
          ? 'Zero overhead (Clean native binaries)'
          : 'DRM protection bypassed'),
    statusColor,
  };
}

export default function HomePage() {
  const { authenticated } = useAuthContext();
  const [crackFilter, setCrackFilter] = useState('all');
  const [radarTab, setRadarTab] = useState('shader');

  const [platformStats, setPlatformStats] = useState({
    totalGames: 0,
    totalBenchmarks: 0,
    totalDiscussions: 0,
    totalCracks: 0,
    totalRigBuilders: 0,
  });
  const [featuredGames, setFeaturedGames] = useState([]);
  const [radarData, setRadarData] = useState([]);
  const [crackItems, setCrackItems] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);
  const [contributors, setContributors] = useState([]);

  useEffect(() => {
    // 1. Live platform statistics
    api
      .get('/platform-stats')
      .then((res) => {
        if (res.data) setPlatformStats(res.data);
      })
      .catch(() => {});

    // 2. Live featured games & technical radar
    api
      .get('/games/featured')
      .then((res) => {
        const list = res.data?.featured || res.data?.data || (Array.isArray(res.data) ? res.data : []);
        if (Array.isArray(list) && list.length > 0) {
          setFeaturedGames(list.slice(0, 6).map(mapGameToFeaturedCard));
          setRadarData(list.slice(0, 4).map(mapGameToRadarItem));
        }
      })
      .catch(() => {});

    // 3. Live DRM crack tracker items
    api
      .get('/cracks')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        if (Array.isArray(list)) {
          setCrackItems(list.map(mapCrackToTrackerRow));
        }
      })
      .catch(() => {});

    // 4. Live latest discussions
    api
      .get('/community/discussions/latest')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setDiscussions(
            res.data.map((d) => ({
              id: d.id,
              title: d.title,
              slug: d.slug,
              boardSlug: d.board?.slug || 'pc-gaming',
              channel: d.board?.name || 'PC Gaming',
              author: d.author?.fullName || 'AnonymousGamer',
              karma: d.author?.karma || 0,
              rankTier: d.author?.rankTier || 'PC Rig Builder',
              rigProfile: d.author?.hardwareProfile
                ? `${d.author.hardwareProfile.gpuModel || 'Gaming GPU'} • ${d.author.hardwareProfile.cpuModel || 'CPU'}`
                : 'Verified PC Rig',
              helpfulReactions: d.helpfulReactionsCount || d.score || 0,
              comments: d.commentsCount || 0,
              timeAgo: fRelativeOrDate(d.createdAt),
              tag: d.isSolution ? 'Verified Solution' : 'Discussion',
              tagColor: d.isSolution ? 'success' : 'primary',
            }))
          );
        }
      })
      .catch(() => {});

    // 5. Live top contributors
    api
      .get('/community/leaderboard')
      .then((res) => {
        const list = res.data?.leaderboard || (Array.isArray(res.data) ? res.data : []);
        if (Array.isArray(list)) {
          setContributors(
            list.map((c) => ({
              id: c.id,
              rank: c.rank,
              name: c.fullName || c.username || `Gamer #${c.id}`,
              rankTier: c.rankTier || 'Rig Builder',
              score: c.contributorScore || c.karma || 0,
              benchmarksCount: c.benchmarkCount || 0,
              solutionsCount: c.postCount || 0,
              rig: c.hardwareProfile
                ? `${c.hardwareProfile.gpuModel || 'Gaming GPU'} • ${c.hardwareProfile.cpuModel || 'CPU'}`
                : 'Verified PC Rig',
              badgeColor: c.rank === 1 ? '#F59E0B' : c.rank === 2 ? '#8B5CF6' : '#3B82F6',
            }))
          );
        }
      })
      .catch(() => {});

    // 6. Live telemetry benchmarks
    api
      .get('/benchmarks')
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        if (Array.isArray(list)) {
          setBenchmarks(
            list.slice(0, 6).map((b) => ({
              id: b.id,
              game: `${b.game?.title || 'PC Title'} (${b.resolution || '1440p'} ${(b.graphicsPreset || 'Ultra').toUpperCase()})`,
              gameSlug: b.game?.slug,
              gpu: b.gpu?.model || 'Gaming GPU',
              cpu: b.cpu?.model || 'Multi-Core CPU',
              avgFps: Math.round(Number(b.avgFps || 60)),
              lowFps: Math.round(Number(b.minFps1Percent || 45)),
              stability: Math.min(100, Math.round(((Number(b.minFps1Percent) || 45) / (Number(b.avgFps) || 60)) * 100)),
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const filteredCracks = crackItems.filter((item) => {
    if (crackFilter === 'all') return true;
    if (crackFilter === 'cracked') return item.status === 'Cracked';
    if (crackFilter === 'uncracked') return item.status === 'Uncracked';
    if (crackFilter === 'drm_free') return item.status === 'DRM-Free';
    return true;
  });

  return (
    <Box sx={{ width: '100%', position: 'relative' }}>
      {/* 1. HERO & HARDWARE PROBE BAR */}
      <Box
        sx={{
          bgcolor: 'background.neutral',
          pt: { xs: 6, md: 10 },
          pb: { xs: 6, md: 8 },
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse at top, rgba(0, 240, 255, 0.14) 0%, rgba(59, 130, 246, 0.08) 40%, rgba(0,0,0,0) 75%)',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={2.5} sx={{ textAlign: 'center', mb: 4 }}>
            <Chip
              label="Next-Gen Gaming Intelligence Architecture"
              color="primary"
              variant="outlined"
              sx={{
                alignSelf: 'center',
                fontWeight: 800,
                textTransform: 'uppercase',
                fontSize: 11,
                bgcolor: 'background.paper',
                border: '1.5px solid rgba(0, 240, 255, 0.5)',
              }}
            />
            <Typography variant="h2" component="h1" sx={{ fontWeight: 900, letterSpacing: -1 }}>
              Everything Your Rig Needs.{' '}
              <span style={{ color: '#00F0FF' }}>All In One Place.</span>
            </Typography>
            <Typography variant="h6" sx={{ color: 'text.secondary', maxWidth: 820, mx: 'auto', fontWeight: 400 }}>
              Game Database + Can I Run It Compatibility Engine + Crowdsourced Telemetry Benchmarks + Gamer Intelligence Discussions + DRM Crack Tracker + Multi-Tool Calculators.
            </Typography>

            <Stack direction="row" spacing={2} justifyContent="center" sx={{ pt: 1 }} flexWrap="wrap">
              <Button
                variant="contained"
                size="large"
                startIcon={<SpeedIcon />}
                component={Link}
                href="/can-i-run-it"
                sx={{ fontWeight: 800, px: 3.5, py: 1.25, fontSize: 15, whiteSpace: 'nowrap' }}
              >
                Scan My Hardware
              </Button>
              <Button
                variant="outlined"
                size="large"
                component={Link}
                href="/games"
                sx={{
                  fontWeight: 800,
                  px: 3,
                  py: 1.25,
                  fontSize: 15,
                  whiteSpace: 'nowrap',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  '&:hover': { borderColor: 'primary.main' },
                }}
              >
                Browse Game Specs
              </Button>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                component={Link}
                href={authenticated ? paths.dashboard.root : paths.auth.signUp}
                sx={{ fontWeight: 800, px: 3, py: 1.25, fontSize: 15, whiteSpace: 'nowrap' }}
              >
                {authenticated ? 'Open My Rig HUD' : 'Sign up Free'}
              </Button>
            </Stack>
          </Stack>

          {/* Instant Hardware Probe Bar */}
          <HardwareProbeBar />

          {/* Real-Time Database Platform Telemetry Metrics */}
          <Box sx={{ mt: 4 }}>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(0, 240, 255, 0.25)',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#00F0FF' }}>
                    {platformStats.totalGames}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                    BENCHMARKED GAMES
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#10B981' }}>
                    {platformStats.totalBenchmarks}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                    VERIFIED BENCHMARKS
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(245, 158, 11, 0.25)',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#F59E0B' }}>
                    {platformStats.totalDiscussions}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                    RIG FIXES & THREADS
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(236, 72, 153, 0.25)',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#EC4899' }}>
                    {platformStats.totalCracks}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                    DRM CRACK TRACKERS
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={4} md={2.4}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(139, 92, 246, 0.25)',
                    borderRadius: 2,
                  }}
                >
                  <Typography variant="h5" sx={{ fontWeight: 900, color: '#8B5CF6' }}>
                    {platformStats.totalRigBuilders}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                    COMMUNITY BUILDERS
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* TOP AD SLOT */}
      <Container maxWidth="lg" sx={{ pt: 3, pb: 2 }}>
        <AdSlot placement="leaderboard_top" slotId="home_hero_ad" />
      </Container>

      {/* 2. POPULAR & FEATURED GAMES SECTION */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 4 }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <SportsEsportsIcon color="primary" />
              <Typography variant="h4" sx={{ fontWeight: 900 }}>
                Popular & Featured Games
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Deep game intelligence: official developer system requirements, Metacritic ratings, and instant hardware clearance.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            component={Link}
            href="/games"
            sx={{ fontWeight: 800, textTransform: 'none', width: 'fit-content', whiteSpace: 'nowrap' }}
          >
            Browse All Games
          </Button>
        </Stack>

        <Grid container spacing={3}>
          {featuredGames.map((game) => {
            const tierStyle = getTierBadgeStyle(game.tier);

            return (
              <Grid item xs={12} sm={6} md={4} key={game.slug}>
                <Card
                  variant="outlined"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    overflow: 'hidden',
                    bgcolor: 'background.paper',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid',
                    borderColor: 'divider',
                    [stylesMode.dark]: {
                      bgcolor: 'rgba(18, 26, 38, 0.85)',
                      borderColor: 'rgba(255, 255, 255, 0.09)',
                    },
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-6px)',
                      borderColor: 'rgba(0, 240, 255, 0.45)',
                      boxShadow: '0 16px 36px rgba(0, 240, 255, 0.12), 0 0 1px rgba(0, 240, 255, 0.4)',
                      '& .game-card-img': {
                        transform: 'scale(1.05)',
                      },
                    },
                  }}
                >
                  <Box sx={{ position: 'relative', height: 210, overflow: 'hidden', bgcolor: 'grey.950' }}>
                    <Box
                      component="img"
                      className="game-card-img"
                      src={getSafeGameCover(game.coverUrl, game.slug || game.title)}
                      alt={game.title}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.45s ease',
                      }}
                    />

                    {/* Gradient Vignette so badges & bottom labels pop with high contrast */}
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(to top, rgba(10, 14, 23, 0.9) 0%, rgba(10, 14, 23, 0.2) 45%, rgba(10, 14, 23, 0.5) 100%)',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Crack Status / DRM Security Badge */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.75,
                        px: 1.25,
                        py: 0.45,
                        borderRadius: '20px',
                        bgcolor:
                          game.crackStatus === 'Uncracked'
                            ? 'rgba(239, 68, 68, 0.22)'
                            : game.crackStatus === 'DRM-Free'
                            ? 'rgba(56, 189, 248, 0.22)'
                            : 'rgba(16, 185, 129, 0.22)',
                        border: '1px solid',
                        borderColor:
                          game.crackStatus === 'Uncracked'
                            ? 'rgba(239, 68, 68, 0.7)'
                            : game.crackStatus === 'DRM-Free'
                            ? 'rgba(56, 189, 248, 0.7)'
                            : 'rgba(16, 185, 129, 0.7)',
                        boxShadow:
                          game.crackStatus === 'Uncracked'
                            ? '0 0 14px rgba(239, 68, 68, 0.45)'
                            : game.crackStatus === 'DRM-Free'
                            ? '0 0 14px rgba(56, 189, 248, 0.45)'
                            : '0 0 14px rgba(16, 185, 129, 0.45)',
                        backdropFilter: 'blur(10px)',
                        zIndex: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          bgcolor:
                            game.crackStatus === 'Uncracked'
                              ? '#EF4444'
                              : game.crackStatus === 'DRM-Free'
                              ? '#38BDF8'
                              : '#10B981',
                          boxShadow: `0 0 6px ${
                            game.crackStatus === 'Uncracked'
                              ? '#EF4444'
                              : game.crackStatus === 'DRM-Free'
                              ? '#38BDF8'
                              : '#10B981'
                          }`,
                        }}
                      />
                      <Typography
                        component="span"
                        sx={{
                          fontWeight: 900,
                          fontSize: 11,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          color:
                            game.crackStatus === 'Uncracked'
                              ? '#FCA5A5 !important'
                              : game.crackStatus === 'DRM-Free'
                              ? '#BAE6FD !important'
                              : '#6EE7B7 !important',
                        }}
                      >
                        {game.crackStatus === 'Uncracked' ? 'Denuvo Active' : game.crackStatus === 'DRM-Free' ? 'DRM-Free' : 'Cracked'}
                      </Typography>
                    </Box>

                    {/* Watchlist Quick Add Tag on Top Right */}
                    <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 3 }}>
                      <GameWatchlistButton
                        gameSlug={game.slug}
                        gameTitle={game.title}
                        variant="tag"
                        showLabel
                      />
                    </Box>

                    {/* Luminous High-Contrast Tier Badge on Bottom Right */}
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 12,
                        right: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.75,
                        px: 1.25,
                        py: 0.45,
                        borderRadius: '20px',
                        bgcolor: tierStyle.bg,
                        border: tierStyle.border,
                        boxShadow: tierStyle.glow,
                        backdropFilter: 'blur(10px)',
                        zIndex: 2,
                      }}
                    >
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          bgcolor: tierStyle.dot,
                          boxShadow: `0 0 6px ${tierStyle.dot}`,
                        }}
                      />
                      <Typography
                        component="span"
                        sx={{
                          fontWeight: 900,
                          fontSize: 11,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          color: `${tierStyle.text} !important`,
                        }}
                      >
                        {game.tier}
                      </Typography>
                    </Box>

                    {/* Iconic High-Contrast Metacritic Badge */}
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: 12,
                        left: 12,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.85,
                        px: 1.2,
                        py: 0.45,
                        borderRadius: '10px',
                        bgcolor: 'rgba(10, 14, 23, 0.92)',
                        backdropFilter: 'blur(12px)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.65)',
                        zIndex: 2,
                      }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          fontSize: 10,
                          fontWeight: 900,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: '#94A3B8 !important',
                        }}
                      >
                        Metacritic
                      </Typography>
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: 26,
                          height: 20,
                          px: 0.65,
                          borderRadius: '5px',
                          fontSize: 12,
                          fontWeight: 900,
                          color: '#FFFFFF !important',
                          bgcolor:
                            game.metacritic >= 75
                              ? '#16A34A'
                              : game.metacritic >= 50
                              ? '#CA8A04'
                              : '#DC2626',
                          boxShadow:
                            game.metacritic >= 75
                              ? '0 0 10px rgba(22, 163, 74, 0.6)'
                              : game.metacritic >= 50
                              ? '0 0 10px rgba(202, 138, 4, 0.6)'
                              : '0 0 10px rgba(220, 38, 38, 0.6)',
                        }}
                      >
                        {game.metacritic}
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: 11.5 }}>
                      {game.genre} • {game.developer}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        my: 0.6,
                        lineHeight: 1.3,
                        fontSize: { xs: 16, sm: 17.5 },
                        color: 'text.primary',
                      }}
                    >
                      {game.title}
                    </Typography>

                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                      <Rating value={game.userRating} precision={0.1} size="small" readOnly sx={{ color: '#FBBF24' }} />
                      <Typography variant="caption" sx={{ fontWeight: 800, color: '#FDE68A' }}>
                        {game.userRating}/5.0
                      </Typography>
                    </Stack>

                    {/* Recommended Hardware Spec Box */}
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'background.neutral',
                        border: '1px solid',
                        borderColor: 'divider',
                        [stylesMode.dark]: {
                          bgcolor: 'rgba(15, 23, 42, 0.65)',
                          borderColor: 'rgba(0, 240, 255, 0.15)',
                        },
                        mb: 2.25,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'border-color 0.2s',
                        '&:hover': {
                          borderColor: 'rgba(0, 240, 255, 0.4)',
                        },
                      }}
                    >
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            color: 'text.secondary',
                            fontWeight: 800,
                            fontSize: 10,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                          }}
                        >
                          Recommended Spec
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            color: 'text.primary',
                            fontFamily: 'monospace',
                            fontSize: 13,
                          }}
                        >
                          {game.recGpu}
                        </Typography>
                      </Box>
                      <MemoryIcon sx={{ color: '#00F0FF', opacity: 0.85, fontSize: 22 }} />
                    </Box>

                    {/* Action Buttons: 2-Column Grid */}
                    <Box sx={{ mt: 'auto', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 1 }}>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<SpeedIcon sx={{ fontSize: 16 }} />}
                        component={Link}
                        href={`/games/${game.slug}/can-i-run-it`}
                        sx={{
                          fontWeight: 800,
                          fontSize: 12,
                          textTransform: 'none',
                          whiteSpace: 'nowrap',
                          bgcolor: '#00F0FF',
                          color: '#0A0E17',
                          boxShadow: '0 0 14px rgba(0, 240, 255, 0.3)',
                          '&:hover': {
                            bgcolor: '#38BDF8',
                            boxShadow: '0 0 22px rgba(0, 240, 255, 0.6)',
                          },
                        }}
                      >
                        Can I Run It?
                      </Button>
                      <Button
                        variant="outlined"
                        size="small"
                        component={Link}
                        href={`/games/${game.slug}`}
                        sx={{
                          fontWeight: 800,
                          fontSize: 12,
                          textTransform: 'none',
                          whiteSpace: 'nowrap',
                          borderColor: 'rgba(255, 255, 255, 0.16)',
                          color: 'text.primary',
                          '&:hover': {
                            borderColor: '#00F0FF',
                            bgcolor: 'rgba(0, 240, 255, 0.08)',
                          },
                        }}
                      >
                        Details & Intel
                      </Button>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* 2.5 PC GAMING TECHNICAL RADAR & OPTIMIZATION WATCH */}
      <Box
        sx={{
          bgcolor: 'background.neutral',
          [stylesMode.dark]: {
            bgcolor: 'rgba(8, 12, 20, 0.95)',
          },
          py: 9,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={2} sx={{ textAlign: 'center', mb: 5 }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
              <Chip
                icon={<BoltIcon sx={{ color: '#00F0FF !important', fontSize: '15px !important' }} />}
                label="Industry First • Telemetry & Optimization Radar"
                color="primary"
                variant="outlined"
                sx={{
                  fontWeight: 900,
                  fontSize: 11,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  bgcolor: 'background.paper',
                  borderColor: 'rgba(0, 240, 255, 0.4)',
                }}
              />
            </Box>
            <Typography variant="h3" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
              PC Gaming Technical Radar & Optimization Watch
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 780, mx: 'auto', fontSize: 16 }}>
              No arbitrary system specs or guesswork. We track the real pain points that break PC gaming: shader compilation hitches, 8GB VRAM PCIe bottleneck spills, Steam Deck golden battery presets, and Ring-0 kernel drivers.
            </Typography>

            {/* Interactive Radar Category Pills */}
            <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap" sx={{ pt: 1.5, gap: 1 }}>
              {[
                { id: 'shader', label: '⚡ Shader Stutter & PSO Radar', icon: <BoltIcon fontSize="small" /> },
                { id: 'vram', label: '🛡️ 8GB VRAM Spillover Hazard', icon: <MemoryIcon fontSize="small" /> },
                { id: 'handheld', label: '🎮 Steam Deck & Ally Presets', icon: <SportsEsportsIcon fontSize="small" /> },
                { id: 'anticheat', label: '🔒 Kernel Anti-Cheat & Proton', icon: <SecurityIcon fontSize="small" /> },
              ].map((tab) => (
                <Chip
                  key={tab.id}
                  icon={tab.icon}
                  label={tab.label}
                  clickable
                  color={radarTab === tab.id ? 'primary' : 'default'}
                  variant={radarTab === tab.id ? 'filled' : 'outlined'}
                  onClick={() => setRadarTab(tab.id)}
                  sx={{
                    fontWeight: 800,
                    fontSize: 13,
                    py: 2.2,
                    px: 1,
                    borderRadius: 2,
                    bgcolor: radarTab === tab.id ? 'primary.main' : 'background.paper',
                    borderColor: radarTab === tab.id ? 'primary.main' : 'divider',
                    boxShadow: radarTab === tab.id ? '0 0 16px rgba(0, 240, 255, 0.4)' : 'none',
                    transition: 'all 0.2s',
                  }}
                />
              ))}
            </Stack>
          </Stack>

          {/* Cards for Active Radar Category */}
          <Grid container spacing={3}>
            {radarData.map((item) => (
              <Grid item xs={12} sm={6} lg={3} key={item.slug}>
                <Card
                  variant="outlined"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    p: 2.5,
                    borderRadius: 3,
                    bgcolor: 'background.paper',
                    borderColor: 'divider',
                    transition: 'all 0.25s',
                    position: 'relative',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      borderColor: 'primary.main',
                      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.35), 0 0 18px rgba(0, 240, 255, 0.15)',
                    },
                  }}
                >
                  {/* Game Mini Header */}
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                    <Box
                      component="img"
                      src={getSafeGameCover(item.coverUrl, item.slug || item.title)}
                      alt={item.title}
                      sx={{ width: 48, height: 60, borderRadius: 1.5, objectFit: 'cover' }}
                    />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.3 }} noWrap title={item.title}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
                        {item.engine}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* TAB 1: SHADER STUTTER RADAR */}
                  {radarTab === 'shader' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
                          PSO Compilation
                        </Typography>
                        <Chip
                          label={item.shaderStatus}
                          size="small"
                          color={item.shaderStatus.includes('Smooth') ? 'success' : item.shaderStatus.includes('Fixed') ? 'info' : 'warning'}
                          sx={{ fontSize: 10, height: 20, fontWeight: 800 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 2, mb: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>1% Low Stability</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 900, color: item.shaderScore >= 85 ? '#10B981' : '#F59E0B' }}>
                            {item.shaderScore}/100
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={item.shaderScore}
                          color={item.shaderScore >= 85 ? 'success' : 'warning'}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, lineHeight: 1.4, flexGrow: 1 }}>
                        {item.shaderDetails}
                      </Typography>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'rgba(0, 240, 255, 0.05)', border: '1px dashed rgba(0, 240, 255, 0.3)', mb: 2 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: '#00F0FF', display: 'block' }}>
                          💡 Optimization Action:
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 11 }}>
                          {item.shaderFix}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* TAB 2: VRAM SPILLOVER HAZARD */}
                  {radarTab === 'vram' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
                          8GB VRAM Margin
                        </Typography>
                        <Chip
                          label={item.vram8gbStatus === 'Safe' ? '8GB Safe' : '8GB Warning'}
                          size="small"
                          color={item.vram8gbStatus === 'Safe' ? 'success' : 'error'}
                          sx={{ fontSize: 10, height: 20, fontWeight: 800 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 2, mb: 1.5 }}>
                        <Stack spacing={0.75}>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>1080p Ultra</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 800 }}>{item.vram1080p} GB</Typography>
                          </Stack>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>1440p Ultra</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: item.vram1440p > 8 ? '#EF4444' : 'text.primary' }}>{item.vram1440p} GB</Typography>
                          </Stack>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 700 }}>4K Extreme</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: '#EF4444' }}>{item.vram4k} GB</Typography>
                          </Stack>
                        </Stack>
                      </Box>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.neutral', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          PCIe Bus Saturation:
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 11, lineHeight: 1.4 }}>
                          {item.pcieImpact}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* TAB 3: HANDHELD PC OPTIMIZATION */}
                  {radarTab === 'handheld' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
                          Deck Status
                        </Typography>
                        <Chip
                          icon={<SportsEsportsIcon sx={{ fontSize: '13px !important' }} />}
                          label={item.deckStatus}
                          size="small"
                          color={item.deckStatus === 'Verified' ? 'success' : item.deckStatus === 'Playable' ? 'warning' : 'default'}
                          sx={{ fontSize: 10, height: 20, fontWeight: 800 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 2, mb: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>Target TDP</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 800, color: '#00F0FF' }}>{item.deckWatts}W</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>Deck Battery Life</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 800, color: '#10B981' }}>{item.deckBattery}</Typography>
                        </Stack>
                      </Box>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.neutral', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          Golden Deck Preset:
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 11, lineHeight: 1.4 }}>
                          {item.deckPreset}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* TAB 4: ANTI-CHEAT & PROTON */}
                  {radarTab === 'anticheat' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase' }}>
                          Kernel Protection
                        </Typography>
                        <Chip
                          label={item.ringLevel.split(' ')[0]}
                          size="small"
                          color={item.ringLevel.includes('Ring 0') ? 'error' : item.ringLevel.includes('Ring 3') ? 'warning' : 'success'}
                          sx={{ fontSize: 10, height: 20, fontWeight: 800 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 2, mb: 1.5 }}>
                        <Typography variant="caption" sx={{ display: 'block', fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
                          🛡️ {item.antiCheat}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                          {item.ringLevel}
                        </Typography>
                      </Box>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.25)', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: '#3B82F6', display: 'block', mb: 0.5 }}>
                          🐧 Linux / SteamOS Proton:
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.primary', fontSize: 11 }}>
                          {item.protonRating}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* Bottom Action Grid */}
                  <Box sx={{ mt: 'auto', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 1 }}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<SpeedIcon sx={{ fontSize: 14 }} />}
                      component={Link}
                      href={`/games/${item.slug}/can-i-run-it`}
                      sx={{
                        fontWeight: 800,
                        fontSize: 11.5,
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Can I Run It?
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      component={Link}
                      href={`/games/${item.slug}`}
                      sx={{
                        fontWeight: 700,
                        fontSize: 11.5,
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Deep Intel
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 3. GAMER COMMUNITY INTELLIGENCE & RANKINGS SECTION */}
      <Box sx={{ bgcolor: 'background.neutral', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {/* Discussions Feed */}
            <Grid item xs={12} lg={8}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ mb: 3 }} spacing={1.5}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <ForumIcon color="secondary" />
                    <Typography variant="h5" sx={{ fontWeight: 900 }}>
                      Gamer Community Intelligence
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Hardware tweaks, DirectStorage fixes, and frametime pacing threads tagged with author rig specs.
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<ArrowForwardIcon />}
                  component={Link}
                  href="/community"
                  sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap', width: 'fit-content' }}
                >
                  All Intel
                </Button>
              </Stack>

              <Stack spacing={2.5}>
                {discussions.map((disc) => (
                  <Card
                    key={disc.id}
                    variant="outlined"
                    sx={{
                      p: 2.75,
                      borderRadius: 3,
                      bgcolor: 'background.paper',
                    backdropFilter: 'blur(16px)',
                    border: '1px solid',
                    borderColor: 'divider',
                    [stylesMode.dark]: {
                      bgcolor: 'rgba(18, 26, 38, 0.85)',
                      borderColor: 'rgba(255, 255, 255, 0.09)',
                    },
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        borderColor: 'rgba(0, 240, 255, 0.55)',
                        boxShadow: '0 12px 32px rgba(0, 240, 255, 0.12), 0 0 1px rgba(0, 240, 255, 0.5)',
                        '& .discussion-title': {
                          color: '#00F0FF',
                        },
                      },
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 1.5 }}
                      flexWrap="wrap"
                      gap={1.25}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        {/* Channel Badge */}
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.65,
                            px: 1.25,
                            py: 0.4,
                            borderRadius: '16px',
                            fontSize: 11,
                            fontWeight: 900,
                            letterSpacing: '0.02em',
                            textTransform: 'uppercase',
                            bgcolor:
                              disc.tagColor === 'primary'
                                ? 'rgba(0, 240, 255, 0.14)'
                                : disc.tagColor === 'success'
                                ? 'rgba(16, 185, 129, 0.14)'
                                : disc.tagColor === 'warning'
                                ? 'rgba(245, 158, 11, 0.14)'
                                : 'rgba(168, 85, 247, 0.14)',
                            color:
                              disc.tagColor === 'primary'
                                ? '#38BDF8 !important'
                                : disc.tagColor === 'success'
                                ? '#34D399 !important'
                                : disc.tagColor === 'warning'
                                ? '#FBBF24 !important'
                                : '#C084FC !important',
                            border: '1px solid',
                            borderColor:
                              disc.tagColor === 'primary'
                                ? 'rgba(0, 240, 255, 0.35)'
                                : disc.tagColor === 'success'
                                ? 'rgba(16, 185, 129, 0.35)'
                                : disc.tagColor === 'warning'
                                ? 'rgba(245, 158, 11, 0.35)'
                                : 'rgba(168, 85, 247, 0.35)',
                          }}
                        >
                          <Box
                            sx={{
                              width: 5,
                              height: 5,
                              borderRadius: '50%',
                              bgcolor: 'currentColor',
                              boxShadow: '0 0 6px currentColor',
                            }}
                          />
                          {disc.channel}
                        </Box>

                        {/* Topic Tag */}
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            px: 1.1,
                            py: 0.35,
                            borderRadius: '14px',
                            fontSize: 10.5,
                            fontWeight: 700,
                            color: 'text.secondary',
                            bgcolor: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.12)',
                          }}
                        >
                          {disc.tag}
                        </Box>
                      </Stack>

                      {/* Rig Badge */}
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.75,
                          px: 1.25,
                          py: 0.45,
                          borderRadius: '20px',
                          bgcolor: 'rgba(0, 240, 255, 0.08)',
                          border: '1px solid rgba(0, 240, 255, 0.35)',
                          boxShadow: '0 0 10px rgba(0, 240, 255, 0.12)',
                          backdropFilter: 'blur(8px)',
                        }}
                      >
                        <SpeedIcon sx={{ fontSize: 14, color: '#00F0FF' }} />
                        <Typography
                          component="span"
                          sx={{
                            fontSize: 11,
                            fontWeight: 800,
                            fontFamily: 'monospace',
                            letterSpacing: '0.02em',
                            color: '#E0F7FA !important',
                          }}
                        >
                          {disc.rigProfile}
                        </Typography>
                      </Box>
                    </Stack>

                    <Typography
                      variant="h6"
                      component={Link}
                      href={disc.slug ? `/community/${disc.boardSlug || 'pc-gaming'}/${disc.slug}` : '/community'}
                      className="discussion-title"
                      sx={{
                        fontWeight: 800,
                        color: 'text.primary',
                        textDecoration: 'none',
                        display: 'block',
                        mb: 2,
                        fontSize: { xs: 15.5, sm: 17.5 },
                        lineHeight: 1.35,
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {disc.title}
                    </Typography>

                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{
                        pt: 1.75,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Avatar
                          sx={{
                            width: 26,
                            height: 26,
                            fontSize: 12,
                            fontWeight: 800,
                            bgcolor: 'primary.dark',
                            border: '1.5px solid rgba(0, 240, 255, 0.4)',
                          }}
                        >
                          {disc.author.charAt(0)}
                        </Avatar>
                        <Typography
                          variant="caption"
                          component={Link}
                          href={getUserProfileUrl(disc.author)}
                          sx={{
                            fontWeight: 800,
                            fontSize: 12.5,
                            color: 'text.primary',
                            textDecoration: 'none',
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {disc.author}
                        </Typography>

                        {/* Contributor Rank Pill */}
                        {(() => {
                          let rankColor = {
                            text: '#38BDF8',
                            bg: 'rgba(0, 240, 255, 0.12)',
                            border: 'rgba(0, 240, 255, 0.4)',
                          };
                          if (disc.rankTier === 'Rig Overlord') {
                            rankColor = {
                              text: '#FDE68A',
                              bg: 'rgba(245, 158, 11, 0.14)',
                              border: 'rgba(245, 158, 11, 0.45)',
                            };
                          } else if (disc.rankTier === 'Silicon Master') {
                            rankColor = {
                              text: '#6EE7B7',
                              bg: 'rgba(16, 185, 129, 0.14)',
                              border: 'rgba(16, 185, 129, 0.45)',
                            };
                          } else if (disc.rankTier === 'Benchmark Architect') {
                            rankColor = {
                              text: '#C084FC',
                              bg: 'rgba(168, 85, 247, 0.14)',
                              border: 'rgba(168, 85, 247, 0.45)',
                            };
                          }
                          return (
                            <Box
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                px: 1,
                                py: 0.25,
                                borderRadius: '12px',
                                fontSize: 9.5,
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                letterSpacing: '0.04em',
                                bgcolor: rankColor.bg,
                                color: `${rankColor.text} !important`,
                                border: `1px solid ${rankColor.border}`,
                                boxShadow: `0 0 8px ${rankColor.bg}`,
                              }}
                            >
                              {disc.rankTier}
                            </Box>
                          );
                        })()}
                      </Stack>

                      <Stack direction="row" spacing={1.5} alignItems="center">
                        {/* Useful Reaction Badge */}
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.6,
                            px: 1.25,
                            py: 0.5,
                            borderRadius: '16px',
                            bgcolor: 'rgba(245, 158, 11, 0.08)',
                            border: '1px solid rgba(245, 158, 11, 0.25)',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              bgcolor: 'rgba(245, 158, 11, 0.16)',
                              borderColor: 'rgba(245, 158, 11, 0.5)',
                              boxShadow: '0 0 12px rgba(245, 158, 11, 0.25)',
                            },
                          }}
                        >
                          <BoltIcon sx={{ fontSize: 15, color: '#FBBF24' }} />
                          <Typography
                            component="span"
                            sx={{
                              fontSize: 12,
                              fontWeight: 900,
                              color: '#FDE68A !important',
                            }}
                          >
                            +{disc.helpfulReactions}
                          </Typography>
                          <Typography
                            component="span"
                            sx={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: 'text.secondary',
                            }}
                          >
                            Useful
                          </Typography>
                        </Box>

                        {/* Comments count */}
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.6,
                            px: 1,
                            py: 0.5,
                            borderRadius: '16px',
                            bgcolor: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          <ChatBubbleOutlineIcon sx={{ fontSize: 15, color: '#94A3B8' }} />
                          <Typography
                            component="span"
                            sx={{
                              fontSize: 12,
                              fontWeight: 800,
                              color: 'text.primary',
                            }}
                          >
                            {disc.comments}
                          </Typography>
                        </Box>
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Grid>

            {/* Contributor Rankings & Reputation Leaderboard */}
            <Grid item xs={12} lg={4}>
              <Card
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2.5,
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  position: 'sticky',
                  top: 96,
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <EmojiEventsIcon sx={{ color: '#F59E0B' }} />
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    Top Rig Contributors
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: 13 }}>
                  Ranked by useful submissions: verified telemetry benchmarks (+25 Rep), solved stutter fixes (+15 Rep), and community upvotes.
                </Typography>

                <Stack spacing={2} sx={{ mb: 3 }}>
                  {contributors.map((c, idx) => (
                    <Box
                      key={c.id ? `contrib-${c.id}` : `${c.name}-${c.rank || idx}`}
                      component={Link}
                      href={getUserProfileUrl(c.name)}
                      sx={{
                        display: 'block',
                        textDecoration: 'none',
                        p: 1.75,
                        borderRadius: 2.25,
                        bgcolor: 'background.neutral',
                        border: '1px solid',
                        borderColor: c.rank === 1 ? 'rgba(245, 158, 11, 0.5)' : 'divider',
                        [stylesMode.dark]: {
                          bgcolor: 'rgba(15, 23, 42, 0.65)',
                        },
                        boxShadow: c.rank === 1 ? '0 0 16px rgba(245, 158, 11, 0.15)' : 'none',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          borderColor: 'primary.main',
                          transform: 'translateX(3px)',
                        },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              minWidth: 26,
                              height: 22,
                              px: 0.75,
                              borderRadius: '6px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 900,
                              fontSize: 11,
                              bgcolor: c.badgeColor,
                              color: '#FFFFFF !important',
                              boxShadow: `0 0 10px ${c.badgeColor}66`,
                            }}
                          >
                            #{c.rank}
                          </Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                            {c.name}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ fontWeight: 900, color: '#00F0FF' }}>
                          {c.score.toLocaleString()} Rep
                        </Typography>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: 11.5 }}>
                          {c.rig}
                        </Typography>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            px: 1,
                            py: 0.2,
                            borderRadius: '10px',
                            fontSize: 9,
                            fontWeight: 900,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                            bgcolor: 'rgba(0, 240, 255, 0.1)',
                            color: '#38BDF8 !important',
                            border: '1px solid rgba(0, 240, 255, 0.3)',
                          }}
                        >
                          {c.rankTier}
                        </Box>
                      </Stack>
                    </Box>
                  ))}
                </Stack>

                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  component={Link}
                  href={authenticated ? paths.dashboard.root : paths.auth.signUp}
                  sx={{ fontWeight: 800, textTransform: 'none', py: 1.25, whiteSpace: 'nowrap' }}
                >
                  {authenticated ? 'View My Rig Rank' : 'Join & Climb Rig Ranks'}
                </Button>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 4. LATEST PC GAME CRACK STATUS & DRM TRACKER */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 4 }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <SecurityIcon color="warning" />
              <Typography variant="h4" sx={{ fontWeight: 900 }}>
                PC Game Crack Status & DRM Tracker
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Real-time anti-tamper tracking (Denuvo, VMProtect, Steam DRM, DRM-Free). Track preservation status and CPU performance virtualization overhead.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            {['all', 'cracked', 'uncracked', 'drm_free'].map((tab) => (
              <Button
                key={tab}
                size="small"
                variant={crackFilter === tab ? 'contained' : 'outlined'}
                color={tab === 'uncracked' ? 'error' : tab === 'cracked' ? 'success' : 'primary'}
                onClick={() => setCrackFilter(tab)}
                sx={{ textTransform: 'uppercase', fontWeight: 800, fontSize: 11, whiteSpace: 'nowrap' }}
              >
                {tab.replace('_', ' ')}
              </Button>
            ))}
            <Button
              variant="text"
              endIcon={<ArrowForwardIcon />}
              component={Link}
              href="/cracks"
              sx={{ fontWeight: 800, textTransform: 'none', ml: 1, whiteSpace: 'nowrap' }}
            >
              Full Tracker
            </Button>
          </Stack>
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden', bgcolor: 'background.paper', borderColor: 'divider' }}>
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.paper' }}>
            <Table sx={{ minWidth: 650 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Protection / DRM</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Scene Group</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Crack Time</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Performance Impact</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredCracks.map((row, index) => (
                  <TableRow key={row.id ? `crack-${row.id}` : `${row.title}-${index}`} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{row.title}</TableCell>
                    <TableCell>
                      <Chip
                        label={row.drm}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 700, fontSize: 11, borderColor: 'divider', bgcolor: 'background.neutral' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={row.status === 'Cracked' ? <LockOpenIcon /> : row.status === 'DRM-Free' ? <CheckCircleIcon /> : <LockIcon />}
                        label={row.status}
                        color={row.statusColor}
                        size="small"
                        sx={{ fontWeight: 800, fontSize: 11, border: '1px solid rgba(255,255,255,0.3)' }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                      {row.sceneGroup}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>{row.daysUntilCrack}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>{row.performanceImpact}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                        <GameWatchlistButton
                          gameSlug={row.slug}
                          gameTitle={row.title}
                          variant="icon"
                          size="small"
                        />
                        <Button
                          size="small"
                          variant="outlined"
                          component={Link}
                          href={`/games/${row.slug || 'cyberpunk-2077-phantom-liberty'}/can-i-run-it`}
                          sx={{ textTransform: 'none', fontWeight: 800, fontSize: 12, whiteSpace: 'nowrap' }}
                        >
                          Can I Run It?
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Container>

      {/* 5. PRECISION MULTI-TOOL CALCULATORS PREVIEW */}
      <Box sx={{ bgcolor: 'background.neutral', py: 8 }}>
        <Container maxWidth="lg">
          <Stack spacing={1} sx={{ mb: 4, textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 900 }}>
              Precision Multi-Tool Calculators
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 650, mx: 'auto' }}>
              Built with electrical engineering and microarchitecture rigor. No arbitrary percentage guesses.
            </Typography>
          </Stack>

          <Grid container spacing={3.5}>
            {/* Bottleneck Calculator */}
            <Grid item xs={12} md={4}>
              <Card
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                }}
              >
                <CalculateIcon sx={{ fontSize: 40, color: '#3B82F6', mb: 1.5 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                  CPU & GPU Bottleneck Engine
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
                  Evaluates microarchitectural instruction throughput across 1080p, 1440p, and 4K resolutions. Identifies whether CPU IPC or GPU compute limits frame generation.
                </Typography>

                <Box sx={{ p: 2, bgcolor: 'background.neutral', borderRadius: 2, mb: 3 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>Optimal Balance Clearance</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'success.main' }}>95.4%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={95} color="success" sx={{ height: 8, borderRadius: 4 }} />
                </Box>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="contained"
                    component={Link}
                    href="/calculators"
                    sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}
                  >
                    Run Bottleneck Check
                  </Button>
                </Box>
              </Card>
            </Grid>

            {/* PSU Wattage Calculator */}
            <Grid item xs={12} md={4}>
              <Card
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                }}
              >
                <BoltIcon sx={{ fontSize: 40, color: '#F59E0B', mb: 1.5 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                  PSU & Transient Spike Safety
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
                  Budgets continuous power plus millisecond ATX 3.0 12V-2x6 transient power excursions (up to 200% excursion spikes) to eliminate OCP trip blackouts.
                </Typography>

                <Box sx={{ p: 2, bgcolor: 'background.neutral', borderRadius: 2, mb: 3 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>Continuous vs Spike Buffer</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'warning.main' }}>850W ATX 3.0</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={78} color="warning" sx={{ height: 8, borderRadius: 4 }} />
                </Box>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="warning"
                    component={Link}
                    href="/calculators"
                    sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}
                  >
                    Calculate PSU Wattage
                  </Button>
                </Box>
              </Card>
            </Grid>

            {/* Display Bandwidth Calculator */}
            <Grid item xs={12} md={4}>
              <Card
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                }}
              >
                <TvIcon sx={{ fontSize: 40, color: '#EC4899', mb: 1.5 }} />
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                  Display Bandwidth & HDR Hz
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
                  Determines required Gbps uncompressed and DSC (Display Stream Compression) data rate across HDMI 2.0/2.1 and DisplayPort 1.4/2.1 standards.
                </Typography>

                <Box sx={{ p: 2, bgcolor: 'background.neutral', borderRadius: 2, mb: 3 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>4K @ 240Hz 10-bit HDR</Typography>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main' }}>DP 2.1 UHBR20</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={92} color="secondary" sx={{ height: 8, borderRadius: 4 }} />
                </Box>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="secondary"
                    component={Link}
                    href="/calculators"
                    sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}
                  >
                    Check Display Bandwidth
                  </Button>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 6. CROWDSOURCED TELEMETRY BENCHMARK HIGHLIGHTS */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 4 }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <BarChartIcon color="primary" />
              <Typography variant="h4" sx={{ fontWeight: 900 }}>
                Crowdsourced Telemetry Leaderboard
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Real-world 1% and 0.1% low frame time stability submitted by verified PC gamers.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            component={Link}
            href="/benchmarks"
            sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap' }}
          >
            Submit / View Benchmarks
          </Button>
        </Stack>

        <Grid container spacing={3}>
          {benchmarks.map((bench) => (
            <Grid item xs={12} md={4} key={bench.id || bench.game}>
              <Card variant="outlined" sx={{ p: 3, borderRadius: 2.5, bgcolor: 'background.paper', borderColor: 'divider' }}>
                <Typography variant="subtitle2" sx={{ color: 'primary.main', fontWeight: 800, mb: 0.5 }}>
                  {bench.game}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 2 }}>
                  {bench.gpu} + {bench.cpu}
                </Typography>

                <Stack spacing={1.5} sx={{ mb: 2 }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>Average Framerate</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'success.main' }}>{bench.avgFps} FPS</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>1% Low (Frame Pacing)</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>{bench.lowFps} FPS</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>Stability Score</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: '#00F0FF' }}>{bench.stability}%</Typography>
                  </Stack>
                </Stack>

                <LinearProgress variant="determinate" value={bench.stability} color="primary" sx={{ height: 6, borderRadius: 3 }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* 7. HIGH-CONVERTING SIGN UP ONBOARDING CTA BANNER */}
      <Container maxWidth="lg" sx={{ pb: 8 }}>
        <Card
          sx={{
            p: { xs: 4, md: 6 },
            borderRadius: 3,
            bgcolor: 'grey.900',
            color: 'common.white',
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(0, 240, 255, 0.3)',
            boxShadow: '0 0 30px rgba(0, 240, 255, 0.15)',
            background: 'linear-gradient(135deg, #0A0E17 0%, #111827 50%, #1E1B4B 100%)',
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Chip
                label="JOIN GAMERBASE COMMUNITY"
                size="small"
                sx={{
                  bgcolor: 'rgba(0, 240, 255, 0.15)',
                  color: '#00F0FF',
                  fontWeight: 800,
                  fontSize: 11,
                  mb: 2,
                  border: '1px solid rgba(0, 240, 255, 0.4)',
                }}
              />
              <Typography variant="h3" sx={{ fontWeight: 900, mb: 1.5, letterSpacing: -0.5 }}>
                Ready to unleash your rig&apos;s true potential?
              </Typography>
              <Typography variant="body1" sx={{ color: 'grey.300', maxWidth: 600, fontSize: 16 }}>
                Create your account to sync your GPU/CPU hardware profile, participate in Gamer Intelligence boards, submit verified framerate telemetry, earn Rig Ranks, and receive instant DRM crack updates.
              </Typography>
            </Grid>

            <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Stack spacing={2} direction={{ xs: 'column', sm: 'row', md: 'column' }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  component={Link}
                  href={authenticated ? paths.dashboard.root : paths.auth.signUp}
                  sx={{
                    fontWeight: 900,
                    fontSize: 16,
                    py: 1.5,
                    px: 4,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)',
                  }}
                >
                  {authenticated ? 'Go to Rig Dashboard' : 'Sign up Free'}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  component={Link}
                  href={authenticated ? paths.community.root : paths.auth.signIn}
                  sx={{
                    fontWeight: 800,
                    fontSize: 15,
                    py: 1.25,
                    px: 3.5,
                    whiteSpace: 'nowrap',
                    color: 'common.white',
                    borderColor: 'rgba(255,255,255,0.4)',
                    '&:hover': { borderColor: 'common.white' },
                  }}
                >
                  {authenticated ? 'Explore Community Intel' : 'Sign in to Account'}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </Box>
  );
}
