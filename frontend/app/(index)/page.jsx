'use client';

import { useState } from 'react';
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
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Rating from '@mui/material/Rating';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';

import SpeedIcon from '@mui/icons-material/Speed';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import BarChartIcon from '@mui/icons-material/BarChart';
import ForumIcon from '@mui/icons-material/Forum';
import CalculateIcon from '@mui/icons-material/Calculate';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import SecurityIcon from '@mui/icons-material/Security';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import BoltIcon from '@mui/icons-material/Bolt';
import TvIcon from '@mui/icons-material/Tv';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import MilitaryTechIcon from '@mui/icons-material/MilitaryTech';

import { paths } from 'src/routes/paths';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';
import { AdSlot } from 'src/components/monetization/ad-slot';

// ----------------------------------------------------------------------

const FEATURED_GAMES = [
  {
    title: 'Cyberpunk 2077: Phantom Liberty',
    slug: 'cyberpunk-2077',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2m37.jpg',
    developer: 'CD PROJEKT RED',
    genre: 'Action RPG / Cyberpunk',
    metacritic: 89,
    userRating: 4.8,
    minGpu: 'GTX 1060 6GB',
    recGpu: 'RTX 2060 SUPER',
    tier: 'Demanding',
  },
  {
    title: 'Black Myth: Wukong',
    slug: 'black-myth-wukong',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co890v.jpg',
    developer: 'Game Science',
    genre: 'Action RPG / Souls-like',
    metacritic: 81,
    userRating: 4.7,
    minGpu: 'GTX 1060 6GB',
    recGpu: 'RTX 2060 / RX 5700 XT',
    tier: 'Extreme',
  },
  {
    title: 'Elden Ring: Shadow of the Erdtree',
    slug: 'elden-ring',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.jpg',
    developer: 'FromSoftware',
    genre: 'Open-World / Action RPG',
    metacritic: 95,
    userRating: 4.9,
    minGpu: 'GTX 1060 3GB',
    recGpu: 'RTX 3060 / RX 6600',
    tier: 'Moderate',
  },
  {
    title: "Baldur's Gate 3",
    slug: 'baldurs-gate-3',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.jpg',
    developer: 'Larian Studios',
    genre: 'Tactical RPG / D&D',
    metacritic: 96,
    userRating: 4.9,
    minGpu: 'GTX 970 4GB',
    recGpu: 'RTX 2060 Super 8GB',
    tier: 'Moderate',
  },
  {
    title: 'Dragon\'s Dogma 2',
    slug: 'dragons-dogma-2',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co6s8k.jpg',
    developer: 'Capcom',
    genre: 'Action RPG / Fantasy',
    metacritic: 86,
    userRating: 3.8,
    minGpu: 'GTX 1070 8GB',
    recGpu: 'RTX 2080 / RX 6700',
    tier: 'CPU Heavy',
  },
  {
    title: 'Ghost of Tsushima: Director\'s Cut',
    slug: 'ghost-of-tsushima',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_big/co215n.jpg',
    developer: 'Sucker Punch / Nixxes',
    genre: 'Open World / Samurai Action',
    metacritic: 88,
    userRating: 4.8,
    minGpu: 'GTX 960 4GB',
    recGpu: 'RTX 2060 / RX 5600 XT',
    tier: 'Well-Optimized',
  },
];

