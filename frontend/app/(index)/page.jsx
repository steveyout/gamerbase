'use client';

import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button';
import { AnimatedCounter } from 'src/components/animate/animated-counter';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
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
import Skeleton from '@mui/material/Skeleton';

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
import { getUserProfileUrl } from 'src/utils/user-url';
import {
  getGamePlatformInfo,
  formatMetascore,
  formatUserRating10,
  formatCrackBadge,
} from 'src/utils/game-platform';
import { useAuthContext } from 'src/auth/hooks';
import { useHardwareProbe } from 'src/hooks/use-hardware-probe';
import { estimateGameForRig } from 'src/utils/rig-compatibility';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';
import { AdSlot } from 'src/components/monetization/ad-slot';

const RecommendedGamesSection = dynamic(
  () => import('src/components/games/recommended-games-section').then((m) => m.RecommendedGamesSection),
  { ssr: false }
);
import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const getTierBadgeStyle = (tier) => {
  switch (tier) {
    case 'Extreme':
      return {
        bg: 'rgba(15, 23, 42, 0.86)',
        border: '1px solid rgba(248, 113, 113, 0.45)',
        text: '#FCA5A5',
      };
    case 'Demanding':
      return {
        bg: 'rgba(15, 23, 42, 0.86)',
        border: '1px solid rgba(251, 191, 36, 0.45)',
        text: '#FDE68A',
      };
    case 'Moderate':
    case 'Well-Optimized':
      return {
        bg: 'rgba(15, 23, 42, 0.86)',
        border: '1px solid rgba(52, 211, 153, 0.45)',
        text: '#6EE7B7',
      };
    case 'CPU Heavy':
      return {
        bg: 'rgba(15, 23, 42, 0.86)',
        border: '1px solid rgba(167, 139, 250, 0.45)',
        text: '#DDD6FE',
      };
    default:
      return {
        bg: 'rgba(15, 23, 42, 0.86)',
        border: '1px solid rgba(148, 163, 184, 0.4)',
        text: '#E2E8F0',
      };
  }
};

function mapGameToFeaturedCard(g) {
  const platformInfo = getGamePlatformInfo(g);
  const reqs = platformInfo.isPc && Array.isArray(g.requirements) ? g.requirements : [];
  const minReq = reqs.find((r) => r.tier === 'minimum') || reqs[0] || {};
  const recReq = reqs.find((r) => r.tier === 'recommended') || minReq || {};
  const gpuTierNum = Number(recReq.gpuTier || 55);
  const cpuTierNum = Number(recReq.cpuTier || 50);

  let tier = 'Moderate';
  if (gpuTierNum <= 45 && cpuTierNum <= 50) tier = 'Well-Optimized';
  else if (gpuTierNum >= 75) tier = 'Extreme';
  else if (cpuTierNum >= 65 && cpuTierNum >= gpuTierNum + 10) tier = 'CPU Heavy';
  else if (gpuTierNum >= 62) tier = 'Demanding';

  const metacritic = formatMetascore(g.metacriticScore ?? g.metascore);
  const ratingInfo = formatUserRating10(g.userRating);
  const crackBadge = formatCrackBadge(g.crack, g.releaseDate);

  return {
    title: g.title,
    slug: g.slug,
    coverUrl: getSafeGameCover(g.coverUrl, g.slug || g.title),
    developer: g.developer || 'Unknown Studio',
    genre: g.genre || 'Action / RPG',
    metacritic,
    ratingStars5: ratingInfo.stars5,
    ratingLabel: ratingInfo.label,
    minGpu: minReq.gpuLabel || null,
    recGpu: recReq.gpuLabel || null,
    tier,
    drm: platformInfo.isPc ? crackBadge.drmProtection : null,
    crackStatus: platformInfo.isPc ? crackBadge.shortLabel : platformInfo.primaryPlatform,
    crackBadgeColor: platformInfo.isPc ? crackBadge.color : 'default',
    crackRawStatus: crackBadge.status,
    isPc: platformInfo.isPc,
    requirements: reqs,
    igdbMeta: g.igdbMeta || null,
    intel: g.intel || null,
    platformInfo,
  };
}

function mapGameToRadarItem(g) {
  const intel = g.intel || {};
  const shader = intel.shaderRadar;
  const vram = intel.vramIndex;
  const handheld = intel.handheldIndex;
  const ac = intel.antiCheat;

  return {
    title: g.title,
    slug: g.slug,
    coverUrl: getSafeGameCover(g.coverUrl, g.slug || g.title),
    engine: shader?.engine || 'PC Port Telemetry',
    shaderScore: shader?.score != null ? Number(shader.score) : null,
    shaderStatus: shader?.status || 'Not Audited',
    shaderDetails: shader?.details || '',
    shaderFix: shader?.fixAdvice || '',
    vram1080p: vram?.vram1080pMb ? Number((vram.vram1080pMb / 1000).toFixed(1)) : null,
    vram1440p: vram?.vram1440pMb ? Number((vram.vram1440pMb / 1000).toFixed(1)) : null,
    vram4k: vram?.vram4kMb ? Number((vram.vram4kMb / 1000).toFixed(1)) : null,
    vram8gbStatus: vram?.safety8gb || null,
    pcieImpact: vram?.pcieImpact || '',
    deckStatus: handheld?.steamDeckStatus || 'Not Tested',
    deckPreset: handheld?.deckPreset || 'No preset logged yet',
    deckWatts: handheld?.deckTdpWatts ?? null,
    deckBattery: handheld?.deckBatteryHours ? `${handheld.deckBatteryHours} hrs` : '—',
    allyPreset: handheld?.rogAllyPreset || '—',
    antiCheat: ac?.type || g.crack?.drmProtection || 'Not Reported',
    ringLevel: ac?.ringLevel || 'Not Specified',
    protonRating: ac?.linuxProtonStatus || 'Not Tested',
  };
}

