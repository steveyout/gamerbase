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
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Button from '@mui/material/Button';

import SpeedIcon from '@mui/icons-material/Speed';
import BugReportIcon from '@mui/icons-material/BugReport';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { BreadcrumbJsonLd, GameJsonLd } from 'src/components/seo/schema-markup';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';
import { InteractiveCompatibilityCard } from '../components/interactive-compatibility-card';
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

async function getGame(slug: string) {
  try {
    const cleanSlug = decodeURIComponent(slug || '').trim().replace(/\/+$/, '')
    const res = await fetch(`${API_URL}/games/${cleanSlug}`, {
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
  const game = await getGame(slug);

  if (!game) {
    return { title: 'Game Compatibility Not Found - GamerBase' };
  }

  const canonicalUrl = `${SITE_URL}/games/${slug}/can-i-run-it/`;
  const title = clampTitle(`Can I Run ${game.title}? PC Requirements`);
  const description = clampDescription(
    `Check if your PC can run ${game.title}. Instant CPU, GPU & RAM hardware check, minimum and recommended specs, and FPS estimates.`
  );
  const coverImg = game.coverUrl || `${SITE_URL}/icon-512.png`;

  return {
    title,
    description,
    keywords: [
      `${game.title} Can I Run It`,
      `${game.title} System Requirements`,
      `${game.title} PC Specs`,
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
      alt: `Can I run ${game.title}`,
    }),
  };
}

export default async function CanIRunItGamePage({ params }: Props) {
  const { slug } = await params;
  const game = await getGame(slug);

  if (!game) {
    notFound();
  }

  const platformInfo = getGamePlatformInfo(game);
  const requirementsList = Array.isArray(game.requirements) ? game.requirements : [];
  const minReq = requirementsList.find((r: any) => r.tier === 'minimum');
  const recReq = requirementsList.find((r: any) => r.tier === 'recommended');
  const ultraReq = requirementsList.find((r: any) => r.tier === 'ultra');

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.co' },
    { name: 'Games', url: 'https://gamerbase.co/games' },
    { name: game.title, url: `https://gamerbase.co/games/${slug}` },
    { name: 'Can I Run It', url: `https://gamerbase.co/games/${slug}/can-i-run-it` },
  ];

  const popularGpuSlugs = [
    { name: 'RTX 4070 SUPER', slug: 'geforce-rtx-4070-super' },
    { name: 'Radeon RX 7800 XT', slug: 'radeon-rx-7800-xt' },
    { name: 'RTX 4090', slug: 'geforce-rtx-4090' },
    { name: 'RTX 3060', slug: 'geforce-rtx-3060' },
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
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>Can I Run It</Typography>
          </Stack>

          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
            <Box>
              <Chip label="HARDWARE COMPATIBILITY ENGINE" color="primary" size="small" sx={{ fontWeight: 900, mb: 1.5, letterSpacing: 1 }} />
              <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 0.5 }}>
                Can I Run {game.title}?
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 750 }}>
                Browser GPU detection compares your PC against official requirements to estimate 1080p, 1440p, and 4K performance.
              </Typography>
            </Box>

            <Link href={`/games/${slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<ArrowForwardIcon />}
                sx={{
                  fontWeight: 800,
                  textTransform: 'none',
                  color: 'primary.main',
                  borderColor: 'primary.main',
                  bgcolor: 'rgba(0, 167, 111, 0.06)',
                  px: 2.5,
                  py: 1,
                  borderRadius: 1.5,
                  '&:hover': {
                    borderColor: 'primary.light',
                    bgcolor: 'rgba(0, 167, 111, 0.14)',
                    
                  },
                }}
              >
                Game Overview
              </Button>
            </Link>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="can_i_run_it_top" refreshIntervalSeconds={30} />

        {!platformInfo.isPc ? (
          <Paper variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 2.5, mt: 2 }}>
            <Chip
              label={`CONSOLE RELEASE • ${platformInfo.platformLabel.toUpperCase()}`}
              color="info"
              size="small"
              sx={{ fontWeight: 800, mb: 1.5 }}
            />
            <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>
              Not Released on PC ({platformInfo.platformLabel})
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3, maxWidth: 680 }}>
              {game.title} is a {platformInfo.platformLabel} title with no native Windows PC release. PC hardware compatibility checks, system requirement tables, and discrete GPU benchmarks do not apply.
            </Typography>
            <Link href={`/games/${slug}`} style={{ textDecoration: 'none' }}>
              <Button variant="contained" color="primary" startIcon={<ArrowForwardIcon />} sx={{ fontWeight: 800, textTransform: 'none' }}>
                Back to {game.title} Overview
              </Button>
            </Link>
          </Paper>
        ) : (
          <>
            {/* Dynamic Hardware Probe Bar */}
            <HardwareProbeBar />

            {/* Interactive Compatibility Engine */}
            <InteractiveCompatibilityCard gameSlug={slug} gameTitle={game.title} />

            {/* Requirements Table */}
            <Box sx={{ mt: 5, mb: 5 }}>
              <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
                {game.title} Official System Specifications
              </Typography>

              {requirementsList.length > 0 ? (
                <Paper variant="outlined" sx={{ borderRadius: 2 }}>
                  <TableContainer>
                    <Table>
                      <TableHead sx={{ bgcolor: 'background.neutral' }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 800 }}>Spec Tier</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Minimum (1080p 30 FPS)</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Recommended (1080p 60 FPS)</TableCell>
                          <TableCell sx={{ fontWeight: 800 }}>Ultra 4K</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Processor (CPU)</TableCell>
                          <TableCell>{minReq?.cpuLabel || 'Not specified'}</TableCell>
                          <TableCell>{recReq?.cpuLabel || 'Not specified'}</TableCell>
                          <TableCell>{ultraReq?.cpuLabel || 'Not specified'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Graphics (GPU)</TableCell>
                          <TableCell>{minReq?.gpuLabel || 'Not specified'}</TableCell>
                          <TableCell>{recReq?.gpuLabel || 'Not specified'}</TableCell>
                          <TableCell>{ultraReq?.gpuLabel || 'Not specified'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Memory (RAM)</TableCell>
                          <TableCell>{minReq?.minRamGb ? `${minReq.minRamGb} GB RAM` : 'Not specified'}</TableCell>
                          <TableCell>{recReq?.minRamGb ? `${recReq.minRamGb} GB RAM` : 'Not specified'}</TableCell>
                          <TableCell>{ultraReq?.minRamGb ? `${ultraReq.minRamGb} GB RAM` : 'Not specified'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 700 }}>Storage Space</TableCell>
                          <TableCell>{minReq?.storageGb ? `${minReq.storageGb} GB` : 'Not specified'}</TableCell>
                          <TableCell>{recReq?.storageGb ? `${recReq.storageGb} GB` : 'Not specified'}</TableCell>
                          <TableCell>{ultraReq?.storageGb ? `${ultraReq.storageGb} GB` : 'Not specified'}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              ) : (
                <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>
                    PC System Requirements Pending Verification
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Official minimum and recommended PC hardware specifications for {game.title} have not been published or verified yet.
                  </Typography>
                </Paper>
              )}
            </Box>

            {/* Popular GPU Benchmarks */}
            <Typography variant="h6" sx={{ fontWeight: 900, mb: 1.5 }}>
              Real-world GPU Benchmarks for {game.title}
            </Typography>
            <Grid container spacing={2}>
              {popularGpuSlugs.map((item) => (
                <Grid item xs={12} sm={6} md={3} key={item.slug}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      textAlign: 'center',
                      transition: 'border-color 0.2s',
                      '&:hover': { borderColor: 'primary.main' },
                    }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 1 }}>
                      {item.name}
                    </Typography>
                    <Link href={`/games/${slug}/benchmarks/${item.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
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
                          bgcolor: 'background.neutral',
                          '&:hover': {
                            borderColor: 'primary.light',
                            bgcolor: 'rgba(0, 167, 111, 0.08)',
                          },
                        }}
                      >
                        View Benchmarks
                      </Button>
                    </Link>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Container>
    </MainLayout>
  );
}