const LATEST_DISCUSSIONS = [
  {
    id: 1,
    title: 'RTX 4070 Ti Super vs RX 7900 XT: 1440p Frame Pacing and Ray Tracing in 2024',
    channel: 'Hardware Intelligence',
    author: 'FrameChaser',
    karma: 3420,
    rankTier: 'Silicon Master',
    rigProfile: 'RTX 4070 Ti S • 7800X3D',
    helpfulReactions: 184,
    comments: 47,
    timeAgo: '2 hours ago',
    tag: 'Frame Pacing',
    tagColor: 'primary',
  },
  {
    id: 2,
    title: 'DirectStorage Thread Fix: Eliminates 1% Low Dips and Stuttering in Heavy Cities',
    channel: 'Optimization Deck',
    author: 'RigArchitect',
    karma: 5120,
    rankTier: 'Rig Overlord',
    rigProfile: 'RTX 4080 • 14700K',
    helpfulReactions: 242,
    comments: 63,
    timeAgo: '4 hours ago',
    tag: 'Verified Solution',
    tagColor: 'success',
  },
  {
    id: 3,
    title: 'Black Myth: Wukong UE5 TSR vs DLSS 3.7 vs FSR 3.1 Benchmark Deep-Dive',
    channel: 'Telemetry Lab',
    author: 'PixelPacer',
    karma: 1890,
    rankTier: 'Benchmark Architect',
    rigProfile: 'RX 7900 XTX • 7950X3D',
    helpfulReactions: 318,
    comments: 89,
    timeAgo: '6 hours ago',
    tag: 'Benchmarking',
    tagColor: 'warning',
  },
  {
    id: 4,
    title: 'ATX 3.1 & 12V-2x6 Power Cable Guide: Mitigating Millisecond Voltage Excursions',
    channel: 'Build Rig Engineering',
    author: 'VoltMaster',
    karma: 8740,
    rankTier: 'Rig Overlord',
    rigProfile: 'RTX 4090 • 7800X3D',
    helpfulReactions: 156,
    comments: 34,
    timeAgo: '8 hours ago',
    tag: 'Electrical Safety',
    tagColor: 'secondary',
  },
];

const TOP_CONTRIBUTORS = [
  {
    rank: 1,
    name: 'VoltMaster',
    rankTier: 'Rig Overlord',
    score: 12450,
    benchmarksCount: 84,
    solutionsCount: 142,
    rig: 'RTX 4090 • 7800X3D • 64GB',
    badgeColor: '#F59E0B',
  },
  {
    rank: 2,
    name: 'RigArchitect',
    rankTier: 'Silicon Master',
    score: 8920,
    benchmarksCount: 56,
    solutionsCount: 98,
    rig: 'RTX 4080 • 14700K • 32GB',
    badgeColor: '#8B5CF6',
  },
  {
    rank: 3,
    name: 'FrameChaser',
    rankTier: 'Benchmark Architect',
    score: 4310,
    benchmarksCount: 38,
    solutionsCount: 64,
    rig: 'RTX 4070 Ti S • 7800X3D • 32GB',
    badgeColor: '#3B82F6',
  },
  {
    rank: 4,
    name: 'PixelPacer',
    rankTier: 'Telemetry Veteran',
    score: 2150,
    benchmarksCount: 24,
    solutionsCount: 41,
    rig: 'RX 7900 XTX • 7950X3D • 32GB',
    badgeColor: '#10B981',
  },
];

const CRACK_TRACKER_ITEMS = [
  {
    title: 'Cyberpunk 2077: Phantom Liberty',
    drm: 'DRM-Free / GOG',
    status: 'DRM-Free',
    sceneGroup: 'GOG',
    crackDate: '2023-09-26',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'Zero overhead (Clean native binaries)',
    statusColor: 'info',
  },
  {
    title: 'Elden Ring: Shadow of the Erdtree',
    drm: 'Steamworks + EAC',
    status: 'Cracked',
    sceneGroup: 'RUNE',
    crackDate: '2024-06-21',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'EAC offline bypass included',
    statusColor: 'success',
  },
  {
    title: 'Black Myth: Wukong',
    drm: 'Denuvo v18 + VMProtect',
    status: 'Uncracked',
    sceneGroup: 'None',
    crackDate: 'Pending',
    daysUntilCrack: 'Uncracked (Active)',
    performanceImpact: 'Heavy CPU virtualization instruction overhead',
    statusColor: 'error',
  },
  {
    title: 'Resident Evil 4 Remake',
    drm: 'Denuvo v17 (Removed)',
    status: 'Cracked',
    sceneGroup: 'EMPRESS',
    crackDate: '2023-05-14',
    daysUntilCrack: '51 Days',
    performanceImpact: 'Denuvo removed in patch 1.12 (+8% 1% low FPS)',
    statusColor: 'success',
  },
  {
    title: "Baldur's Gate 3",
    drm: 'DRM-Free / Steamworks',
    status: 'DRM-Free',
    sceneGroup: 'RUNE',
    crackDate: '2023-08-03',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'Zero overhead',
    statusColor: 'info',
  },
  {
    title: "Dragon's Dogma 2",
    drm: 'Denuvo v18 + VMProtect',
    status: 'Uncracked',
    sceneGroup: 'None',
    crackDate: 'Pending',
    daysUntilCrack: 'Uncracked (Active)',
    performanceImpact: 'Severe CPU stutters in NPC settlements',
    statusColor: 'error',
  },
];