function mapCrackToTrackerRow(c) {
  const crackBadge = formatCrackBadge(c, c.game?.releaseDate);
  const isReleasedBypass = crackBadge.status === 'cracked' || crackBadge.status === 'drm_free';
  const crackDateFormatted =
    isReleasedBypass && c.crackDate
      ? new Date(c.crackDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null;

  return {
    id: c.id,
    title: c.gameTitle || c.game?.title || 'PC Title',
    slug: c.game?.slug || c.slug || '',
    coverUrl: getSafeGameCover(c.game?.coverUrl || c.coverUrl, c.game?.slug || c.slug || c.gameTitle),
    drm: crackBadge.drmProtection,
    status: crackBadge.shortLabel,
    statusRaw: crackBadge.status,
    sceneGroup: crackBadge.sceneGroup || (crackBadge.status === 'drm_free' ? 'GOG / Native' : '—'),
    crackDate: crackDateFormatted,
    windowLabel: crackBadge.protectionWindowLabel,
    statusColor: crackBadge.color,
  };
}

export default function HomePage() {
  const { authenticated } = useAuthContext();
  const { hardware } = useHardwareProbe();
  const [crackFilter, setCrackFilter] = useState('all');
  const [radarTab, setRadarTab] = useState('shader');

  const [statsLoading, setStatsLoading] = useState(true);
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
  const [cracksTotal, setCracksTotal] = useState(0);
  const [discussions, setDiscussions] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);
  const [contributors, setContributors] = useState([]);

  useEffect(() => {
    let cancelled = false;

    // 1. Live platform statistics
    api
      .get('/platform-stats')
      .then((res) => {
        if (!cancelled && res.data) setPlatformStats(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });

    // 2. Live featured games & distinct curated PC port notes
    api
      .get('/games/featured')
      .then((res) => {
        if (cancelled) return;
        const list = res.data?.featured || res.data?.data || (Array.isArray(res.data) ? res.data : []);
        const portList = Array.isArray(res.data?.portNotes) && res.data.portNotes.length > 0 ? res.data.portNotes : list;
        if (Array.isArray(list) && list.length > 0) {
          setFeaturedGames(list.filter((g) => getGamePlatformInfo(g).isPc).slice(0, 6).map(mapGameToFeaturedCard));
        }
        if (Array.isArray(portList) && portList.length > 0) {
          const curatedPorts = portList.filter((g) => Boolean(g.intel?.shaderRadar));
          const radarSource = curatedPorts.length > 0 ? curatedPorts : portList;
          setRadarData(radarSource.slice(0, 4).map(mapGameToRadarItem));
        }
      })
      .catch(() => {});

    // Defer below-the-fold community & benchmark fetches until browser is idle to cut mobile TBT
    const loadSecondarySections = async () => {
      const [discRes, leaderRes, benchRes] = await Promise.allSettled([
        api.get('/community/discussions/latest'),
        api.get('/community/leaderboard'),
        api.get('/benchmarks'),
      ]);

      if (cancelled) return;

      if (discRes.status === 'fulfilled' && Array.isArray(discRes.value.data)) {
        setDiscussions(
          discRes.value.data.map((d) => ({
            id: d.id,
            title: d.title,
            slug: d.slug,
            boardSlug: d.board?.slug || 'pc-gaming',
            channel: d.board?.name || 'PC Gaming',
            author: d.author?.fullName || 'AnonymousGamer',
            karma: d.author?.karma || 0,
            rankTier: d.author?.rankTier || 'Contributor',
            rigProfile: d.author?.hardwareProfile
              ? `${d.author.hardwareProfile.gpuModel || 'GPU'} • ${d.author.hardwareProfile.cpuModel || 'CPU'}`
              : null,
            helpfulReactions: d.helpfulReactionsCount || d.score || 0,
            comments: d.commentsCount || 0,
            timeAgo: fRelativeOrDate(d.createdAt),
            tag: d.isSolution ? 'Verified Solution' : 'Discussion',
            tagColor: d.isSolution ? 'success' : 'primary',
          }))
        );
      }

      if (leaderRes.status === 'fulfilled') {
        const list =
          leaderRes.value.data?.leaderboard ||
          (Array.isArray(leaderRes.value.data) ? leaderRes.value.data : []);
        if (Array.isArray(list)) {
          setContributors(
            list.map((c) => ({
              id: c.id,
              rank: c.rank,
              name: c.fullName || c.username || `Gamer #${c.id}`,
              rankTier: c.rankTier || 'Contributor',
              score: c.contributorScore || c.karma || 0,
              benchmarksCount: c.benchmarkCount || 0,
              solutionsCount: c.postCount || 0,
              rig: c.hardwareProfile
                ? `${c.hardwareProfile.gpuModel || 'GPU'} • ${c.hardwareProfile.cpuModel || 'CPU'}`
                : null,
              badgeColor: c.rank === 1 ? '#D97706' : c.rank === 2 ? '#4F46E5' : '#00A76F',
            }))
          );
        }
      }

      if (benchRes.status === 'fulfilled') {
        const list = Array.isArray(benchRes.value.data)
          ? benchRes.value.data
          : benchRes.value.data?.data || [];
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
      }
    };

    let idleHandle = null;
    let timeoutHandle = null;
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(() => {
        loadSecondarySections();
      }, { timeout: 1000 });
    } else {
      timeoutHandle = setTimeout(() => {
        loadSecondarySections();
      }, 150);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof window !== 'undefined' && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
      }
    };
  }, []);

  useEffect(() => {
    const statusParam = crackFilter !== 'all' ? `&status=${encodeURIComponent(crackFilter)}` : '';
    api
      .get(`/cracks?paginate=true&limit=8&pcOnly=true${statusParam}`)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const total = res.data?.meta?.total ?? list.length;
        if (Array.isArray(list)) {
          setCrackItems(list.slice(0, 8).map(mapCrackToTrackerRow));
          setCracksTotal(total);
        }
      })
      .catch(() => {});
  }, [crackFilter]);

  const filteredCracks = crackItems.slice(0, 8);

  return (
    <Box sx={{ width: '100%', position: 'relative' }}>
      {/* 1. HERO & HARDWARE PROBE BAR */}
      <Box
        sx={{
          bgcolor: 'background.neutral',
          pt: { xs: 6, md: 9 },
          pb: { xs: 5, md: 7 },
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={2} sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              variant="overline"
              sx={{ color: 'primary.main', fontWeight: 600, letterSpacing: '0.08em' }}
            >
              PC Game Database &amp; Hardware Tools
            </Typography>
            <Typography variant="h2" component="h1" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
              Check PC specs, compare real FPS, and track releases.
            </Typography>
            <Typography
              variant="body1"
              sx={{ color: 'text.secondary', maxWidth: 700, mx: 'auto', fontSize: { xs: 15.5, md: 17 } }}
            >
              Check system requirements against your PC, browse community FPS benchmarks, track DRM status, and plan hardware upgrades.
            </Typography>

            <Stack direction="row" spacing={1.5} justifyContent="center" sx={{ pt: 1 }} flexWrap="wrap">
              <Button
                variant="contained"
                color="primary"
                size="large"
                startIcon={<SpeedIcon />}
                component={Link}
                href="/can-i-run-it"
                sx={{ fontWeight: 600, px: 3, py: 1.2, whiteSpace: 'nowrap' }}
              >
                Check My PC
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                size="large"
                component={Link}
                href="/games"
                sx={{
                  fontWeight: 600,
                  px: 3,
                  py: 1.2,
                  whiteSpace: 'nowrap',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  '&:hover': { borderColor: 'primary.main' },
                }}
              >
                Browse Games
              </Button>
            </Stack>
          </Stack>

          {/* Instant Hardware Probe Bar */}
          <HardwareProbeBar />

          {/* Platform Metrics */}
          <Box sx={{ mt: 3.5 }}>
            <Grid container spacing={2}>
              {[
                { value: platformStats.totalGames, label: 'Games', xs: 6 },
                { value: platformStats.totalBenchmarks, label: 'Benchmarks', xs: 6 },
                { value: platformStats.totalDiscussions, label: 'Discussions', xs: 6 },
                { value: platformStats.totalCracks, label: 'DRM Tracked', xs: 6 },
                { value: platformStats.totalRigBuilders, label: 'Members', xs: 12 },
              ].map((stat) => (
                <Grid item xs={stat.xs} sm={4} md={2.4} key={stat.label}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      textAlign: 'center',
                      bgcolor: 'background.paper',
                      borderColor: 'divider',
                      borderRadius: 2,
                    }}
                  >
                    <Typography
                      variant="h5"
                      component="div"
                      sx={{ fontWeight: 700, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}
                    >
                      {statsLoading ? (
                        <Skeleton variant="text" width={56} height={32} sx={{ mx: 'auto' }} />
                      ) : (
                        <AnimatedCounter value={Number(stat.value || 0)} />
                      )}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      {stat.label}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* TOP AD SLOT */}
      <Container maxWidth="lg" sx={{ pt: 3, pb: 2 }}>
        <AdSlot placement="leaderboard_top" slotId="home_hero_ad" />
      </Container>

      {/* 2. POPULAR GAMES SECTION */}
      <Container maxWidth="lg" sx={{ py: 6, contentVisibility: 'auto', containIntrinsicSize: 'auto 650px' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 4 }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <SportsEsportsIcon color="primary" />
              <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
                Popular Games
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              System requirements, critic scores, and hardware compatibility at a glance.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            component={Link}
            href="/games"
            sx={{ fontWeight: 600, textTransform: 'none', width: 'fit-content', whiteSpace: 'nowrap' }}
          >
            Browse All Games
          </Button>
        </Stack>

        <Grid container spacing={{ xs: 1.5, sm: 2.5, md: 3 }}>
          {featuredGames.map((game) => {
            const tierStyle = getTierBadgeStyle(game.tier);
            const rigEst = estimateGameForRig(game, hardware);

            return (
              <Grid item xs={6} sm={6} md={4} key={game.slug}>
                <Card
                  component="article"
                  variant="outlined"
                  sx={{
                    containerType: 'inline-size',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2.5,
                    overflow: 'hidden',
                    bgcolor: 'background.paper',
                    borderColor: 'divider',
                    transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderColor: 'primary.main',
                      boxShadow: 4,
                      '& .game-card-img': {
                        transform: 'scale(1.03)',
                      },
                    },
                  }}
                >
                  <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'grey.900' }}>
                    <Box
                      component="img"
                      className="game-card-img"
                      src={getSafeGameCover(game.coverUrl, game.slug || game.title)}
                      alt={game.title}
                      loading="lazy"
                      decoding="async"
                      sx={{
                        width: '100%',
                        aspectRatio: { xs: '4 / 3', sm: '16 / 10' },
                        objectFit: 'cover',
                        display: 'block',
                        transition: 'transform 0.35s ease',
                      }}
                    />

                    {/* Subtle Gradient Vignette for Cover Badge Readability */}
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(to top, rgba(10, 14, 23, 0.85) 0%, rgba(10, 14, 23, 0.12) 45%, rgba(10, 14, 23, 0.42) 100%)',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Watchlist Bookmark Ribbon on Poster */}
                    <GameWatchlistButton
                      gameSlug={game.slug}
                      gameTitle={game.title}
                      variant="ribbon"
                    />

                    {/* DRM Status Badge on Top Right */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: { xs: 8, sm: 12 },
                        right: { xs: 8, sm: 12 },
                        display: 'inline-flex',
                        alignItems: 'center',
                        px: { xs: 0.85, sm: 1.25 },
                        py: 0.35,
                        borderRadius: 1.5,
                        bgcolor: 'rgba(15, 23, 42, 0.84)',
                        border: '1px solid rgba(255, 255, 255, 0.16)',
                        zIndex: 2,
                      }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: 10, sm: 11 },
                          color:
                            game.crackBadgeColor === 'warning' || game.crackBadgeColor === 'error'
                              ? '#FCA5A5 !important'
                              : game.crackBadgeColor === 'info'
                                ? '#BAE6FD !important'
                                : game.crackBadgeColor === 'success'
                                  ? '#6EE7B7 !important'
                                  : '#CBD5E1 !important',
                        }}
                      >
                        {game.crackStatus}
                      </Typography>
                    </Box>

                    {/* Tier Badge on Bottom Right */}
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: { xs: 8, sm: 12 },
                        right: { xs: 8, sm: 12 },
                        display: 'inline-flex',
                        alignItems: 'center',
                        px: { xs: 0.85, sm: 1.25 },
                        py: 0.35,
                        borderRadius: 1.5,
                        bgcolor: tierStyle.bg,
                        border: tierStyle.border,
                        zIndex: 2,
                      }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: 10, sm: 11 },
                          color: `${tierStyle.text} !important`,
                        }}
                      >
                        {game.tier}
                      </Typography>
                    </Box>

                    {/* Metascore */}
                    {game.metacritic !== null && (
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: { xs: 8, sm: 12 },
                          left: { xs: 8, sm: 12 },
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.75,
                          px: { xs: 0.85, sm: 1.1 },
                          py: 0.4,
                          borderRadius: 1.25,
                          bgcolor: 'rgba(15, 23, 42, 0.88)',
                          border: '1px solid rgba(255, 255, 255, 0.16)',
                          zIndex: 2,
                        }}
                      >
                        <Typography
                          component="span"
                          sx={{
                            display: { xs: 'none', sm: 'inline' },
                            fontSize: 10.5,
                            fontWeight: 600,
                            color: '#CBD5E1 !important',
                          }}
                        >
                          Metascore
                        </Typography>
                        <Box
                          component="span"
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: { xs: 20, sm: 24 },
                            px: 0.6,
                            py: 0.15,
                            borderRadius: '4px',
                            fontSize: { xs: 11, sm: 12 },
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                            color: '#FFFFFF !important',
                            bgcolor:
                              game.metacritic >= 75
                                ? '#15803D'
                                : game.metacritic >= 50
                                  ? '#A16207'
                                  : '#B91C1C',
                          }}
                        >
                          {game.metacritic}
                        </Box>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ p: { xs: 1.25, sm: 2.5 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="caption" noWrap sx={{ color: 'text.secondary', fontWeight: 500, fontSize: { xs: 10.5, sm: 12 } }}>
                      {game.genre} • {game.developer}
                    </Typography>
                    <Typography
                      variant="h6"
                      component="h3"
                      sx={{
                        fontWeight: 700,
                        my: 0.5,
                        lineHeight: 1.35,
                        fontSize: { xs: 13.5, sm: 17.5 },
                        color: 'text.primary',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        minHeight: { xs: '2.6em', sm: 'auto' },
                      }}
                    >
                      {game.title}
                    </Typography>

                    <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: { xs: 1, sm: 2 } }}>
                      <Rating
                        value={game.ratingStars5}
                        precision={0.1}
                        size="small"
                        readOnly
                        sx={{
                          color: 'warning.main',
                          '& .MuiRating-icon': { fontSize: { xs: 13, sm: 18 } },
                        }}
                      />
                      <Typography variant="caption" sx={{ fontWeight: 600, fontSize: { xs: 10.5, sm: 12 }, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                        {game.ratingLabel}
                      </Typography>
                      {rigEst && (
                        <Chip
                          size="small"
                          color={rigEst.badgeColor}
                          variant="outlined"
                          label={rigEst.badgeLabel}
                          sx={{ ml: { xs: 0, sm: 'auto' }, fontWeight: 800, fontSize: { xs: 10, sm: 11 }, height: { xs: 20, sm: 22 } }}
                        />
                      )}
                    </Stack>

                    {/* Recommended Hardware Spec Box */}
                    <Box
                      sx={{
                        p: { xs: 1, sm: 1.5 },
                        borderRadius: 1.5,
                        bgcolor: 'background.neutral',
                        border: '1px solid',
                        borderColor: 'divider',
                        mb: { xs: 1.25, sm: 2.25 },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            color: 'text.secondary',
                            fontWeight: 600,
                            fontSize: { xs: 10, sm: 11 },
                          }}
                        >
                          Recommended GPU
                        </Typography>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            fontWeight: 600,
                            color: 'text.primary',
                            fontFamily: 'monospace',
                            fontSize: { xs: 11, sm: 13 },
                          }}
                        >
                          {game.recGpu || 'Specs pending verification'}
                        </Typography>
                      </Box>
                      <MemoryIcon sx={{ display: { xs: 'none', sm: 'block' }, color: 'primary.main', opacity: 0.85, fontSize: 22, flexShrink: 0 }} />
                    </Box>

                    {/* Action Buttons: Responsive 1-col on xs, 2-col on sm+ */}
                    <Box sx={{ mt: 'auto', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.2fr 1fr' }, gap: { xs: 0.75, sm: 1 } }}>
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        startIcon={<SpeedIcon sx={{ fontSize: 16 }} />}
                        component={Link}
                        href={`/games/${game.slug}/can-i-run-it`}
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: 11.5, sm: 12.5 },
                          py: { xs: 0.5, sm: 0.6 },
                          textTransform: 'none',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Can I Run It?
                      </Button>
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="small"
                        component={Link}
                        href={`/games/${game.slug}`}
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: 11.5, sm: 12.5 },
                          py: { xs: 0.5, sm: 0.6 },
                          textTransform: 'none',
                          whiteSpace: 'nowrap',
                          borderColor: 'divider',
                          '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'action.hover',
                          },
                        }}
                      >
                        Details
                      </Button>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Container>

      {/* 2.2 PERSONALIZED RIG RECOMMENDATIONS */}
      <Container maxWidth="lg" sx={{ pb: 6, contentVisibility: 'auto', containIntrinsicSize: 'auto 500px' }}>
        <RecommendedGamesSection />
      </Container>

      {/* 2.5 PC PORT & PERFORMANCE NOTES */}
      <Box
        sx={{
          bgcolor: 'background.neutral',
          py: 8,
          borderTop: '1px solid',
          borderBottom: '1px solid',
          borderColor: 'divider',
          contentVisibility: 'auto',
          containIntrinsicSize: 'auto 650px',
        }}
      >
        <Container maxWidth="lg">
          <Stack spacing={1.5} sx={{ textAlign: 'center', mb: 5 }}>
            <Typography variant="h3" component="h2" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
              PC Port &amp; Performance Notes
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 740, mx: 'auto' }}>
              Practical port notes covering shader compilation stutter, 8GB VRAM limits, handheld presets, and anti-cheat compatibility.
            </Typography>

            {/* Interactive Category Pills */}
            <Stack direction="row" spacing={1.25} justifyContent="center" flexWrap="wrap" sx={{ pt: 1.5, gap: 1 }}>
              {[
                { id: 'shader', label: 'Shader Stutter', icon: <BoltIcon fontSize="small" /> },
                { id: 'vram', label: '8GB VRAM Usage', icon: <MemoryIcon fontSize="small" /> },
                { id: 'handheld', label: 'Handheld Presets', icon: <SportsEsportsIcon fontSize="small" /> },
                { id: 'anticheat', label: 'Anti-Cheat & Proton', icon: <SecurityIcon fontSize="small" /> },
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
                    fontWeight: 600,
                    fontSize: 13,
                    py: 2,
                    px: 1,
                    borderRadius: 1.5,
                    bgcolor: radarTab === tab.id ? 'primary.main' : 'background.paper',
                    borderColor: radarTab === tab.id ? 'primary.main' : 'divider',
                    transition: 'background-color 0.2s, border-color 0.2s',
                  }}
                />
              ))}
            </Stack>
          </Stack>

          {/* Cards for Active Category */}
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
                    borderRadius: 2.5,
                    bgcolor: 'background.paper',
                    borderColor: 'divider',
                    transition: 'transform 0.2s, border-color 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-3px)',
                      borderColor: 'primary.main',
                      boxShadow: 4,
                    },
                  }}
                >
                  {/* Game Mini Header */}
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                    <Box
                      component="img"
                      src={getSafeGameCover(item.coverUrl, item.slug || item.title)}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      sx={{ width: 48, height: 60, borderRadius: 1.5, objectFit: 'cover' }}
                    />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography variant="subtitle2" component="h3" sx={{ fontWeight: 700, lineHeight: 1.3 }} noWrap title={item.title}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
                        {item.engine}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* TAB 1: SHADER STUTTER */}
                  {radarTab === 'shader' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          PSO Compilation
                        </Typography>
                        <Chip
                          label={item.shaderStatus}
                          size="small"
                          color={item.shaderStatus.includes('Smooth') ? 'success' : item.shaderStatus.includes('Fixed') ? 'info' : 'warning'}
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        />
                      </Stack>
                      {item.shaderScore !== null && (
                        <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5, mb: 1.5 }}>
                          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>1% Low Stability</Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 700,
                                fontVariantNumeric: 'tabular-nums',
                                color: item.shaderScore >= 85 ? 'success.main' : 'warning.main',
                              }}
                            >
                              {item.shaderScore}/100
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={item.shaderScore}
                            color={item.shaderScore >= 85 ? 'success' : 'warning'}
                            aria-label={`${item.title} 1% low stability`}
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                        </Box>
                      )}
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5, lineHeight: 1.45, flexGrow: 1 }}>
                        {item.shaderDetails}
                      </Typography>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.neutral', border: '1px solid', borderColor: 'divider', mb: 2 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main', display: 'block' }}>
                          Recommended Fix:
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 11.5 }}>
                          {item.shaderFix}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* TAB 2: VRAM USAGE */}
                  {radarTab === 'vram' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          8GB VRAM Margin
                        </Typography>
                        <Chip
                          label={item.vram8gbStatus || 'Not Audited'}
                          size="small"
                          color={item.vram8gbStatus === 'Safe' ? 'success' : item.vram8gbStatus ? 'warning' : 'default'}
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5, mb: 1.5 }}>
                        <Stack spacing={0.75}>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>1080p Ultra</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{item.vram1080p !== null ? `${item.vram1080p} GB` : '—'}</Typography>
                          </Stack>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>1440p Ultra</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: (item.vram1440p ?? 0) > 8 ? 'error.main' : 'text.primary' }}>{item.vram1440p !== null ? `${item.vram1440p} GB` : '—'}</Typography>
                          </Stack>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>4K Extreme</Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: 'error.main' }}>{item.vram4k !== null ? `${item.vram4k} GB` : '—'}</Typography>
                          </Stack>
                        </Stack>
                      </Box>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.neutral', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          PCIe Bus Usage:
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 11.5, lineHeight: 1.4 }}>
                          {item.pcieImpact}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* TAB 3: HANDHELD PC PRESETS */}
                  {radarTab === 'handheld' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          Deck Status
                        </Typography>
                        <Chip
                          icon={<SportsEsportsIcon sx={{ fontSize: '13px !important' }} />}
                          label={item.deckStatus}
                          size="small"
                          color={item.deckStatus === 'Verified' ? 'success' : item.deckStatus === 'Playable' ? 'warning' : 'default'}
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5, mb: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>Target TDP</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}>{item.deckWatts}W</Typography>
                        </Stack>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>Deck Battery Life</Typography>
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'success.main', fontVariantNumeric: 'tabular-nums' }}>{item.deckBattery}</Typography>
                        </Stack>
                      </Box>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.neutral', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          Recommended Deck Preset:
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontSize: 11.5, lineHeight: 1.4 }}>
                          {item.deckPreset}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* TAB 4: ANTI-CHEAT & PROTON */}
                  {radarTab === 'anticheat' && (
                    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                          Anti-Cheat Level
                        </Typography>
                        <Chip
                          label={item.ringLevel.split(' ')[0]}
                          size="small"
                          color={item.ringLevel.includes('Ring 0') ? 'error' : item.ringLevel.includes('Ring 3') ? 'warning' : 'success'}
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        />
                      </Stack>
                      <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5, mb: 1.5 }}>
                        <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                          {item.antiCheat}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11.5 }}>
                          {item.ringLevel}
                        </Typography>
                      </Box>
                      <Box sx={{ p: 1.25, borderRadius: 1.5, bgcolor: 'background.neutral', border: '1px solid', borderColor: 'divider', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'info.main', display: 'block', mb: 0.5 }}>
                          Linux / SteamOS Proton:
                        </Typography>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary', fontSize: 11.5 }}>
                          {item.protonRating}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* Single clean port report CTA */}
                  <Box sx={{ mt: 'auto' }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="primary"
                      size="small"
                      endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                      component={Link}
                      href={`/games/${item.slug}`}
                      sx={{
                        fontWeight: 600,
                        fontSize: 12.5,
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      View full port report
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* 3. COMMUNITY DISCUSSIONS & TOP CONTRIBUTORS SECTION */}
      <Box sx={{ bgcolor: 'background.default', py: 8, contentVisibility: 'auto', containIntrinsicSize: 'auto 650px' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {/* Discussions Feed */}
            <Grid item xs={12} lg={8}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ mb: 3 }} spacing={1.5}>
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                    <ForumIcon color="primary" />
                    <Typography variant="h5" component="h2" sx={{ fontWeight: 700 }}>
                      Recent Discussions
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Hardware tweaks, performance fixes, and frame-pacing threads tagged with PC specs.
                  </Typography>
                </Box>

                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<ArrowForwardIcon />}
                  component={Link}
                  href="/community"
                  sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap', width: 'fit-content' }}
                >
                  View All
                </Button>
              </Stack>

              <Stack spacing={2.5}>
                {discussions.map((disc) => (
                  <Card
                    key={disc.id}
                    variant="outlined"
                    sx={{
                      p: 2.75,
                      borderRadius: 2.5,
                      bgcolor: 'background.paper',
                      borderColor: 'divider',
                      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: 3,
                        '& .discussion-title': {
                          color: 'primary.main',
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
                        <Chip
                          label={disc.channel}
                          size="small"
                          color={disc.tagColor === 'success' ? 'success' : disc.tagColor === 'warning' ? 'warning' : 'primary'}
                          variant="soft"
                          sx={{ fontWeight: 600, fontSize: 11.5 }}
                        />

                        {/* Topic Tag */}
                        <Chip
                          label={disc.tag}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 500, fontSize: 11.5, borderColor: 'divider' }}
                        />
                      </Stack>

                      {/* PC Spec Tag (only shown if user saved hardware specs) */}
                      {disc.rigProfile && (
                        <Chip
                          icon={<SpeedIcon sx={{ fontSize: 14 }} />}
                          label={disc.rigProfile}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontSize: 11.5,
                            fontWeight: 600,
                            fontFamily: 'monospace',
                            borderColor: 'divider',
                            bgcolor: 'background.neutral',
                          }}
                        />
                      )}
                    </Stack>

                    <Typography
                      variant="h6"
                      component="h3"
                      sx={{
                        fontWeight: 700,
                        color: 'text.primary',
                        display: 'block',
                        mb: 2,
                        fontSize: { xs: 15.5, sm: 17.5 },
                        lineHeight: 1.35,
                      }}
                    >
                      <Link
                        href={disc.slug ? `/community/${disc.boardSlug || 'pc-gaming'}/${disc.slug}` : '/community'}
                        className="discussion-title"
                        style={{
                          color: 'inherit',
                          textDecoration: 'none',
                          transition: 'color 0.2s ease',
                        }}
                      >
                        {disc.title}
                      </Link>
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
                      <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
                        <Avatar
                          sx={{
                            width: 26,
                            height: 26,
                            fontSize: 12,
                            fontWeight: 700,
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                          }}
                        >
                          {disc.author.charAt(0)}
                        </Avatar>
                        <Typography
                          variant="caption"
                          component={Link}
                          href={getUserProfileUrl(disc.author)}
                          sx={{
                            fontWeight: 600,
                            fontSize: 12.5,
                            color: 'text.primary',
                            textDecoration: 'none',
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {disc.author}
                        </Typography>

                        <Chip
                          label={disc.rankTier}
                          size="small"
                          variant="outlined"
                          color={
                            disc.rankTier === 'Top Contributor'
                              ? 'warning'
                              : disc.rankTier === 'Senior Contributor'
                              ? 'success'
                              : disc.rankTier === 'Verified Tester'
                              ? 'secondary'
                              : 'default'
                          }
                          sx={{ fontSize: 11, fontWeight: 600 }}
                        />
                      </Stack>

                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Chip
                          icon={<BoltIcon sx={{ fontSize: 15 }} />}
                          label={`${disc.helpfulReactions} Helpful`}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontSize: 12,
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums',
                            borderColor: 'divider',
                          }}
                        />

                        <Chip
                          icon={<ChatBubbleOutlineIcon sx={{ fontSize: 15 }} />}
                          label={disc.comments}
                          size="small"
                          variant="outlined"
                          sx={{
                            fontSize: 12,
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums',
                            borderColor: 'divider',
                          }}
                        />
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
                  <EmojiEventsIcon sx={{ color: 'warning.main' }} />
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700 }}>
                    Top Contributors
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: 13 }}>
                  Ranked by verified benchmarks (+25 Rep), accepted fixes (+15 Rep), and community votes.
                </Typography>

                <Stack spacing={1.75} sx={{ mb: 3 }}>
                  {contributors.map((c, idx) => (
                    <Box
                      key={c.id ? `contrib-${c.id}` : `${c.name}-${c.rank || idx}`}
                      component={Link}
                      href={getUserProfileUrl(c.name)}
                      sx={{
                        display: 'block',
                        textDecoration: 'none',
                        p: 1.75,
                        borderRadius: 2,
                        bgcolor: 'background.neutral',
                        border: '1px solid',
                        borderColor: c.rank === 1 ? 'warning.main' : 'divider',
                        transition: 'border-color 0.2s ease, transform 0.2s ease',
                        '&:hover': {
                          borderColor: 'primary.main',
                          transform: 'translateX(2px)',
                        },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              minWidth: 26,
                              px: 0.75,
                              py: 0.2,
                              borderRadius: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: 11.5,
                              fontVariantNumeric: 'tabular-nums',
                              bgcolor: c.badgeColor,
                              color: '#FFFFFF !important',
                            }}
                          >
                            #{c.rank}
                          </Box>
                          <Typography variant="subtitle2" component="div" sx={{ fontWeight: 700, color: 'text.primary' }}>
                            {c.name}
                          </Typography>
                        </Stack>
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 700, color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}
                        >
                          {c.score.toLocaleString()} Rep
                        </Typography>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: 11.5 }}>
                          {c.rig || ''}
                        </Typography>
                        <Chip
                          label={c.rankTier}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: 10.5, fontWeight: 600, borderColor: 'divider' }}
                        />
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
                  sx={{ fontWeight: 600, textTransform: 'none', py: 1.2, whiteSpace: 'nowrap' }}
                >
                  {authenticated ? 'View Dashboard' : 'Create Account'}
                </Button>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 4. LATEST PC GAME CRACK STATUS & DRM WATCH */}
      <Container maxWidth="lg" sx={{ py: 8, contentVisibility: 'auto', containIntrinsicSize: 'auto 650px' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 4 }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <SecurityIcon color="warning" />
              <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
                PC Game Crack Status &amp; DRM Watch
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Latest 8 tracked PC releases with verified scene groups, bypass dates, protection windows, and Denuvo telemetry.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {[
              { id: 'all', label: 'All', color: 'primary' },
              { id: 'cracked', label: 'Cracked', color: 'success' },
              { id: 'uncracked', label: 'Uncracked', color: 'error' },
              { id: 'drm_free', label: 'DRM-Free', color: 'info' },
            ].map((tab) => (
              <Button
                key={tab.id}
                size="small"
                variant={crackFilter === tab.id ? 'contained' : 'outlined'}
                color={tab.color}
                onClick={() => setCrackFilter(tab.id)}
                sx={{ fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}
              >
                {tab.label}
              </Button>
            ))}
            <Button
              variant="text"
              endIcon={<ArrowForwardIcon />}
              component={Link}
              href="/cracks"
              sx={{ fontWeight: 600, textTransform: 'none', ml: 1, whiteSpace: 'nowrap' }}
            >
              Full Crack Tracker
            </Button>
          </Stack>
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden', bgcolor: 'background.paper', borderColor: 'divider' }}>
          <TableContainer
            component={Paper}
            elevation={0}
            role="region"
            aria-label="PC Game Crack Status and DRM Watch Table"
            tabIndex={0}
            sx={{ bgcolor: 'background.paper' }}
          >
            <Table sx={{ minWidth: 740 }}>
              <TableHead sx={{ bgcolor: 'background.neutral' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, minWidth: 240 }}>Game Title</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>DRM Protection</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Scene Group</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Crack Date / Window</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredCracks.map((row, index) => (
                  <TableRow key={row.id ? `crack-${row.id}` : `${row.title}-${index}`} hover>
                    <TableCell sx={{ fontWeight: 600, minWidth: 240 }}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          component="img"
                          src={row.coverUrl}
                          alt={row.title}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getSafeGameCover(null, row.slug || row.title);
                          }}
                          sx={{
                            width: 40,
                            minWidth: 40,
                            height: 54,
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
                        {row.slug ? (
                          <Link href={`/games/${row.slug}/crack-status`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {row.title}
                          </Link>
                        ) : (
                          row.title
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={row.statusRaw === 'drm_free' ? <CheckCircleIcon /> : row.statusRaw === 'cracked' ? <LockOpenIcon /> : <LockIcon />}
                        label={row.status}
                        color={row.statusColor}
                        size="small"
                        sx={{ fontWeight: 700, fontSize: 11.5 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.drm}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 600, fontSize: 11.5, borderColor: 'divider', bgcolor: 'background.neutral' }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: row.statusRaw === 'cracked' ? 'success.main' : 'text.secondary' }}>
                      {row.sceneGroup}
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.25}>
                        <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 12.5 }}>
                          {row.crackDate || (row.statusRaw === 'drm_free' ? 'Day 0 Release' : 'No Bypass')}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                          {row.windowLabel}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
                        <GameWatchlistButton
                          gameSlug={row.slug}
                          gameTitle={row.title}
                          variant="icon"
                          size="small"
                        />
                        {row.slug && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="info"
                            component={Link}
                            href={`/games/${row.slug}/crack-status`}
                            sx={{ textTransform: 'none', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}
                          >
                            Crack Report
                          </Button>
                        )}
                        <Button
                          size="small"
                          variant="contained"
                          component={Link}
                          href={`/games/${row.slug || 'elden-ring'}/can-i-run-it`}
                          sx={{ textTransform: 'none', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' }}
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
          <Box
            sx={{
              px: 2.5,
              py: 1.5,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.neutral',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block' }}>
                Showing {filteredCracks.length} of {cracksTotal || filteredCracks.length} tracked PC releases
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.25 }}>
                Informational only — GamerBase does not host or promote any download links or copyrighted files.
              </Typography>
            </Box>
            <Button
              size="small"
              variant="text"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
              component={Link}
              href="/cracks"
              sx={{ fontWeight: 700, textTransform: 'none', minHeight: 48, py: 1 }}
            >
              View Full Crack Tracker
            </Button>
          </Box>
        </Card>
      </Container>

      {/* 5. HARDWARE CALCULATORS PREVIEW */}
      <Box sx={{ bgcolor: 'background.neutral', py: 8, borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', contentVisibility: 'auto', containIntrinsicSize: 'auto 520px' }}>
        <Container maxWidth="lg">
          <Stack spacing={1} sx={{ mb: 4, textAlign: 'center' }}>
            <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
              Hardware Calculators
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 640, mx: 'auto' }}>
              Estimate CPU and GPU balance, PSU wattage headroom, and monitor cable bandwidth.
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
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  '&:hover': { borderColor: 'primary.main', boxShadow: 3 },
                }}
              >
                <CalculateIcon sx={{ fontSize: 36, color: 'primary.main', mb: 1.5 }} />
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  Bottleneck Calculator
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
                  Compares CPU and GPU pairing across 1080p, 1440p, and 4K to identify whether CPU or GPU limits performance.
                </Typography>



                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    component={Link}
        href="/calculators?tab=0"
                    sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap' }}
                  >
                    Open Bottleneck Calculator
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
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  '&:hover': { borderColor: 'primary.main', boxShadow: 3 },
                }}
              >
                <BoltIcon sx={{ fontSize: 36, color: 'primary.main', mb: 1.5 }} />
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  PSU Wattage Calculator
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
                  Estimates continuous system draw plus transient GPU power spikes and recommended ATX 3.0 headroom.
                </Typography>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="inherit"
                    component={Link}
                    href="/calculators?tab=1"
                    sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap', borderColor: 'divider' }}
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
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  '&:hover': { borderColor: 'primary.main', boxShadow: 3 },
                }}
              >
                <TvIcon sx={{ fontSize: 36, color: 'primary.main', mb: 1.5 }} />
                <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1 }}>
                  Display Bandwidth Calculator
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, lineHeight: 1.6 }}>
                  Calculates uncompressed and DSC data rates across HDMI 2.0/2.1 and DisplayPort 1.4/2.1 cables.
                </Typography>

                <Box sx={{ mt: 'auto' }}>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="inherit"
                    component={Link}
                    href="/calculators?tab=2"
                    sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap', borderColor: 'divider' }}
                  >
                    Check Display Bandwidth
                  </Button>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 6. RECENT BENCHMARKS */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} sx={{ mb: 4 }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <BarChartIcon color="primary" />
              <Typography variant="h4" component="h2" sx={{ fontWeight: 700 }}>
                Recent Benchmarks
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Average FPS and 1% low frame-pacing runs submitted by PC players.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            endIcon={<ArrowForwardIcon />}
            component={Link}
            href="/benchmarks"
            sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap', minHeight: 48, py: 1 }}
          >
            View &amp; Submit Benchmarks
          </Button>
        </Stack>

        <Grid container spacing={3}>
          {benchmarks.map((bench) => (
            <Grid item xs={12} md={4} key={bench.id || bench.game}>
              <Card variant="outlined" sx={{ p: 3, borderRadius: 2.5, bgcolor: 'background.paper', borderColor: 'divider' }}>
                <Typography variant="subtitle2" component="h3" sx={{ color: 'primary.main', fontWeight: 700, mb: 0.5 }}>
                  {bench.game}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
                  {bench.gpu} + {bench.cpu}
                </Typography>

                <Stack spacing={1.5} sx={{ mb: 2 }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>Average FPS</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main', fontVariantNumeric: 'tabular-nums' }}>{bench.avgFps} FPS</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>1% Low</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>{bench.lowFps} FPS</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>Frame Stability</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', fontVariantNumeric: 'tabular-nums' }}>{bench.stability}%</Typography>
                  </Stack>
                </Stack>

                <LinearProgress
                  variant="determinate"
                  value={bench.stability}
                  color="primary"
                  aria-label={`${bench.game} frame stability`}
                  sx={{ height: 6, borderRadius: 3 }}
                />
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* 7. ACCOUNT CTA BANNER */}
      {!authenticated && (
      <Container maxWidth="lg" sx={{ pb: 8 }}>
        <Card
          variant="outlined"
          sx={{
            p: { xs: 4, md: 5 },
            borderRadius: 2.5,
            bgcolor: 'background.paper',
            borderColor: 'divider',
            borderTop: '3px solid',
            borderTopColor: 'primary.main',
          }}
        >
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
                Save your PC specs and track your games
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 600 }}>
                Create a free account to save your hardware profile, compare compatibility across games, submit verified FPS benchmarks, and join community discussions.
              </Typography>
            </Grid>

            <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Stack spacing={1.5} direction={{ xs: 'column', sm: 'row', md: 'column' }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  component={Link}
                  href={authenticated ? paths.dashboard.root : paths.auth.signUp}
                  sx={{
                    fontWeight: 600,
                    py: 1.25,
                    px: 3,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {authenticated ? 'Go to Dashboard' : 'Create Free Account'}
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="large"
                  component={Link}
                  href={authenticated ? paths.community.root : paths.auth.signIn}
                  sx={{
                    fontWeight: 600,
                    py: 1.15,
                    px: 3,
                    whiteSpace: 'nowrap',
                    borderColor: 'divider',
                  }}
                >
                  {authenticated ? 'Browse Community' : 'Sign In'}
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>
      </Container>
      )}
    </Box>
  );
}
