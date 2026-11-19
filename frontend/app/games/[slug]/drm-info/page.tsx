import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';

import ShieldIcon from '@mui/icons-material/Shield';
import LockIcon from '@mui/icons-material/Lock';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SpeedIcon from '@mui/icons-material/Speed';
import ForumIcon from '@mui/icons-material/Forum';
import SecurityIcon from '@mui/icons-material/Security';

import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { BreadcrumbJsonLd, GameJsonLd } from 'src/components/seo/schema-markup';
import { GameDiscussions } from '../components/game-discussions';
import { getGamePlatformInfo, formatDrmBadge } from 'src/utils/game-platform';

export const revalidate = 3600;

const API_URL = process.env.INTERNAL_API_URL || 'http://127.0.0.1:3333/api/v1';

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

async function getGameDrmData(slug: string) {
  try {
    const cleanSlug = decodeURIComponent(slug || '').trim().replace(/\/+$/, '');
    const res = await fetch(`${API_URL}/games/${cleanSlug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const game = await getGameDrmData(slug);

  if (!game) {
    return { title: 'Game DRM Info Not Found - GamerBase' };
  }

  const platformInfo = getGamePlatformInfo(game);
  const canonicalUrl = `https://gamerbase.co/games/${slug}/drm-info`;

  if (!platformInfo.isPc) {
    return {
      title: `${game.title} — Platform Availability (${platformInfo.platformLabel}) | GamerBase`,
      description: `${game.title} is released on ${platformInfo.platformLabel} without a native Windows PC version. PC DRM and anti-cheat compatibility tracking do not apply.`,
      alternates: { canonical: canonicalUrl },
    };
  }

  const badge = formatDrmBadge(game.crack);

  return {
    title: `${game.title} DRM & Anti-Cheat Compatibility (${badge.shortLabel}) | GamerBase`,
    description: `Official DRM layer (${game.crack?.drmProtection || 'audit pending'}), anti-cheat requirements, offline mode support, and Linux Proton status for ${game.title} on PC.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${game.title} DRM, Anti-Cheat & Offline Compatibility Report`,
      description: `Check PC DRM protection, kernel anti-cheat status, SteamOS Proton rating, and frame-pacing notes for ${game.title}.`,
      url: canonicalUrl,
      images: [
        {
          url: game.coverUrl || game.bannerUrl || '/assets/gamerbase-app-icon.jpg',
        },
      ],
    },
  };
}

export default async function GameDrmInfoPage({ params }: Props) {
  const { slug } = await params;
  const game = await getGameDrmData(slug);

  if (!game) {
    notFound();
  }

  const platformInfo = getGamePlatformInfo(game);

  if (!platformInfo.isPc) {
    return (
      <MainLayout>
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', url: 'https://gamerbase.co' },
            { name: 'Games', url: 'https://gamerbase.co/games' },
            { name: game.title, url: `https://gamerbase.co/games/${game.slug}` },
            { name: 'Platform Availability', url: `https://gamerbase.co/games/${game.slug}/drm-info` },
          ]}
        />
        <GameJsonLd game={game} />
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 2.5 }}>
            <Chip
              label={`CONSOLE RELEASE • ${platformInfo.platformLabel.toUpperCase()}`}
              color="info"
              size="small"
              sx={{ fontWeight: 800, mb: 1.5 }}
            />
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
              PC DRM &amp; Anti-Cheat Not Applicable
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3, maxWidth: 680 }}>
              {game.title} is a {platformInfo.platformLabel} release without a native Windows PC version. PC storefront DRM wrappers, kernel anti-cheat systems, and PC Linux Proton compatibility notes do not apply.
            </Typography>
            <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none' }}>
              <Button variant="contained" startIcon={<ArrowBackIcon />} sx={{ fontWeight: 800, textTransform: 'none' }}>
                Back to {game.title} Overview
              </Button>
            </Link>
          </Paper>
        </Container>
      </MainLayout>
    );
  }

  const drmRecord = game.crack || null;
  const drmBadge = formatDrmBadge(drmRecord);
  const isDrmFree = drmBadge.status === 'drm_free';
  const isDenuvo = drmBadge.status === 'denuvo';
  const isOfflineReady = isDrmFree || drmBadge.status === 'standard';

  const statusBadge = isDrmFree
    ? {
        label: 'DRM-FREE (NO ONLINE ACTIVATION)',
        color: 'info' as const,
        hex: '#00B8D9',
        icon: <VerifiedUserIcon sx={{ fontSize: 20 }} />,
      }
    : isDenuvo
      ? {
          label: 'DENUVO ANTI-TAMPER PROTECTED',
          color: 'warning' as const,
          hex: '#FFAB00',
          icon: <LockIcon sx={{ fontSize: 20 }} />,
        }
      : drmBadge.status === 'restricted'
        ? {
            label: `PROTECTED (${drmBadge.shortLabel.toUpperCase()})`,
            color: 'warning' as const,
            hex: '#FFAB00',
            icon: <LockIcon sx={{ fontSize: 20 }} />,
          }
        : drmBadge.status === 'standard'
          ? {
              label: drmBadge.shortLabel.toUpperCase(),
              color: 'success' as const,
              hex: '#22C55E',
              icon: <ShieldIcon sx={{ fontSize: 20 }} />,
            }
          : {
              label: 'PENDING DRM AUDIT',
              color: 'default' as const,
              hex: '#919EAB',
              icon: <ShieldIcon sx={{ fontSize: 20 }} />,
            };

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.co' },
    { name: 'Games', url: 'https://gamerbase.co/games' },
    { name: game.title, url: `https://gamerbase.co/games/${game.slug}` },
    { name: 'DRM & Anti-Cheat', url: `https://gamerbase.co/games/${game.slug}/drm-info` },
  ];

  return (
    <MainLayout>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <GameJsonLd game={game} />

      {/* Hero Header */}
      <Box
        sx={{
          position: 'relative',
          bgcolor: 'background.neutral',
          py: { xs: 4, md: 6 },
          backgroundImage: game.bannerUrl
            ? `linear-gradient(to bottom, rgba(14, 17, 23, 0.84), rgba(14, 17, 23, 0.97)), url(${game.bannerUrl})`
            : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fff',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Container maxWidth="lg">
          {/* Breadcrumbs */}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2.5 }}>
            <Link href="/" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: 13 }}>
              Home
            </Link>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
              /
            </Typography>
            <Link href="/games" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: 13 }}>
              Games
            </Link>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
              /
            </Typography>
            <Link
              href={`/games/${game.slug}`}
              style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: 13, fontWeight: 700 }}
            >
              {game.title}
            </Link>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
              /
            </Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>
              DRM &amp; Anti-Cheat
            </Typography>
          </Stack>

          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} sm={3} md={2.5}>
              <Box
                component="img"
                src={game.coverUrl || '/assets/placeholder-cover.jpg'}
                alt={game.title}
                sx={{
                  width: '100%',
                  maxWidth: 220,
                  borderRadius: 2.5,
                  boxShadow: 4,
                  aspectRatio: '3/4',
                  objectFit: 'cover',
                  border: `2px solid ${statusBadge.hex}`,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={9} md={9.5}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Chip
                    icon={statusBadge.icon}
                    label={statusBadge.label}
                    color={statusBadge.color}
                    sx={{
                      fontWeight: 800,
                      letterSpacing: 0.6,
                      px: 1,
                      height: 34,
                      fontSize: '0.82rem',
                    }}
                  />
                  <Chip
                    icon={<ShieldIcon sx={{ fontSize: 16 }} />}
                    label={`DRM Layer: ${drmRecord?.drmProtection || 'Pending Verification'}`}
                    variant="outlined"
                    sx={{
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.35)',
                      fontWeight: 700,
                      height: 34,
                    }}
                  />
                  {game.intel?.antiCheat?.type && (
                    <Chip
                      icon={<SecurityIcon sx={{ fontSize: 16 }} />}
                      label={`Anti-Cheat: ${game.intel.antiCheat.type}`}
                      variant="outlined"
                      sx={{
                        color: '#E2E8F0',
                        borderColor: 'rgba(255,255,255,0.28)',
                        fontWeight: 700,
                        height: 34,
                      }}
                    />
                  )}
                </Stack>

                <Typography variant="h3" component="h1" sx={{ fontWeight: 900 }}>
                  {game.title} — DRM &amp; Anti-Cheat Report
                </Typography>

                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.82)', maxWidth: 820, lineHeight: 1.65 }}>
                  {drmRecord?.notes ||
                    (drmRecord
                      ? `Official store DRM classification, offline launch behavior, anti-cheat kernel details, and CPU frametime impact for ${game.title} on Windows PC.`
                      : `DRM protection and anti-cheat compatibility telemetry for ${game.title} is currently pending audit.`)}
                </Typography>

                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap sx={{ pt: 0.5 }}>
                  <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none' }}>
                    <Button
                      variant="outlined"
                      startIcon={<ArrowBackIcon />}
                      sx={{
                        color: '#fff',
                        borderColor: 'rgba(255,255,255,0.35)',
                        fontWeight: 800,
                        textTransform: 'none',
                        '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
                      }}
                    >
                      Back to {game.title} Overview
                    </Button>
                  </Link>
                  <Link href={`/games/${game.slug}/can-i-run-it`} style={{ textDecoration: 'none' }}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<SpeedIcon />}
                      sx={{ fontWeight: 800, textTransform: 'none' }}
                    >
                      Check Compatibility for {game.title}
                    </Button>
                  </Link>
                  <Link href="/drm-tracker" style={{ textDecoration: 'none' }}>
                    <Button
                      variant="outlined"
                      color="info"
                      sx={{ fontWeight: 800, textTransform: 'none' }}
                    >
                      Compare in DRM Catalog
                    </Button>
                  </Link>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="game_drm_info_top" />

        {/* Key DRM Metrics Grid */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                DRM Tier
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 900, mt: 0.75, color: statusBadge.hex }}>
                {drmBadge.shortLabel}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {drmRecord ? 'Official storefront classification' : 'Awaiting DRM audit'}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Active DRM Layer
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, mt: 0.75 }}>
                {drmRecord?.drmProtection || 'Pending Verification'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {!drmRecord
                  ? 'Storefront wrapper not yet audited'
                  : isDenuvo
                    ? 'VM obfuscation & periodic online token checks'
                    : isDrmFree
                      ? 'No external launcher or activation wrapper'
                      : 'Standard publisher/storefront licensing wrapper'}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Anti-Cheat System
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, mt: 0.75, color: 'primary.main' }}>
                {game.intel?.antiCheat?.type || 'Not Reported'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {game.intel?.antiCheat?.ringLevel || 'Permission ring not specified'}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Linux / SteamOS Proton
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, mt: 0.75 }}>
                {game.intel?.antiCheat?.linuxProtonStatus || 'Not Tested'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                Steam Deck &amp; Wine compatibility state
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Detailed DRM & Anti-Cheat Notes */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} md={8}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
              <Typography variant="h5" sx={{ fontWeight: 900, mb: 1.5 }}>
                DRM Overhead &amp; Compatibility Analysis for {game.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 2.5 }}>
                Technical summary of how licensing wrappers and anti-cheat modules affect offline playability, Proton prefixes,
                and 1% low frametimes in {game.title}.
              </Typography>

              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main', mb: 0.5 }}>
                    • Offline Playability &amp; Licensing Behavior
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {isDrmFree
                      ? `${game.title} is available DRM-Free without mandatory online activation tokens or launcher locks.`
                      : isOfflineReady
                        ? `${game.title} supports standard store offline mode once activated on your official library account.`
                        : isDenuvo || drmBadge.status === 'restricted'
                          ? `${game.title} uses online token validation (${drmRecord?.drmProtection || 'Anti-Tamper'}). Frequent Proton prefix changes or major hardware swaps may require online re-authentication.`
                          : `Offline mode details for ${game.title} have not been audited yet.`}
                  </Typography>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'info.main', mb: 0.5 }}>
                    • Anti-Cheat &amp; Linux / SteamOS Compatibility
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {game.intel?.antiCheat ? (
                      <>
                        Anti-Cheat System:{' '}
                        <strong>{game.intel.antiCheat.type || 'Not reported'}</strong> • Linux / Steam Deck Status:{' '}
                        <strong>{game.intel.antiCheat.linuxProtonStatus || 'Not tested'}</strong>
                        {game.intel.antiCheat.ringLevel ? ` (${game.intel.antiCheat.ringLevel})` : ''}.
                      </>
                    ) : (
                      'Detailed anti-cheat and SteamOS Proton telemetry has not been submitted for this title yet.'
                    )}
                  </Typography>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'warning.main', mb: 0.5 }}>
                    • CPU &amp; 1% Low Frame-Pacing Notes
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {!drmRecord
                      ? 'DRM frametime impact analysis will appear once verification is completed.'
                      : isDenuvo
                        ? 'Denuvo anti-tamper VM checks execute during initialization and scene transitions, which can add modest CPU/load-time overhead on older quad/six-core processors.'
                        : 'Standard store DRM wrappers introduce negligible runtime CPU overhead; any micro-stutter is typically related to shader pipeline compilation or VRAM limits.'}
                  </Typography>
                </Paper>
              </Stack>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 900, mb: 1.5 }}>
                Related Pages
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
                Explore hardware benchmarks and optimization notes for {game.title}:
              </Typography>

              <Stack spacing={1.5}>
                <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none' }}>
                  <Button variant="outlined" fullWidth sx={{ justifyContent: 'flex-start', fontWeight: 800 }}>
                    {game.title} Overview &amp; Specs
                  </Button>
                </Link>
                <Link href={`/games/${game.slug}/can-i-run-it`} style={{ textDecoration: 'none' }}>
                  <Button variant="outlined" color="primary" fullWidth sx={{ justifyContent: 'flex-start', fontWeight: 800 }}>
                    Can I Run {game.title}? (FPS Check)
                  </Button>
                </Link>
                <Link href={`/games/${game.slug}/stutter-fix`} style={{ textDecoration: 'none' }}>
                  <Button variant="outlined" color="warning" fullWidth sx={{ justifyContent: 'flex-start', fontWeight: 800 }}>
                    {game.title} Stutter &amp; Shader Fixes
                  </Button>
                </Link>
                <Link href="/community" style={{ textDecoration: 'none' }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    fullWidth
                    startIcon={<ForumIcon />}
                    sx={{ fontWeight: 800, mt: 1 }}
                  >
                    Discuss {game.title} in Community
                  </Button>
                </Link>
              </Stack>
            </Card>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4 }} />

        <GameDiscussions gameSlug={game.slug} gameTitle={game.title} />
      </Container>
    </MainLayout>
  );
}
