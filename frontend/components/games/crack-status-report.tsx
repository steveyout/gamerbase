import type { Metadata } from 'next';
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
import Alert from '@mui/material/Alert';

import ShieldIcon from '@mui/icons-material/Shield';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SpeedIcon from '@mui/icons-material/Speed';
import ForumIcon from '@mui/icons-material/Forum';
import TerminalIcon from '@mui/icons-material/Terminal';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { BreadcrumbJsonLd, GameJsonLd } from 'src/components/seo/schema-markup';
import { GameDiscussions } from 'src/app/games/[slug]/components/game-discussions';
import { getGamePlatformInfo, formatCrackBadge } from 'src/utils/game-platform';
import { getSafeGameCover, getSafeGameBanner } from 'src/utils/game-image';
import {
  SITE_URL,
  SIMILAR_SITE_KEYWORDS,
  clampTitle,
  clampDescription,
  buildOpenGraphAndTwitter,
} from 'src/utils/seo';

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3333/api/v1';

export type CrackReportRouteType = 'crack-status' | 'drm-info';

export async function getGameCrackReportData(slug: string) {
  try {
    const cleanSlug = decodeURIComponent(slug || '').trim().replace(/\/+$/, '');
    const res = await fetch(`${API_URL}/games/${cleanSlug}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function buildCrackReportMetadata(
  slug: string,
  routeType: CrackReportRouteType
): Promise<Metadata> {
  const game = await getGameCrackReportData(slug);
  if (!game) {
    return { title: 'Game Crack Status Not Found - GamerBase' };
  }

  const platformInfo = getGamePlatformInfo(game);
  const canonicalUrl = `${SITE_URL}/games/${slug}/${routeType}/`;
  const coverImg = getSafeGameCover(game.coverUrl, game.slug || game.title);

  if (!platformInfo.isPc) {
    const consoleTitle = clampTitle(`${game.title} Platform Availability`);
    const consoleDesc = clampDescription(
      `${game.title} released on ${platformInfo.platformLabel} without a native Windows PC version. PC crack and DRM status do not apply.`
    );
    return {
      title: consoleTitle,
      description: consoleDesc,
      alternates: { canonical: canonicalUrl },
      ...buildOpenGraphAndTwitter({
        title: consoleTitle,
        description: consoleDesc,
        url: canonicalUrl,
        imageUrl: coverImg,
        alt: `${game.title} platform availability`,
      }),
    };
  }

  const badge = formatCrackBadge(game.crack, game.releaseDate);
  const statusUpper = badge.shortLabel.toUpperCase();
  const crackTitle = clampTitle(`${game.title} Crack Status (${statusUpper})`);
  const crackDesc = clampDescription(
    `${game.title} PC crack status: ${badge.label}. DRM: ${badge.drmProtection}. Group: ${badge.sceneGroup || 'Pending'} (${badge.protectionWindowLabel}).`
  );

  return {
    title: crackTitle,
    description: crackDesc,
    keywords: [
      `${game.title} Crack Status`,
      `${game.title} CrackWatch`,
      `${game.title} IsItCracked`,
      `${game.title} DRM`,
      badge.drmProtection,
      ...(badge.sceneGroup ? [badge.sceneGroup] : []),
      ...SIMILAR_SITE_KEYWORDS,
    ],
    alternates: { canonical: canonicalUrl },
    ...buildOpenGraphAndTwitter({
      title: crackTitle,
      description: crackDesc,
      url: canonicalUrl,
      imageUrl: coverImg,
      alt: `${game.title} Crack Status & DRM Report`,
    }),
  };
}

export function GameCrackStatusReport({
  game,
  routeType = 'crack-status',
}: {
  game: any;
  routeType?: CrackReportRouteType;
}) {
  const platformInfo = getGamePlatformInfo(game);

  if (!platformInfo.isPc) {
    return (
      <MainLayout>
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', url: 'https://gamerbase.co' },
            { name: 'Games', url: 'https://gamerbase.co/games' },
            { name: game.title, url: `https://gamerbase.co/games/${game.slug}` },
            { name: 'Platform Availability', url: `https://gamerbase.co/games/${game.slug}/${routeType}` },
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
            <Typography variant="h4" component="h1" sx={{ fontWeight: 900, mb: 1 }}>
              PC Crack &amp; DRM Tracking Not Applicable
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3, maxWidth: 680 }}>
              {game.title} is a {platformInfo.platformLabel} release without a native Windows PC version. PC scene release tracking, storefront DRM wrappers, and Linux Proton notes do not apply.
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

  const crack = game.crack || null;
  const badge = formatCrackBadge(crack, game.releaseDate);
  const isCracked = badge.status === 'cracked';
  const isDrmFree = badge.status === 'drm_free';
  const isUnreleased = badge.status === 'unreleased';
  const isUncracked = badge.status === 'uncracked';
  const isUnknown = badge.status === 'unknown';
  const isOfflineReady = isCracked || isDrmFree;

  const statusMeta = isDrmFree
    ? {
        label: 'DRM-FREE PRESERVED',
        cardText: 'DRM-Free',
        color: 'info' as const,
        hex: '#00B8D9',
        icon: <VerifiedUserIcon sx={{ fontSize: 20 }} />,
      }
    : isCracked
      ? {
          label: 'CRACKED & BYPASSED',
          cardText: 'Cracked (Bypassed)',
          color: 'success' as const,
          hex: '#22C55E',
          icon: <LockOpenIcon sx={{ fontSize: 20 }} />,
        }
      : isUnreleased
        ? {
            label: 'UNRELEASED / PRE-LAUNCH',
            cardText: 'Unreleased',
            color: 'warning' as const,
            hex: '#FFAB00',
            icon: <HourglassEmptyIcon sx={{ fontSize: 20 }} />,
          }
        : isUncracked
          ? {
              label: /denuvo/i.test(badge.drmProtection)
                ? 'UNCRACKED (ACTIVE DENUVO)'
                : 'UNCRACKED (ACTIVE DRM)',
              cardText: 'Uncracked',
              color: 'error' as const,
              hex: '#FF5630',
              icon: <LockIcon sx={{ fontSize: 20 }} />,
            }
          : {
              label: 'AUDIT PENDING',
              cardText: 'Pending Audit',
              color: 'default' as const,
              hex: '#919EAB',
              icon: <ShieldIcon sx={{ fontSize: 20 }} />,
            };

  const bannerSrc = getSafeGameBanner(game.bannerUrl, game.slug || game.title);
  const coverSrc = getSafeGameCover(game.coverUrl, game.slug || game.title);

  const crackDateFormatted =
    isOfflineReady && crack?.crackDate
      ? new Date(crack.crackDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null;

  const releaseDateFormatted = game.releaseDate
    ? new Date(game.releaseDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.co' },
    { name: 'Crack Tracker', url: 'https://gamerbase.co/cracks' },
    { name: game.title, url: `https://gamerbase.co/games/${game.slug}` },
    { name: 'Crack Status & DRM', url: `https://gamerbase.co/games/${game.slug}/${routeType}` },
  ];

  const defaultSummary = isDrmFree
    ? `${game.title} is available DRM-Free (${badge.drmProtection}) with full offline preservation and no activation lockouts.`
    : isCracked
      ? `${game.title} protection (${badge.drmProtection}) has been bypassed${badge.sceneGroup ? ` by ${badge.sceneGroup}` : ''}. Full protection-window and frame-pacing telemetry below.`
      : isUnreleased
        ? `${game.title} has not yet launched on PC. Crack status and DRM verification will update upon release.`
        : isUncracked
          ? `${game.title} remains actively protected by ${badge.drmProtection} with no verified scene bypass recorded yet.`
          : `DRM protection and scene status audit is queued for ${game.title}.`;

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
          backgroundImage: `linear-gradient(to bottom, rgba(14, 17, 23, 0.82), rgba(14, 17, 23, 0.97)), url(${bannerSrc})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fff',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Container maxWidth="lg">
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2.5 }}>
            <Link href="/" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: 13 }}>
              Home
            </Link>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
              /
            </Typography>
            <Link href="/cracks" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: 13 }}>
              Crack Tracker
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
              Crack Status &amp; DRM
            </Typography>
          </Stack>

          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} sm={3} md={2.5}>
              <Box
                component="img"
                src={coverSrc}
                alt={game.title}
                sx={{
                  width: '100%',
                  maxWidth: 220,
                  borderRadius: 2.5,
                  boxShadow: '0 16px 40px rgba(0,0,0,0.65)',
                  aspectRatio: '3/4',
                  objectFit: 'cover',
                  border: `2px solid ${statusMeta.hex}`,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={9} md={9.5}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Chip
                    icon={statusMeta.icon}
                    label={statusMeta.label}
                    color={statusMeta.color}
                    sx={{
                      fontWeight: 900,
                      letterSpacing: 0.8,
                      px: 1,
                      height: 34,
                      fontSize: '0.82rem',
                    }}
                  />
                  <Chip
                    icon={<ShieldIcon sx={{ fontSize: 16 }} />}
                    label={`DRM: ${badge.drmProtection}`}
                    variant="outlined"
                    sx={{
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.35)',
                      fontWeight: 800,
                      height: 34,
                    }}
                  />
                  {badge.sceneGroup && isOfflineReady && (
                    <Chip
                      icon={<TerminalIcon sx={{ fontSize: 16 }} />}
                      label={`Scene Group: ${badge.sceneGroup}`}
                      variant="outlined"
                      sx={{
                        color: '#5BE49B',
                        borderColor: 'rgba(91, 228, 155, 0.45)',
                        bgcolor: 'rgba(0, 167, 111, 0.12)',
                        fontWeight: 800,
                        height: 34,
                      }}
                    />
                  )}
                </Stack>

                <Typography variant="h3" component="h1" sx={{ fontWeight: 900 }}>
                  {game.title} — Crack Status &amp; DRM Report
                </Typography>

                <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.82)', maxWidth: 820, lineHeight: 1.65 }}>
                  {crack?.notes || defaultSummary}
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
                      Test My Rig on {game.title}
                    </Button>
                  </Link>
                  <Link href="/cracks" style={{ textDecoration: 'none' }}>
                    <Button variant="outlined" color="info" sx={{ fontWeight: 800, textTransform: 'none' }}>
                      Full Crack Tracker Database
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
        <AdSlot placement="leaderboard_top" slotId="game_crack_status_top" />

        <Alert
          severity="info"
          sx={{
            mb: 3,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.secondary',
            fontSize: 13,
          }}
        >
          <strong>Informational Disclaimer:</strong> GamerBase does not host, provide, or promote any download links or pirated files. This report strictly documents public DRM protection status and PC compatibility telemetry.
        </Alert>

        {/* 4 Key Telemetry Cards */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Crack / Preservation State
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 900, mt: 0.75, color: statusMeta.hex }}>
                {statusMeta.cardText}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {isOfflineReady
                  ? 'Offline build verified'
                  : isUnreleased
                    ? 'Awaiting PC launch'
                    : isUnknown
                      ? 'Queueing initial audit'
                      : 'Active anti-tamper intact'}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Active DRM Layer
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, mt: 0.75 }}>
                {badge.drmProtection}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {/denuvo/i.test(badge.drmProtection) && !/removed/i.test(badge.drmProtection)
                  ? 'Heavy VM obfuscation layer'
                  : isDrmFree
                    ? 'No storefront activation checks'
                    : 'Standard platform / store wrapper'}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Scene Release Group
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 900,
                  mt: 0.75,
                  color: isOfflineReady ? 'primary.main' : 'text.secondary',
                }}
              >
                {badge.sceneGroup || (isDrmFree ? 'GOG / Native' : isUncracked || isUnreleased ? 'None (Protected)' : 'Pending')}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {crackDateFormatted
                  ? `Bypassed on ${crackDateFormatted}`
                  : isUnreleased
                    ? 'Not yet released'
                    : isUncracked
                      ? 'No verified scene release yet'
                      : 'Awaiting release date metadata'}
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2.5, height: '100%' }}>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                Protection Window
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 900, mt: 0.75 }}>
                {isOfflineReady
                  ? badge.daysToCrack === 0
                    ? 'Day-1 (0 Days)'
                    : badge.daysToCrack !== null
                      ? `${badge.daysToCrack} ${badge.daysToCrack === 1 ? 'Day' : 'Days'}`
                      : 'Verified'
                  : badge.protectionWindowLabel}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                {releaseDateFormatted ? `PC Launch: ${releaseDateFormatted}` : 'Time from PC launch to bypass'}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Detailed DRM & Anti-Cheat Technical Telemetry */}
        <Grid container spacing={3} sx={{ mb: 5 }}>
          <Grid item xs={12} md={8}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
              <Typography variant="h5" sx={{ fontWeight: 900, mb: 1.5 }}>
                DRM Frametime &amp; Anti-Cheat Analysis for {game.title}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 2.5 }}>
                GamerBase hardware telemetry tracks scene protection windows alongside how DRM wrappers and anti-cheat
                drivers impact 1% low frametimes, offline playability, and SteamOS / Linux compatibility in {game.title}.
              </Typography>

              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main', mb: 0.5 }}>
                    • Offline Preservation &amp; Token Activation
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {isOfflineReady
                      ? `${game.title} has offline preservation confirmed (${badge.drmProtection}), allowing launch without persistent online re-authentication.`
                      : isUnreleased
                        ? `${game.title} is in pre-launch monitoring; activation rules and offline availability will be verified on release day.`
                        : `${game.title} currently requires online token validation (${badge.drmProtection}). Hardware swaps or Proton prefix resets may trigger temporary re-activation limits.`}
                  </Typography>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'info.main', mb: 0.5 }}>
                    • Anti-Cheat &amp; Linux / SteamOS Proton Compatibility
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Anti-Cheat Layer:{' '}
                    <strong>{game.intel?.antiCheat?.type || 'Standard User-Mode / Store Wrapper'}</strong> • Linux /
                    SteamOS Verdict:{' '}
                    <strong>{game.intel?.antiCheat?.linuxVerdict || game.intel?.antiCheat?.linuxProtonStatus || 'Pending Audit'}</strong>.
                    {game.intel?.antiCheat?.notes ? ` ${game.intel.antiCheat.notes}` : ''}
                  </Typography>
                </Paper>

                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'warning.main', mb: 0.5 }}>
                    • 1% Low FPS &amp; Stutter Impact
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {/denuvo/i.test(badge.drmProtection) && !/removed/i.test(badge.drmProtection)
                      ? 'Denuvo VM state checks run during area transitions and asset streaming, adding measurable CPU/L3 overhead on mid-range processors.'
                      : 'No heavy VM obfuscation triggers active on this build; any frame-time spikes are driven primarily by DX12 shader compilation or CPU draw calls.'}
                  </Typography>
                </Paper>
              </Stack>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card variant="outlined" sx={{ p: 3, borderRadius: 3, height: '100%' }}>
              <Typography variant="h6" sx={{ fontWeight: 900, mb: 1.5 }}>
                Quick Game Telemetry Links
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
                Explore related hardware benchmarks and optimization guides for {game.title}:
              </Typography>

              <Stack spacing={1.5}>
                <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none' }}>
                  <Button variant="outlined" fullWidth sx={{ justifyContent: 'flex-start', fontWeight: 800 }}>
                    {game.title} Main Hub &amp; Specs
                  </Button>
                </Link>
                <Link href={`/games/${game.slug}/can-i-run-it`} style={{ textDecoration: 'none' }}>
                  <Button variant="outlined" color="primary" fullWidth sx={{ justifyContent: 'flex-start', fontWeight: 800 }}>
                    Can I Run {game.title}? (FPS Check)
                  </Button>
                </Link>
                <Link href={`/games/${game.slug}/stutter-fix`} style={{ textDecoration: 'none' }}>
                  <Button variant="outlined" color="warning" fullWidth sx={{ justifyContent: 'flex-start', fontWeight: 800 }}>
                    Stutter &amp; Shader Fixes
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
                    Discuss in Community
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
