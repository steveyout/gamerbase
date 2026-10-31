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
import Divider from '@mui/material/Divider';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import SpeedIcon from '@mui/icons-material/Speed';
import BoltIcon from '@mui/icons-material/Bolt';
import BugReportIcon from '@mui/icons-material/BugReport';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import {
  BreadcrumbJsonLd,
  GameJsonLd,
  FaqJsonLd,
  GpuProductJsonLd,
} from 'src/components/seo/schema-markup';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';

export const revalidate = 86400; // 24-hour Incremental Static Regeneration

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

interface Props {
  params: Promise<{ slug: string; gpuSlug: string }> | { slug: string; gpuSlug: string };
}

async function fetchTelemetry(gameSlug: string, gpuSlug: string) {
  try {
    const res = await fetch(`${API_URL}/telemetry/${gameSlug}/${gpuSlug}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    console.error(`Failed to fetch telemetry for ${gameSlug}/${gpuSlug}:`, e);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, gpuSlug } = await params;
  const data = await fetchTelemetry(slug, gpuSlug);

  if (!data) {
    return {
      title: 'Benchmark Telemetry Not Found - GamerBase',
      robots: { index: false, follow: true },
    };
  }

  const gameTitle = data.game.title;
  const gpuName = data.gpu.model;
  const avg1440p = data.resolutionMetrics?.find((m: any) => m.resolution === '1440p')?.avgFps || 65;
  const low1440p = data.resolutionMetrics?.find((m: any) => m.resolution === '1440p')?.onePercentLow || 50;

  const canonicalUrl = `https://gamerbase.co/games/${slug}/benchmarks/${gpuSlug}`;

  return {
    title: `${gameTitle} on ${gpuName}: FPS Benchmark & 1% Lows`,
    description: `Comprehensive ${gpuName} frametimes in ${gameTitle}. Average FPS: ${avg1440p} FPS at 1440p with 1% lows of ${low1440p} FPS. Verified stutter diagnostics and CPU pairings.`,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: Boolean(data.isIndexable),
      follow: true,
    },
    openGraph: {
      title: `${gameTitle} on ${gpuName} - Gaming Telemetry & Frametime Stability`,
      description: `Tested benchmarks for ${gpuName} in ${gameTitle}. 1080p, 1440p, and 4K frame pacing analysis.`,
      url: canonicalUrl,
      images: [
        {
          url: data.game.coverUrl || '/assets/gamerbase-app-icon.jpg',
          width: 600,
          height: 800,
          alt: `${gameTitle} with ${gpuName}`,
        },
      ],
    },
  };
}

export default async function GameGpuBenchmarkPage({ params }: Props) {
  const { slug, gpuSlug } = await params;
  const data = await fetchTelemetry(slug, gpuSlug);

  if (!data) {
    notFound();
  }

  const { game, gpu, resolutionMetrics, peerGpus, recommendedCpus, stutterFixes, faqs } = data;

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.co' },
    { name: 'Games', url: 'https://gamerbase.co/games' },
    { name: game.title, url: `https://gamerbase.co/games/${slug}` },
    { name: 'Benchmarks', url: `https://gamerbase.co/games/${slug}#benchmarks` },
    { name: gpu.model, url: `https://gamerbase.co/games/${slug}/benchmarks/${gpuSlug}` },
  ];

  return (
    <MainLayout>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <GameJsonLd game={game} />
      <GpuProductJsonLd
        model={gpu.model}
        brand={gpu.brand}
        vramGb={Math.round(gpu.vramMb / 1024)}
        syntheticScore={gpu.syntheticScore}
      />
      {faqs?.length > 0 && <FaqJsonLd faqs={faqs} />}

      {/* Hero Header */}
      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          {/* Breadcrumb Navigation Links */}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>Home</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Link href="/games" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>Games</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Link href={`/games/${slug}`} style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>{game.title}</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>{gpu.model}</Typography>
          </Stack>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} justifyContent="space-between" alignItems={{ md: 'center' }}>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <Chip label={gpu.brand} color="primary" size="small" sx={{ fontWeight: 900, height: 22 }} />
                <Chip
                  label={`${Math.round(gpu.vramMb / 1024)}GB VRAM`}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 800, height: 22 }}
                />
                <Chip
                  label={data.submissionCount > 0 ? 'Verified Telemetry Runs' : 'Synthetic Engineering Estimation'}
                  color={data.submissionCount > 0 ? 'success' : 'default'}
                  size="small"
                  sx={{ fontWeight: 800, height: 22 }}
                />
              </Stack>

              <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 1 }}>
                {game.title} on {gpu.model}
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 800 }}>
                Granular hardware frametime metrics, 1% low frame dips, stutter avoidance recommendations, and optimal settings matrix.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Link href={`/games/${slug}/can-i-run-it`} style={{ textDecoration: 'none' }}>
                <Button
                  variant="outlined"
                  startIcon={<SpeedIcon />}
                  sx={{ fontWeight: 800, textTransform: 'none', borderRadius: 1.5 }}
                >
                  Can I Run It?
                </Button>
              </Link>
              <Link href={`/games/${slug}/stutter-fix`} style={{ textDecoration: 'none' }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<BugReportIcon />}
                  sx={{ fontWeight: 800, textTransform: 'none', borderRadius: 1.5 }}
                >
                  Stutter Fixes
                </Button>
              </Link>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="benchmark_top" />

        {/* Live Client-Side WebGL Probe */}
        <Box sx={{ mb: 4 }}>
          <HardwareProbeBar />
        </Box>

        {/* 1. Resolution & Frametime Pacing Matrix */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          Resolution Frametime & 1% Low Stability
        </Typography>

        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {resolutionMetrics?.map((metric: any) => (
            <Grid item xs={12} md={4} key={metric.resolution}>
              <Card
                variant="outlined"
                sx={{
                  borderRadius: 2.5,
                  p: 3,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: metric.avgFps >= 60 ? 'primary.main' : 'divider',
                  boxShadow: metric.avgFps >= 60 ? '0 0 20px rgba(0, 240, 255, 0.08)' : 'none',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 900, textTransform: 'uppercase' }}>
                    {metric.resolution} Preset
                  </Typography>
                  <Chip
                    label={metric.status}
                    color={metric.avgFps >= 60 ? 'success' : metric.avgFps >= 45 ? 'warning' : 'default'}
                    size="small"
                    sx={{ fontWeight: 800, fontSize: 11 }}
                  />
                </Stack>

                <Stack direction="row" spacing={3} alignItems="baseline" sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      AVERAGE FPS
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, color: 'primary.main' }}>
                      {metric.avgFps}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      1% LOW FPS
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: 'warning.main' }}>
                      {metric.onePercentLow}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      0.1% LOW
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                      {metric.zeroOnePercentLow}
                    </Typography>
                  </Box>
                </Stack>

                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  {metric.samples > 0
                    ? `Aggregated from ${metric.samples} verified community runs.`
                    : 'Interpolated from synthetic DirectX compute scaling.'}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* 2. Recommended CPU Pairings & Bottleneck Guard */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          Optimal CPU Pairings (Zero Bottleneck)
        </Typography>

        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          {recommendedCpus?.map((cpu: any) => (
            <Grid item xs={12} sm={6} key={cpu.id}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                      {cpu.model}
                    </Typography>
                    <Chip label={cpu.brand} size="small" sx={{ height: 18, fontSize: 10, fontWeight: 800 }} />
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {cpu.cores} Cores / {cpu.threads} Threads • {cpu.boostClockGhz} GHz Boost
                  </Typography>
                </Box>
                <Chip
                  icon={<CheckCircleIcon sx={{ fontSize: 14 }} />}
                  label="Optimal Pair"
                  color="success"
                  size="small"
                  sx={{ fontWeight: 800 }}
                />
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* 3. Lateral Internal Linking: Peer GPUs in Same Tier & Direct Matchups */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          Similar GPUs in Same Tier (Compare Telemetry)
        </Typography>

        <Grid container spacing={2} sx={{ mb: 4 }}>
          {peerGpus?.map((peer: any) => {
            const peerSlug = peer.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            return (
              <Grid item xs={12} sm={6} md={3} key={peer.id}>
                <Card variant="outlined" sx={{ p: 2, borderRadius: 2, height: '100%' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }} noWrap>
                    {peer.model}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                    {peer.brand} • {Math.round(peer.vramMb / 1024)}GB VRAM
                  </Typography>

                  <Stack spacing={1}>
                    <Link href={`/games/${slug}/benchmarks/${peerSlug}`} style={{ textDecoration: 'none' }}>
                      <Button
                        size="small"
                        variant="outlined"
                        fullWidth
                        endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                        sx={{ textTransform: 'none', fontWeight: 700, fontSize: 11 }}
                      >
                        View FPS
                      </Button>
                    </Link>
                    <Link href={`/compare/${gpuSlug}-vs-${peerSlug}`} style={{ textDecoration: 'none' }}>
                      <Button
                        size="small"
                        variant="text"
                        color="inherit"
                        fullWidth
                        startIcon={<CompareArrowsIcon sx={{ fontSize: 14 }} />}
                        sx={{ textTransform: 'none', fontWeight: 700, fontSize: 11, color: 'text.secondary' }}
                      >
                        Compare Matchup
                      </Button>
                    </Link>
                  </Stack>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* 4. Confirmed Stutter Fixes Hub for this Game */}
        {stutterFixes?.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: 900 }}>
                Verified Stutter Fixes for {game.title}
              </Typography>
              <Link href={`/games/${slug}/stutter-fix`} style={{ textDecoration: 'none' }}>
                <Button
                  endIcon={<ArrowForwardIcon />}
                  sx={{ fontWeight: 800, textTransform: 'none' }}
                >
                  View All Fixes
                </Button>
              </Link>
            </Stack>

            <Stack spacing={1.5}>
              {stutterFixes.map((post: any) => (
                <Paper
                  key={post.id}
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Link href={`/community/gpu-benchmarks/${post.slug}`} style={{ textDecoration: 'none' }}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 800, color: 'text.primary', '&:hover': { color: 'primary.main' } }}
                      >
                        {post.title}
                      </Typography>
                    </Link>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      Tagged in #gpu-benchmarks • {post.score} Contributor Upvotes
                    </Typography>
                  </Box>
                  <Chip label="CONFIRMED FIX" size="small" color="success" sx={{ fontWeight: 900, fontSize: 10 }} />
                </Paper>
              ))}
            </Stack>
          </Box>
        )}

        {/* 5. In-Depth Technical FAQ (Programmatic Schema Engine) */}
        {faqs?.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
              Hardware & Performance FAQ
            </Typography>
            <Stack spacing={1.5}>
              {faqs.map((faq: any, index: number) => (
                <Accordion key={index} variant="outlined" sx={{ borderRadius: 2 }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      {faq.question}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                      {faq.answer}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}
