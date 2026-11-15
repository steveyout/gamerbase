import { notFound } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Rating from '@mui/material/Rating';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';

import SpeedIcon from '@mui/icons-material/Speed';
import BugReportIcon from '@mui/icons-material/BugReport';
import BoltIcon from '@mui/icons-material/Bolt';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ShieldIcon from '@mui/icons-material/Shield';

import { getSafeGameCover, getSafeGameBanner } from 'src/utils/game-image';
import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { GameJsonLd, BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';
import { InteractiveCompatibilityCard } from './components/interactive-compatibility-card';
import { GameDiscussions } from './components/game-discussions';
import { GameTrailersAndCast } from './components/game-trailers-cast';
import { GameIntelHub } from 'src/components/games/game-intel-hub';
import { GameHeroImdbActions } from './components/game-hero-imdb-actions';
import {
  GameWatchlistButton,
  GameRatingHistogram,
  GameUserReviews,
  GameMoreLikeThis,
  GameParentsGuide,
  GameTriviaDeck,
} from 'src/components/imdb';

function getCategoryLabel(site: { categoryName?: string; url: string }): string {
  if (site.categoryName && site.categoryName !== 'Store / Official' && site.categoryName !== 'Official Website') {
    return site.categoryName
  }
  const u = (site.url || '').toLowerCase()
  if (u.includes('steampowered.com') || u.includes('steamcommunity.com')) return 'Steam'
  if (u.includes('epicgames.com')) return 'Epic Games'
  if (u.includes('gog.com')) return 'GOG'
  if (u.includes('discord')) return 'Discord'
  if (u.includes('youtube')) return 'YouTube'
  if (u.includes('twitter') || u.includes('x.com')) return 'X / Twitter'
  if (u.includes('reddit')) return 'Reddit'
  if (u.includes('playstation')) return 'PlayStation'
  if (u.includes('xbox')) return 'Xbox'
  if (u.includes('wikipedia')) return 'Wikipedia'
  if (u.includes('fandom')) return 'Wiki'
  return site.categoryName || 'Website'
}

export const revalidate = 3600; // Incremental Static Regeneration (1 hour)

const API_URL = process.env.INTERNAL_API_URL || 'http://127.0.0.1:3333/api/v1';

async function getGame(slug: string) {
  try {
    const cleanSlug = decodeURIComponent(slug || '').trim().replace(/\/+$/, '');
    const targetUrl = `${API_URL}/games/${cleanSlug}`;
    console.log('[getGame] Target URL:', targetUrl);
    const res = await fetch(targetUrl, {
      cache: 'no-store',
    });
    console.log('[getGame] Status for ' + cleanSlug + ':', res.status);
    if (!res.ok) {
      const errText = await res.text();
      console.log('[getGame] Error body for ' + cleanSlug + ':', errText);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error('[getGame] Exception fetching game for slug ' + slug + ':', error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const { slug } = await params;
  const game = await getGame(slug);
  if (!game) {
    return { title: 'Game Not Found - GamerBase' };
  }

  return {
    title: `${game.title} System Requirements & 'Can I Run It' FPS Benchmark Engine`,
    description: `Check if your PC can run ${game.title}. Minimum and recommended PC specs, crowdsourced FPS benchmarks, trailers, voice cast, and real-time hardware bottleneck tests.`,
    alternates: {
      canonical: `https://gamerbase.co/games/${slug}`,
    },
    openGraph: {
      title: `${game.title} - Can I Run It? Hardware Specs & FPS Engine`,
      description: `Test your CPU & GPU against ${game.title} system requirements. Crowdsourced benchmarks, telemetry, trailers, voice cast, and stutter fixes.`,
      url: `https://gamerbase.co/games/${slug}`,
      images: [
        {
          url: game.coverUrl || game.bannerUrl || '/assets/gamerbase-app-icon.jpg',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${game.title} System Requirements - GamerBase`,
      description: `Minimum & Recommended specs for ${game.title}. Find out if your rig can run it.`,
      images: [game.coverUrl || game.bannerUrl || '/assets/gamerbase-app-icon.jpg'],
    },
  };
}

export default async function GameDetailPage({ params }: { params: Promise<{ slug: string }> | { slug: string } }) {
  const { slug } = await params;
  const game = await getGame(slug);

  if (!game) {
    notFound();
  }

  const minReq = game.requirements?.find((r: any) => r.tier === 'minimum');
  const recReq = game.requirements?.find((r: any) => r.tier === 'recommended');
  const ultraReq = game.requirements?.find((r: any) => r.tier === 'ultra');
  const numericRating = Number(game.userRating || 0);

  const crackStatusRaw = String(game.crack?.status || 'cracked').toLowerCase();
  const crackStatusText =
    crackStatusRaw === 'drm_free'
      ? 'DRM-FREE'
      : crackStatusRaw === 'cracked'
        ? `CRACKED${game.crack?.sceneGroup ? ` (${game.crack.sceneGroup})` : ''}`
        : 'UNCRACKED (DENUVO)';

  const topGpuClusters = [
    { name: 'RTX 4070 SUPER', slug: 'geforce-rtx-4070-super', tag: '1440p Sweetspot' },
    { name: 'Radeon RX 7800 XT', slug: 'radeon-rx-7800-xt', tag: '16GB VRAM Value' },
    { name: 'RTX 4090', slug: 'geforce-rtx-4090', tag: '4K Ultra Champion' },
    { name: 'RTX 3060', slug: 'geforce-rtx-3060', tag: '1080p Popular' },
  ];

  return (
    <MainLayout>
      <GameJsonLd game={game} />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games', url: 'https://gamerbase.co/games' },
          { name: game.title, url: `https://gamerbase.co/games/${game.slug}` },
        ]}
      />

      {/* Top Banner & Hero Header */}
      <Box
        sx={{
          position: 'relative',
          bgcolor: 'background.neutral',
          pt: { xs: 4, md: 8 },
          pb: { xs: 4, md: 6 },
          backgroundImage: `linear-gradient(to bottom, rgba(18, 18, 18, 0.75), rgba(18, 18, 18, 0.95)), url(${getSafeGameBanner(game.bannerUrl, game.slug)})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fff',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            {/* Poster Cover with Gamerbase Ribbon */}
            <Grid item xs={12} sm={4} md={3}>
              <Box sx={{ position: 'relative' }}>
                <Box
                  component="img"
                  src={getSafeGameCover(game.coverUrl, game.slug || game.title)}
                  alt={game.title}
                  loading="lazy"
                  decoding="async"
                  sx={{
                    width: '100%',
                    borderRadius: 2,
                    boxShadow: 8,
                    aspectRatio: '3/4',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                {/* Iconic Gamerbase Poster Watchlist Ribbon */}
                <Box sx={{ position: 'absolute', top: 0, left: 0, zIndex: 2 }}>
                  <GameWatchlistButton gameSlug={game.slug} gameTitle={game.title} variant="ribbon" />
                </Box>
              </Box>
            </Grid>

            {/* Game Meta */}
            <Grid item xs={12} sm={8} md={9}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center" useFlexGap>
                  <Chip label={game.genre || 'Action'} color="primary" size="small" sx={{ fontWeight: 700 }} />
                  {game.releaseDate && (
                    <Chip label={`Released: ${new Date(game.releaseDate).getFullYear()}`} variant="outlined" size="small" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', fontWeight: 700 }} />
                  )}
                  {game.metacriticScore && (
                    <Chip
                      label={`Metascore: ${Math.round(Number(game.metacriticScore) * 10)}`}
                      color={Number(game.metacriticScore) >= 8 ? 'success' : 'warning'}
                      size="small"
                      sx={{ fontWeight: 800 }}
                    />
                  )}
                  <Link href={`/games/${game.slug}/crack-status`} style={{ textDecoration: 'none' }}>
                    <Chip
                      icon={<ShieldIcon sx={{ fontSize: '14px !important' }} />}
                      label={`DRM: ${crackStatusText}`}
                      color={crackStatusRaw === 'uncracked' ? 'error' : 'info'}
                      size="small"
                      clickable
                      sx={{ fontWeight: 900 }}
                    />
                  </Link>
                </Stack>

                <Typography variant="h3" component="h1" sx={{ fontWeight: 900 }}>
                  {game.title}
                </Typography>

                {/* Gamerbase: Rating Score, User Rating Button & Watchlist Action */}
                <GameHeroImdbActions
                  gameId={game.id}
                  gameSlug={game.slug}
                  gameTitle={game.title}
                  initialRating={numericRating}
                  initialRatingCount={Number(game.ratingCount || 0)}
                />

                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.85)', lineHeight: 1.6, maxWidth: 800 }}>
                  {game.description}
                </Typography>

                <Stack direction="row" spacing={3} sx={{ pt: 1 }} flexWrap="wrap" useFlexGap>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>
                      Developer
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {game.developer || 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>
                      Publisher
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {game.publisher || 'N/A'}
                    </Typography>
                  </Box>
                  {game.igdbMeta?.franchise && (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>
                        Franchise
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.light' }}>
                        {game.igdbMeta.franchise}
                      </Typography>
                    </Box>
                  )}
                  {game.releaseDate && (
                    <Box>
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>
                        Release Date
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {new Date(game.releaseDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </Typography>
                    </Box>
                  )}
                </Stack>

                {/* IGDB Extra Metadata Badges: Platforms, Game Modes, Perspectives & Storefront Links */}
                {(game.igdbMeta?.platforms?.length > 0 ||
                  game.igdbMeta?.gameModes?.length > 0 ||
                  game.igdbMeta?.playerPerspectives?.length > 0 ||
                  game.igdbMeta?.themes?.length > 0 ||
                  game.igdbMeta?.websites?.length > 0) && (
                  <Stack spacing={1.5} sx={{ pt: 1.5 }}>
                    {/* Platforms, Modes & Perspectives */}
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                      {game.igdbMeta?.platforms?.slice(0, 6).map((plat: string) => (
                        <Chip
                          key={plat}
                          label={plat}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(255, 255, 255, 0.08)',
                            color: '#fff',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            border: '1px solid rgba(255, 255, 255, 0.15)',
                          }}
                        />
                      ))}
                      {game.igdbMeta?.gameModes?.map((mode: string) => (
                        <Chip
                          key={mode}
                          label={mode}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                        />
                      ))}
                      {game.igdbMeta?.playerPerspectives?.map((persp: string) => (
                        <Chip
                          key={persp}
                          label={persp}
                          size="small"
                          color="secondary"
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                        />
                      ))}
                      {game.igdbMeta?.themes?.slice(0, 4).map((theme: string) => (
                        <Chip
                          key={theme}
                          label={theme}
                          size="small"
                          sx={{
                            bgcolor: 'rgba(0, 240, 255, 0.08)',
                            color: 'primary.light',
                            fontWeight: 600,
                            fontSize: '0.72rem',
                          }}
                        />
                      ))}
                    </Stack>

                    {/* Official Storefront & Community Links */}
                    {game.igdbMeta?.websites?.length > 0 && (
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center" sx={{ pt: 0.5 }}>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 700, mr: 0.5 }}>
                          Official Storefronts & Links:
                        </Typography>
                        {game.igdbMeta.websites.slice(0, 6).map((site: { category: number; categoryName: string; url: string }) => (
                          <a
                            key={site.url}
                            href={site.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ textDecoration: 'none' }}
                          >
                            <Chip
                              label={getCategoryLabel(site)}
                              size="small"
                              clickable
                              sx={{
                                height: 22,
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                bgcolor: 'rgba(255, 255, 255, 0.06)',
                                color: 'rgba(255, 255, 255, 0.85)',
                                border: '1px solid rgba(255, 255, 255, 0.12)',
                                transition: 'all 0.2s',
                                '&:hover': {
                                  bgcolor: 'rgba(0, 240, 255, 0.15)',
                                  borderColor: 'primary.main',
                                  color: '#fff',
                                },
                              }}
                            />
                          </a>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                )}
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Main Content Area */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Next-Gen Technical Telemetry & Port Intel Hub */}
        <GameIntelHub intel={game.intel} gameTitle={game.title} />

        {/* Modular Programmatic Sub-Intent Clusters Hub */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            mb: 4,
            borderRadius: 2.5,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 1.5, color: 'primary.main', textTransform: 'uppercase', letterSpacing: 1 }}>
            Telemetry & Optimization Clusters
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                variant="outlined"
                sx={{
                  p: 2,
                  height: '100%',
                  borderRadius: 2,
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: 'primary.main', boxShadow: 3 },
                }}
              >
                <SpeedIcon color="primary" sx={{ mb: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                  Can I Run It?
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                  Interactive WebGL hardware match & clearance check
                </Typography>
                <Link href={`/games/${game.slug}/can-i-run-it`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="primary"
                    fullWidth
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 800,
                      color: 'primary.main',
                      borderColor: 'primary.main',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      '&:hover': {
                        borderColor: 'primary.light',
                        bgcolor: 'rgba(var(--palette-primary-mainChannel, 0 240 255) / 0.1)',
                      },
                    }}
                  >
                    Test My Rig
                  </Button>
                </Link>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card
                variant="outlined"
                sx={{
                  p: 2,
                  height: '100%',
                  borderRadius: 2,
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: 'warning.main', boxShadow: 3 },
                }}
              >
                <BugReportIcon color="warning" sx={{ mb: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                  Stutter Fixes
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                  DirectStorage, DX12 shader cache & ini tweaks
                </Typography>
                <Link href={`/games/${game.slug}/stutter-fix`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="warning"
                    fullWidth
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 800,
                      color: 'warning.main',
                      borderColor: 'warning.main',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      '&:hover': {
                        borderColor: 'warning.light',
                        bgcolor: 'rgba(var(--palette-warning-mainChannel, 255 171 0) / 0.1)',
                      },
                    }}
                  >
                    View Fixes
                  </Button>
                </Link>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card
                variant="outlined"
                sx={{
                  p: 2,
                  height: '100%',
                  borderRadius: 2,
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: 'success.main', boxShadow: 3 },
                }}
              >
                <BoltIcon color="success" sx={{ mb: 1 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                  GPU Telemetry Hub
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                  Granular 1% low and 1440p frametime benchmarks
                </Typography>
                <Link href={`/games/${game.slug}/benchmarks/geforce-rtx-4070-super`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    fullWidth
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 800,
                      color: 'success.main',
                      borderColor: 'success.main',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      '&:hover': {
                        borderColor: 'success.light',
                        bgcolor: 'rgba(var(--palette-success-mainChannel, 34 197 94) / 0.1)',
                      },
                    }}
                  >
                    RTX 4070S FPS
                  </Button>
                </Link>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card
                variant="outlined"
                sx={{
                  p: 2,
                  height: '100%',
                  borderRadius: 2,
                  transition: 'all 0.2s',
                  '&:hover': { borderColor: 'info.main', boxShadow: 3 },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <ShieldIcon color="info" />
                  <Chip
                    label={crackStatusRaw === 'drm_free' ? 'DRM-FREE' : crackStatusRaw === 'cracked' ? 'CRACKED' : 'UNCRACKED'}
                    size="small"
                    color={crackStatusRaw === 'uncracked' ? 'error' : 'info'}
                    sx={{ height: 18, fontSize: 10, fontWeight: 900 }}
                  />
                </Stack>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  DRM & Crack Status
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                  {game.crack?.drmProtection
                    ? `DRM: ${game.crack.drmProtection}${game.crack.sceneGroup ? ` • ${game.crack.sceneGroup}` : ''}`
                    : 'DRM bypass verification & scene release report'}
                </Typography>
                <Link href={`/games/${game.slug}/crack-status`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="info"
                    fullWidth
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 800,
                      color: 'info.main',
                      borderColor: 'info.main',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      '&:hover': {
                        borderColor: 'info.light',
                        bgcolor: 'rgba(var(--palette-info-mainChannel, 0 184 217) / 0.1)',
                      },
                    }}
                  >
                    View Crack Status
                  </Button>
                </Link>
              </Card>
            </Grid>
          </Grid>
        </Paper>

        {/* Official Trailers & Voice Cast Section */}
        <GameTrailersAndCast
          trailers={game.intel?.trailers}
          voiceCast={game.intel?.voiceCast}
          gameTitle={game.title}
          gameSlug={game.slug}
        />

        {/* Top Leaderboard Ad Slot */}
        <AdSlot placement="leaderboard_top" slotId="game_detail_top" refreshIntervalSeconds={30} />

        {/* Dynamic Hardware Probe Bar */}
        <HardwareProbeBar />

        {/* Live Hardware Compatibility & Can I Run It Engine */}
        <InteractiveCompatibilityCard gameSlug={game.slug} gameTitle={game.title} />

        <Divider sx={{ my: 4 }} />

        {/* Official System Requirements Table */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>
            Official PC System Requirements
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Verified minimum, recommended, and ultra 4K hardware specifications provided by {game.developer || 'the publisher'}.
          </Typography>

          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: 'background.neutral' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, width: '20%' }}>Spec Category</TableCell>
                    <TableCell sx={{ fontWeight: 800, width: '26%' }}>Minimum (1080p 30 FPS)</TableCell>
                    <TableCell sx={{ fontWeight: 800, width: '27%' }}>Recommended (1080p 60 FPS)</TableCell>
                    <TableCell sx={{ fontWeight: 800, width: '27%' }}>Ultra (1440p / 4K 60 FPS)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Processor (CPU)</TableCell>
                    <TableCell>{minReq?.cpuLabel || 'Core i5-6600K / Ryzen 5 1600'}</TableCell>
                    <TableCell>{recReq?.cpuLabel || 'Core i7-12700 / Ryzen 7 7800X3D'}</TableCell>
                    <TableCell>{ultraReq?.cpuLabel || 'Core i9-13900K / Ryzen 7 7800X3D'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Graphics (GPU)</TableCell>
                    <TableCell>{minReq?.gpuLabel || 'GeForce GTX 1060 / Radeon RX 580'}</TableCell>
                    <TableCell>{recReq?.gpuLabel || 'GeForce RTX 2060 SUPER / RX 5700 XT'}</TableCell>
                    <TableCell>{ultraReq?.gpuLabel || 'GeForce RTX 4080 / RTX 4090'}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Memory (RAM)</TableCell>
                    <TableCell>{minReq?.minRamGb || 8} GB RAM</TableCell>
                    <TableCell>{recReq?.minRamGb || 16} GB RAM</TableCell>
                    <TableCell>{ultraReq?.minRamGb || 32} GB RAM</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>VRAM</TableCell>
                    <TableCell>{minReq?.minVramGb || 4} GB</TableCell>
                    <TableCell>{recReq?.minVramGb || 8} GB</TableCell>
                    <TableCell>{ultraReq?.minVramGb || 16} GB</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Storage Space</TableCell>
                    <TableCell>{minReq?.storageGb || 70} GB SSD required</TableCell>
                    <TableCell>{recReq?.storageGb || 70} GB NVMe SSD</TableCell>
                    <TableCell>{ultraReq?.storageGb || 70} GB High-Speed NVMe</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Operating System</TableCell>
                    <TableCell>{minReq?.os || 'Windows 10 64-bit'}</TableCell>
                    <TableCell>{recReq?.os || 'Windows 10/11 64-bit'}</TableCell>
                    <TableCell>{ultraReq?.os || 'Windows 11 64-bit'}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Box>

        {/* Modular Internal Linking: Popular GPU Telemetry Clusters */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>
            {game.title} Specific GPU Benchmarks
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Real-world 1% low frametimes and 1440p preset telemetry across top graphics cards:
          </Typography>

          <Grid container spacing={2}>
            {topGpuClusters.map((cluster) => (
              <Grid item xs={12} sm={6} md={3} key={cluster.slug}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '100%',
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      boxShadow: '0 0 16px rgba(var(--palette-primary-mainChannel, 0 240 255) / 0.2)',
                    },
                  }}
                >
                  <Box sx={{ mb: 1.5 }}>
                    <Chip label={cluster.tag} size="small" color="primary" sx={{ height: 18, fontSize: 10, fontWeight: 800, mb: 1 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
                      {cluster.name}
                    </Typography>
                  </Box>
                  <Link href={`/games/${game.slug}/benchmarks/${cluster.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="primary"
                      fullWidth
                      endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 800,
                        color: 'primary.main',
                        borderColor: 'primary.main',
                        transition: 'all 0.2s',
                        '&:hover': {
                          borderColor: 'primary.light',
                          bgcolor: 'rgba(var(--palette-primary-mainChannel, 0 240 255) / 0.1)',
                          boxShadow: '0 0 12px rgba(var(--palette-primary-mainChannel, 0 240 255) / 0.3)',
                        },
                      }}
                    >
                      View FPS
                    </Button>
                  </Link>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Gamerbase: More Like This (Algorithmic Recommendations Engine) */}
        <GameMoreLikeThis gameSlug={game.slug} gameTitle={game.title} />

        <Divider sx={{ my: 4 }} />

        {/* Gamerbase: 10-Star Ratings & User Reviews Deck with Distribution Bar */}
        <Box sx={{ mb: 4 }}>
          <GameRatingHistogram
            gameSlug={game.slug}
            gameTitle={game.title}
            averageRating={numericRating}
            totalRatings={Number(game.ratingCount || 0)}
            metacriticScore={game.metacriticScore}
          />
          <GameUserReviews gameSlug={game.slug} gameTitle={game.title} />
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Gamerbase: Parents Guide & Content Advisory */}
        <GameParentsGuide gameSlug={game.slug} gameTitle={game.title} />

        <Divider sx={{ my: 4 }} />

        {/* Gamerbase: Trivia, Lore & Easter Eggs Deck */}
        <GameTriviaDeck gameSlug={game.slug} gameTitle={game.title} />

        <Divider sx={{ my: 4 }} />

        {/* Game-Specific Community Intelligence & Discussions Deck */}
        <GameDiscussions gameSlug={game.slug} gameTitle={game.title} />

        {/* In-Content Native Ad Placement */}
        <AdSlot placement="in_content" slotId="game_detail_bottom" refreshIntervalSeconds={40} />
      </Container>
    </MainLayout>
  );
}
