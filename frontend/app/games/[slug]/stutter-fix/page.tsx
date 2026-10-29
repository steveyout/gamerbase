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

export const revalidate = 86400;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

async function getStutterData(slug: string) {
  try {
    const res = await fetch(`${API_URL}/games/${slug}/stutter-fix`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return await res.json();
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

  const canonicalUrl = `https://gamerbase.gg/games/${slug}/stutter-fix`;

  return {
    title: `${data.game.title} Micro-Stutter Fix, DirectStorage & Shader Lag Solutions`,
    description: `Confirmed community fixes for ${data.game.title}. Fix 1% low frame time drops, pipeline compilation stutter, and DirectStorage thread bottlenecks.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${data.game.title} Stutter Fix & Optimization Guide`,
      description: `Community-verified frame pacing fixes for ${data.game.title}. Eliminate microstutter on PC.`,
      url: canonicalUrl,
      images: [
        {
          url: data.game.coverUrl || '/assets/gamerbase-app-icon.jpg',
          width: 600,
          height: 800,
          alt: `${data.game.title} Stutter Fix`,
        },
      ],
    },
  };
}

export default async function GameStutterFixPage({ params }: Props) {
  const { slug } = await params;
  const data = await getStutterData(slug);

  if (!data?.game) {
    notFound();
  }

  const { game, verifiedFixes, optimalGpus } = data;

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.gg' },
    { name: 'Games', url: 'https://gamerbase.gg/games' },
    { name: game.title, url: `https://gamerbase.gg/games/${slug}` },
    { name: 'Stutter Fixes', url: `https://gamerbase.gg/games/${slug}/stutter-fix` },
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

            <Button
              variant="contained"
              color="primary"
              component={Link}
              href="/community"
              startIcon={<ForumIcon />}
              sx={{ fontWeight: 800, textTransform: 'none', px: 3 }}
            >
              Post Solution to g/optimizations
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="stutter_top" />

        <Grid container spacing={3.5}>
          {/* Main Fixes Column */}
          <Grid item xs={12} md={8}>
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
                        label={`g/${post.board?.slug || 'optimizations'}`}
                        color="primary"
                        size="small"
                        sx={{ fontWeight: 800, fontSize: 10 }}
                      />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {post.createdAt || 'Recent'}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="h6"
                      component={Link}
                      href={`/community/g/${post.board?.slug || 'optimizations'}/${post.slug}`}
                      sx={{
                        fontWeight: 900,
                        color: 'text.primary',
                        textDecoration: 'none',
                        mb: 1.25,
                        display: 'block',
                        '&:hover': { color: 'primary.main' },
                      }}
                    >
                      {post.title}
                    </Typography>

                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 2 }}>
                      {post.content}
                    </Typography>

                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar src={post.author?.avatarUrl} sx={{ width: 24, height: 24 }}>
                          {post.author?.fullName?.charAt(0) || 'G'}
                        </Avatar>
                        <Typography variant="caption" sx={{ fontWeight: 800 }}>
                          g/{post.author?.fullName || 'Gamer'}
                        </Typography>
                        <Chip
                          label={post.author?.rankTier || 'Rig Builder'}
                          size="small"
                          sx={{ height: 16, fontSize: 9, fontWeight: 800 }}
                        />
                      </Stack>

                      <Button
                        size="small"
                        component={Link}
                        href={`/community/g/${post.board?.slug || 'optimizations'}/${post.slug}`}
                        endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                        sx={{ fontWeight: 800, fontSize: 12, textTransform: 'none' }}
                      >
                        Read Full Telemetry & Comments
                      </Button>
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
                  Be the first rig builder to diagnose frametime drops and publish an optimization guide for {game.title}.
                </Typography>
                <Button variant="contained" component={Link} href="/community" sx={{ fontWeight: 800 }}>
                  Publish Telemetry Fix
                </Button>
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
                    Ensure Resizable BAR is enabled in UEFI BIOS to allow full VRAM PCIe addressing.
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    2. Shader Cache Disk Allocation
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Set NVIDIA/AMD Driver Shader Cache to 10GB or Unlimited to prevent cache purges during gameplay.
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    3. NVMe Drive Location
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Install {game.title} on a Gen 4 NVMe directly wired to CPU lanes rather than chipset lanes.
                  </Typography>
                </Box>
              </Stack>
            </Card>

            {/* Optimal GPUs for Stable Frametimes */}
            <Card variant="outlined" sx={{ borderRadius: 2.5, p: 2.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.5 }}>
                Top GPUs for Smooth Frametimes
              </Typography>
              <Stack spacing={1.5}>
                {optimalGpus?.map((g: any) => {
                  const gSlug = g.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                  return (
                    <Paper
                      key={g.id}
                      variant="outlined"
                      sx={{ p: 1.5, borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {g.model}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {Math.round(g.vramMb / 1024)}GB • High 1% Low Stability
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        component={Link}
                        href={`/games/${slug}/benchmarks/${gSlug}`}
                        sx={{ fontWeight: 800, fontSize: 11 }}
                      >
                        Benchmarks
                      </Button>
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
