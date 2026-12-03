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
import {
  SITE_URL,
  SIMILAR_SITE_KEYWORDS,
  clampTitle,
  clampDescription,
  buildOpenGraphAndTwitter,
} from 'src/utils/seo';

export const revalidate = 86400; // 24-hour Incremental Static Regeneration

const API_URL = process.env.INTERNAL_API_URL || 'http://127.0.0.1:3333/api/v1';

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
      title: 'GPU Benchmarks - GamerBase',
      robots: {
        index: true,
        follow: true,
      },
    };
  }

  const gameTitle = data.game.title;
  const gpuName = data.gpu.model;
  const avg1440p = data.resolutionMetrics?.find((m: any) => m.resolution === '1440p')?.avgFps || 65;
  const low1440p = data.resolutionMetrics?.find((m: any) => m.resolution === '1440p')?.onePercentLow || 50;

  const canonicalUrl = `${SITE_URL}/games/${slug}/benchmarks/${gpuSlug}/`;
  const title = clampTitle(`${gameTitle} on ${gpuName} FPS Benchmark`);
  const description = clampDescription(
    `${gpuName} FPS benchmarks & 1% lows in ${gameTitle}: ${avg1440p} avg FPS and ${low1440p} 1% low at 1440p, plus CPU pairings.`
  );
  const coverImg = data.game.coverUrl || `${SITE_URL}/icon-512.png`;

  return {
    title,
    description,
    keywords: [
      `${gameTitle} ${gpuName} FPS`,
      `${gameTitle} Benchmarks`,
      ...SIMILAR_SITE_KEYWORDS,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    ...buildOpenGraphAndTwitter({
      title,
      description,
      url: canonicalUrl,
      imageUrl: coverImg,
      alt: `${gameTitle} with ${gpuName}`,
    }),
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

  const avg1440p = resolutionMetrics?.find((m: any) => m.resolution === '1440p')?.avgFps;
  const totalSamples = resolutionMetrics?.reduce((sum: number, m: any) => sum + Number(m.samples || 0), 0);

  return (
    <MainLayout>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <GameJsonLd game={game} />
      <GpuProductJsonLd
        model={gpu.model}
        brand={gpu.brand}
        vramGb={Math.round(gpu.vramMb / 1024)}
        syntheticScore={gpu.syntheticScore}
        imageUrl={game.coverUrl || undefined}
        sampleCount={totalSamples}
        reviewSummary={
          avg1440p
            ? `${gpu.model} achieves ${avg1440p} average FPS in ${game.title} at 1440p based on GamerBase hardware telemetry.`
            : `${gpu.model} benchmark and frame-pacing profile for ${game.title} on GamerBase.`
        }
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

          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={8}>
              <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                <Chip label="Verified Benchmarks" color="primary" size="small" sx={{ fontWeight: 600 }} />
                <Chip label={gpu.brand.toUpperCase()} variant="outlined" size="small" sx={{ fontWeight: 700 }} />
                <Chip label={`${Math.round(gpu.vramMb / 1024)}GB VRAM`} variant="outlined" size="small" />
              </Stack>
              <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 1 }}>
                {game.title} on {gpu.model}
              </Typography>
              <Typography variant="subtitle1" sx={{ color: 'text.secondary', maxWidth: 640 }}>
                Community-submitted FPS benchmarks, resolution scaling data, and 1% low frame-time analysis.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
              <Link
                href={`/can-i-run-it?game=${slug}&gpu=${gpuSlug}`}
                style={{ textDecoration: 'none', display: 'inline-block' }}
              >
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<SpeedIcon />}
                  sx={{ fontWeight: 800, px: 3, py: 1.25 }}
                >
                  Compare With My PC
                </Button>
              </Link>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Instant Hardware Probe Bar */}
        <Box sx={{ mb: 4 }}>
          <HardwareProbeBar />
        </Box>

        {/* Resolution Benchmark Cards */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          Resolution Performance Scaling
        </Typography>
        <Grid container spacing={2.5} sx={{ mb: 5 }}>
          {resolutionMetrics?.map((metric: any) => (
            <Grid item xs={12} md={4} key={metric.resolution}>
              <Card variant="outlined" sx={{ borderRadius: 2.5, height: '100%', borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>
                      {metric.resolution} Preset
                    </Typography>
                    <Chip
                      label={metric.status}
                      size="small"
                      color={metric.avgFps >= 60 ? 'success' : metric.avgFps >= 45 ? 'warning' : 'error'}
                      sx={{ fontWeight: 800 }}
                    />
                  </Stack>
                  <Divider sx={{ my: 1.5 }} />
                  <Stack spacing={1}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Average Framerate</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main' }}>
                        {metric.avgFps} <Typography component="span" variant="caption" sx={{ fontWeight: 700 }}>FPS</Typography>
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>1% Low (Frame Drops)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800 }}>{metric.onePercentLow} FPS</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>0.1% Low (Micro-Stutters)</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary' }}>{metric.zeroOnePercentLow} FPS</Typography>
                    </Box>
                  </Stack>
                  <Typography variant="caption" sx={{ display: 'block', mt: 2, color: 'text.secondary' }}>
                    {metric.samples > 0 ? `Verified across ${metric.samples} community test runs` : 'Synthetically estimated via hardware tier regression'}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Ad Placement */}
        <Box sx={{ my: 4 }}><AdSlot placement="content_banner" /></Box>

        {/* Recommended CPUs & Stutter Diagnostics */}
        <Grid container spacing={4} sx={{ mb: 5 }}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BoltIcon color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Recommended CPU Pairings</Typography>
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                Processors that prevent GPU bottlenecking in {game.title}:
              </Typography>
              <Stack spacing={1.5}>
                {recommendedCpus?.map((cpu: any) => (
                  <Paper key={cpu.id} sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>{cpu.model}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{cpu.cores} Cores • {cpu.threads} Threads • {cpu.socket}</Typography>
                    </Box>
                    <Chip label={`Tier ${cpu.syntheticTier}`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                  </Paper>
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2.5, height: '100%' }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <BugReportIcon color="warning" />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Shader Cache & Stutter Fixes</Typography>
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                Optimizations verified for {game.title}:
              </Typography>
              {stutterFixes?.length > 0 ? (
                <Stack spacing={1.5}>
                  {stutterFixes.map((fix: any) => (
                    <Box key={fix.id} sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }}>{fix.title}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>{fix.content.substring(0, 140)}...</Typography>
                      <Link href={`/community/${fix.board?.slug || 'discussions'}/${fix.slug}`} style={{ fontSize: 12, fontWeight: 600, color: '#00A76F', textDecoration: 'none' }}>
                        Read verified fix &rarr;
                      </Link>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No severe engine stutters reported. Maintain a 10GB shader cache in Nvidia / AMD control panel for optimal frame pacing.
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Similar Peer GPUs */}
        {peerGpus?.length > 0 && (
          <Box sx={{ mb: 5 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
              Alternative GPUs in Similar Performance Class
            </Typography>
            <Grid container spacing={2}>
              {peerGpus.map((peer: any) => (
                <Grid item xs={12} sm={6} md={3} key={peer.id}>
                  <Card variant="outlined" sx={{ borderRadius: 2, '&:hover': { borderColor: 'primary.main' } }}>
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }}>
                        {peer.model}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                        {Math.round(peer.vramMb / 1024)}GB VRAM • Tier {peer.syntheticTier}
                      </Typography>
                      <Link
                        href={`/games/${slug}/benchmarks/${peer.model.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        style={{ textDecoration: 'none', display: 'block' }}
                      >
                        <Button
                          size="small"
                          variant="outlined"
                          fullWidth
                          endIcon={<ArrowForwardIcon />}
                          sx={{ fontWeight: 700, fontSize: 12 }}
                        >
                          Compare FPS
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Frequently Asked Questions */}
        {faqs?.length > 0 && (
          <Box sx={{ mb: 5 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
              Frequently Asked Questions: {gpu.model} in {game.title}
            </Typography>
            <Stack spacing={1.5}>
              {faqs.map((faq: any, idx: number) => (
                <Accordion key={idx} variant="outlined" sx={{ borderRadius: '12px !important', '&:before': { display: 'none' } }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{faq.question}</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>{faq.answer}</Typography>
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
