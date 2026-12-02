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
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';

import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ForumIcon from '@mui/icons-material/Forum';

import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { BreadcrumbJsonLd, GameJsonLd } from 'src/components/seo/schema-markup';
import { OptimalSettingsBuilder } from 'src/components/games/optimal-settings-builder';
import { fRelativeOrDate } from 'src/utils/format-time';
import { getGamePlatformInfo } from 'src/utils/game-platform';
import {
  SITE_URL,
  SIMILAR_SITE_KEYWORDS,
  clampTitle,
  clampDescription,
  buildOpenGraphAndTwitter,
} from 'src/utils/seo';

export const revalidate = 86400;

const API_URL = process.env.INTERNAL_API_URL || 'http://127.0.0.1:3333/api/v1';

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

async function getStutterData(slug: string) {
  try {
    const [stutterRes, gameRes] = await Promise.all([
      fetch(`${API_URL}/games/${slug}/stutter-fix`, {
        next: { revalidate: 86400 },
      }),
      fetch(`${API_URL}/games/${slug}`, {
        next: { revalidate: 3600 },
      }),
    ]);
    if (!stutterRes.ok) return null;
    const stutterData = await stutterRes.json();
    const fullGame = gameRes.ok ? await gameRes.json() : null;
    return {
      ...stutterData,
      fullGame,
    };
  } catch (e) {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getStutterData(slug);

  if (!data?.game) {
    return { title: 'Game Stutter Fix Not Found - GamerBase' };
  }

  const canonicalUrl = `${SITE_URL}/games/${slug}/stutter-fix/`;
  const title = clampTitle(`${data.game.title} Stutter Fix & PC Optimization`);
  const description = clampDescription(
    `Fix micro-stutter, shader compilation lag, and 1% low drops in ${data.game.title} with verified PC optimization tweaks.`
  );
  const coverImg = data.game.coverUrl || `${SITE_URL}/icon-512.png`;

  return {
    title,
    description,
    keywords: [
      `${data.game.title} Stutter Fix`,
      `${data.game.title} Optimization Guide`,
      `${data.game.title} Shader Stutter`,
      ...SIMILAR_SITE_KEYWORDS,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    ...buildOpenGraphAndTwitter({
      title,
      description,
      url: canonicalUrl,
      imageUrl: coverImg,
      alt: `${data.game.title} Stutter Fix`,
    }),
  };
}

export default async function GameStutterFixPage({ params }: Props) {
  const { slug } = await params;
  const data = await getStutterData(slug);

  if (!data?.game) {
    notFound();
  }

  const { game, verifiedFixes, optimalGpus, fullGame } = data;
  const resolvedGame = fullGame || game;
  const platformInfo = getGamePlatformInfo(resolvedGame);

  if (!platformInfo.isPc) {
    return (
      <MainLayout>
        <BreadcrumbJsonLd
          items={[
            { name: 'Home', url: 'https://gamerbase.co' },
            { name: 'Games', url: 'https://gamerbase.co/games' },
            { name: game.title, url: `https://gamerbase.co/games/${slug}` },
            { name: 'Stutter Fixes', url: `https://gamerbase.co/games/${slug}/stutter-fix` },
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
              PC Frame-Pacing Fixes Not Applicable
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3, maxWidth: 680 }}>
              {game.title} is released for {platformInfo.platformLabel} and does not have a native PC version. DX12 shader compilation, DirectStorage tweaks, and GPU frametime optimizations apply only to PC releases.
            </Typography>
            <Link href={`/games/${slug}`} style={{ textDecoration: 'none' }}>
              <Button variant="contained" endIcon={<ArrowForwardIcon />} sx={{ fontWeight: 800, textTransform: 'none' }}>
                Back to {game.title} Overview
              </Button>
            </Link>
          </Paper>
        </Container>
      </MainLayout>
    );
  }

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.co' },
    { name: 'Games', url: 'https://gamerbase.co/games' },
    { name: game.title, url: `https://gamerbase.co/games/${slug}` },
    { name: 'Stutter Fixes', url: `https://gamerbase.co/games/${slug}/stutter-fix` },
  ];

  return (
    <MainLayout>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <GameJsonLd game={game} />

      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          {/* Breadcrumbs */}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>Home</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Link href="/games" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>Games</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Link href={`/games/${slug}`} style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>{game.title}</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>Stutter Fixes</Typography>
          </Stack>

          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
            <Box>
              <Chip
                icon={<BugReportIcon sx={{ fontSize: 14 }} />}
                label="VERIFIED FRAME-PACING HUB"
                color="warning"
                size="small"
                sx={{ fontWeight: 900, mb: 1.5, letterSpacing: 1 }}
              />
              <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 0.5 }}>
                {game.title} Micro-Stutter & 1% Low Fixes
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 800 }}>
                Crowdsourced engine configurations, DirectStorage thread affinity adjustments, DX12 pipeline pre-compilation steps, and Windows scheduler fixes.
              </Typography>
            </Box>

            <Link href="/community" style={{ textDecoration: 'none' }}>
              <Button
                variant="contained"
                color="primary"
                startIcon={<ForumIcon />}
                sx={{ fontWeight: 800, textTransform: 'none', px: 3 }}
              >
                Post Solution to g/optimizations
              </Button>
            </Link>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="stutter_top" />

        <Grid container spacing={3.5}>
          {/* Main Fixes Column */}
          <Grid item xs={12} md={8}>
            <OptimalSettingsBuilder game={resolvedGame} />

            <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
              Confirmed Solutions & Engine Tweaks
            </Typography>

            {verifiedFixes?.length > 0 ? (
              <Stack spacing={2.5}>
                {verifiedFixes.map((post: any) => (
                  <Card
                    key={post.id}
                    variant="outlined"
                    sx={{
                      p: 3,
                      borderRadius: 2.5,
                      borderLeft: '4px solid',
                      borderLeftColor: 'success.main',
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                      <Chip
                        icon={<CheckCircleIcon sx={{ fontSize: 14 }} />}
                        label="VERIFIED FRAME FIX"
                        color="success"
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                      <Chip
                        label={`#${post.board?.slug || 'stutter-fixes'}`}
                        color="primary"
                        size="small"
                        sx={{ fontWeight: 800, fontSize: 10 }}
                      />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {fRelativeOrDate(post.createdAt) || 'Recent'}
                      </Typography>
                    </Stack>

                    <Link
                      href={`/community/${post.board?.slug || 'pc-gaming'}/${post.slug}`}
                      style={{
                        textDecoration: 'none',
                        display: 'block',
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 900,
                          color: 'text.primary',
                          mb: 1.25,
                          '&:hover': { color: 'primary.main' },
                        }}
                      >
                        {post.title}
                      </Typography>
                    </Link>

                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 2 }}>
                      {post.content}
                    </Typography>

                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Link href="/dashboard/user" style={{ textDecoration: 'none', color: 'inherit' }}>
                          <Avatar
                            src={post.author?.avatarUrl}
                            sx={{ width: 24, height: 24, textDecoration: 'none', cursor: 'pointer' }}
                          >
                            {post.author?.fullName ? post.author.fullName.charAt(0).toUpperCase() : 'U'}
                          </Avatar>
                        </Link>
                        <Link
                          href="/dashboard/user"
                          style={{ textDecoration: 'none', color: 'inherit' }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 800,
                              '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                            }}
                          >
                            u/{post.author?.fullName || 'Gamer'}
                          </Typography>
                        </Link>
                        <Chip
                          label={post.author?.rankTier || 'Contributor'}
                          size="small"
                          sx={{ height: 16, fontSize: 9, fontWeight: 800 }}
                        />
                      </Stack>

                      <Link href={`/community/${post.board?.slug || 'pc-gaming'}/${post.slug}`} style={{ textDecoration: 'none' }}>
                        <Button
                          size="small"
                          endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                          sx={{ fontWeight: 800, fontSize: 12, textTransform: 'none' }}
                        >
                          Read Full Guide & Comments
                        </Button>
                      </Link>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            ) : (
              <Paper variant="outlined" sx={{ p: 4, borderRadius: 2.5, textAlign: 'center' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
                  No Confirmed Stutter Fixes Yet
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
                  Be the first to share frametime diagnostics and an optimization guide for {game.title}.
                </Typography>
                <Link href="/community" style={{ textDecoration: 'none' }}>
                  <Button variant="contained" sx={{ fontWeight: 800 }}>
                    Post Optimization Guide
                  </Button>
                </Link>
              </Paper>
            )}
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            {/* Quick Diagnostic Checklist */}
            <Card variant="outlined" sx={{ borderRadius: 2.5, p: 2.5, mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.5 }}>
                Universal PC Stutter Checklist
              </Typography>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    1. Rebar / Smart Access Memory
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Verify Resizable BAR is forced in BIOS to allow full CPU-to-VRAM mapping.
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    2. DX12 Shader Cache Expansion
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Set NVIDIA / AMD driver shader cache size to 10GB or Unlimited in control panel.
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    3. Background GPU Hardware Scheduling
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Enable Windows HAGS (Hardware Accelerated GPU Scheduling) for DLSS3 / framegen frame pacing.
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* High 1% Low Stability GPUs */}
            <Card variant="outlined" sx={{ borderRadius: 2.5, p: 2.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.5 }}>
                Top Stutter-Resistant GPUs
              </Typography>
              <Stack spacing={1.5}>
                {optimalGpus?.map((g: any) => {
                  const gSlug = g.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                  return (
                    <Paper
                      key={g.id}
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {g.model}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {Math.round(g.vramMb / 1024)}GB • High 1% Low Stability
                        </Typography>
                      </Box>
                      <Link href={`/games/${slug}/benchmarks/${gSlug}`} style={{ textDecoration: 'none' }}>
                        <Button
                          size="small"
                          sx={{ fontWeight: 800, fontSize: 11 }}
                        >
                          Benchmarks
                        </Button>
                      </Link>
                    </Paper>
                  );
                })}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </MainLayout>
  );
}