const TELEMETRY_BENCHMARKS = [
  {
    game: 'Cyberpunk 2077 (1440p Ultra RT)',
    gpu: 'GeForce RTX 4080 Super',
    cpu: 'Ryzen 7 7800X3D',
    avgFps: 104,
    lowFps: 82,
    stability: 94,
  },
  {
    game: 'Black Myth: Wukong (1080p High)',
    gpu: 'GeForce RTX 4060 8GB',
    cpu: 'Core i5-13400F',
    avgFps: 76,
    lowFps: 58,
    stability: 88,
  },
  {
    game: 'Elden Ring: Erdtree (4K Max)',
    gpu: 'Radeon RX 7900 XTX',
    cpu: 'Ryzen 9 7950X3D',
    avgFps: 60,
    lowFps: 54,
    stability: 96,
  },
];

// ----------------------------------------------------------------------

export default function HomePage() {
  const [crackFilter, setCrackFilter] = useState('all');

  const filteredCracks = CRACK_TRACKER_ITEMS.filter((item) => {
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
                href={paths.auth.signUp}
                sx={{ fontWeight: 800, px: 3, py: 1.25, fontSize: 15, whiteSpace: 'nowrap' }}
              >
                Sign up Free
              </Button>
            </Stack>
          </Stack>

          {/* Instant Hardware Probe Bar */}
          <HardwareProbeBar />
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
            Explore 10,000+ Games
          </Button>
        </Stack>

        <Grid container spacing={3}>
          {FEATURED_GAMES.map((game) => (
            <Grid item xs={12} sm={6} md={4} key={game.slug}>
              <Card
                variant="outlined"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                  transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 8,
                    borderColor: 'primary.main',
                  },
                }}
              >
                <Box sx={{ position: 'relative', height: 200, bgcolor: 'grey.900' }}>
                  <Box
                    component="img"
                    src={game.coverUrl}
                    alt={game.title}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <Chip
                    label={game.tier}
                    size="small"
                    color={game.tier === 'Extreme' ? 'error' : game.tier === 'Demanding' ? 'warning' : 'primary'}
                    sx={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      fontWeight: 800,
                      fontSize: 11,
                      border: '1px solid rgba(255,255,255,0.4)',
                    }}
                  />
                  <Chip
                    label={`Metacritic: ${game.metacritic}`}
                    size="small"
                    sx={{
                      position: 'absolute',
                      bottom: 12,
                      left: 12,
                      fontWeight: 900,
                      bgcolor: 'rgba(10, 14, 23, 0.9)',
                      color: '#00F0FF',
                      border: '1.5px solid rgba(0, 240, 255, 0.6)',
                    }}
                  />
                </Box>

                <Box sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {game.genre} • {game.developer}
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, my: 0.5, lineHeight: 1.3 }}>
                    {game.title}
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <Rating value={game.userRating} precision={0.1} size="small" readOnly />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      {game.userRating}/5.0
                    </Typography>
                  </Stack>

                  <Box sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5, mb: 2 }}>
                    <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontWeight: 700 }}>
                      RECOMMENDED SPEC:
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                      {game.recGpu}
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 'auto', display: 'flex', gap: 1 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      size="small"
                      startIcon={<SpeedIcon />}
                      component={Link}
                      href={`/can-i-run-it?game=${game.slug}`}
                      sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap' }}
                    >
                      Can I Run It?
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      component={Link}
                      href={`/games/${game.slug}`}
                      sx={{ fontWeight: 700, textTransform: 'none', whiteSpace: 'nowrap' }}
                    >
                      Details & Intel
                    </Button>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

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
                {LATEST_DISCUSSIONS.map((disc) => (
                  <Card
                    key={disc.id}
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      bgcolor: 'background.paper',
                      borderColor: 'divider',
                      transition: 'border-color 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }} flexWrap="wrap" gap={1}>
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Chip
                          label={disc.channel}
                          size="small"
                          color={disc.tagColor}
                          sx={{ fontWeight: 800, fontSize: 11 }}
                        />
                        <Chip
                          label={disc.tag}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: 10, borderColor: 'divider' }}
                        />
                      </Stack>

                      {/* Rig Badge */}
                      <Chip
                        icon={<SpeedIcon sx={{ fontSize: 14 }} />}
                        label={disc.rigProfile}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: 10,
                          fontFamily: 'monospace',
                          bgcolor: 'background.neutral',
                          color: 'text.primary',
                          border: '1px solid rgba(0, 240, 255, 0.3)',
                        }}
                      />
                    </Stack>

                    <Typography
                      variant="h6"
                      component={Link}
                      href="/community"
                      sx={{
                        fontWeight: 800,
                        color: 'text.primary',
                        textDecoration: 'none',
                        mb: 2,
                        fontSize: { xs: 15, sm: 17 },
                        lineHeight: 1.35,
                        '&:hover': { color: 'primary.main' },
                      }}
                    >
                      {disc.title}
                    </Typography>

                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar sx={{ width: 24, height: 24, fontSize: 11, bgcolor: 'primary.dark' }}>
                          {disc.author.charAt(0)}
                        </Avatar>
                        <Typography variant="caption" sx={{ fontWeight: 800 }}>
                          {disc.author}
                        </Typography>
                        <Chip
                          label={disc.rankTier}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: 9,
                            fontWeight: 800,
                            bgcolor: 'rgba(0, 240, 255, 0.1)',
                            color: '#00F0FF',
                            border: '1px solid rgba(0, 240, 255, 0.3)',
                          }}
                        />
                      </Stack>

                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Chip
                          icon={<BoltIcon sx={{ fontSize: 14, color: '#00F0FF' }} />}
                          label={`+${disc.helpfulReactions} Useful`}
                          size="small"
                          sx={{ fontWeight: 800, fontSize: 11, bgcolor: 'background.neutral' }}
                        />
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <ChatBubbleOutlineIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                            {disc.comments}
                          </Typography>
                        </Stack>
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
                  {TOP_CONTRIBUTORS.map((c) => (
                    <Box
                      key={c.name}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'background.neutral',
                        border: '1px solid',
                        borderColor: c.rank === 1 ? 'rgba(245, 158, 11, 0.4)' : 'divider',
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            label={`#${c.rank}`}
                            size="small"
                            sx={{
                              height: 20,
                              fontWeight: 900,
                              fontSize: 11,
                              bgcolor: c.badgeColor,
                              color: '#fff',
                            }}
                          />
                          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                            {c.name}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ fontWeight: 900, color: 'primary.main' }}>
                          {c.score.toLocaleString()} Rep
                        </Typography>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: 11 }}>
                          {c.rig}
                        </Typography>
                        <Chip
                          label={c.rankTier}
                          size="small"
                          sx={{ height: 16, fontSize: 9, fontWeight: 800 }}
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
                  href={paths.auth.signUp}
                  sx={{ fontWeight: 800, textTransform: 'none', py: 1.25, whiteSpace: 'nowrap' }}
                >
                  Join & Climb Rig Ranks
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
                {filteredCracks.map((row) => (
                  <TableRow key={row.title} hover>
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
                      <Button
                        size="small"
                        variant="outlined"
                        component={Link}
                        href="/can-i-run-it"
                        sx={{ textTransform: 'none', fontWeight: 800, fontSize: 12, whiteSpace: 'nowrap' }}
                      >
                        Check Rig
                      </Button>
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
          {TELEMETRY_BENCHMARKS.map((bench) => (
            <Grid item xs={12} md={4} key={bench.game}>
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
                  href={paths.auth.signUp}
                  sx={{
                    fontWeight: 900,
                    fontSize: 16,
                    py: 1.5,
                    px: 4,
                    whiteSpace: 'nowrap',
                    boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)',
                  }}
                >
                  Sign up Free
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  component={Link}
                  href={paths.auth.signIn}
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
                  Sign in to Account
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Card>
      </Container>
    </Box>
  );
}
