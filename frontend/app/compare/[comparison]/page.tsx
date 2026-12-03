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
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SpeedIcon from '@mui/icons-material/Speed';

import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { BreadcrumbJsonLd, GpuProductJsonLd } from 'src/components/seo/schema-markup';
import { ShareMatchupButton } from 'src/components/compare/share-matchup-button';

export const revalidate = 86400;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

interface Props {
  params: Promise<{ comparison: string }> | { comparison: string };
}

async function getComparisonData(comparison: string) {
  const parts = comparison.split('-vs-');
  if (parts.length !== 2) return null;

  try {
    const res = await fetch(`${API_URL}/compare/gpus/${parts[0]}/${parts[1]}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { comparison } = await params;
  const data = await getComparisonData(comparison);

  if (!data?.gpuA || !data?.gpuB) {
    return { title: 'GPU Comparison Not Found - GamerBase' };
  }

  const nameA = data.gpuA.model;
  const nameB = data.gpuB.model;
  const canonicalUrl = `https://gamerbase.co/compare/${comparison}`;
  const ogImage = `/api/og/compare?matchup=${encodeURIComponent(comparison)}`;

  return {
    title: `${nameA} vs ${nameB}: Gaming Benchmarks & FPS Comparison`,
    description: `Detailed comparison between ${nameA} and ${nameB}. Tested average FPS across modern titles, relative rasterization delta, VRAM capacity, and price-to-performance verdict.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${nameA} vs ${nameB} - PC Gaming Benchmark Comparison`,
      description: data.comparisonVerdict,
      url: canonicalUrl,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${nameA} vs ${nameB} Benchmark Card`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${nameA} vs ${nameB} Benchmark Comparison`,
      description: data.comparisonVerdict,
      images: [ogImage],
    },
  };
}

export default async function GpuComparisonPage({ params }: Props) {
  const { comparison } = await params;
  const data = await getComparisonData(comparison);

  if (!data?.gpuA || !data?.gpuB) {
    notFound();
  }

  const { gpuA, gpuB, comparisonVerdict, gameMatrix } = data;

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.co' },
    { name: 'Compare', url: 'https://gamerbase.co/benchmarks' },
    { name: `${gpuA.model} vs ${gpuB.model}`, url: `https://gamerbase.co/compare/${comparison}` },
  ];

  const gpuASlug = gpuA.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const gpuBSlug = gpuB.model.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  return (
    <MainLayout>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <GpuProductJsonLd
        model={gpuA.model}
        brand={gpuA.brand}
        vramGb={Math.round(gpuA.vramMb / 1024)}
        syntheticScore={gpuA.syntheticScore}
        reviewSummary={comparisonVerdict || undefined}
      />
      <GpuProductJsonLd
        model={gpuB.model}
        brand={gpuB.brand}
        vramGb={Math.round(gpuB.vramMb / 1024)}
        syntheticScore={gpuB.syntheticScore}
        reviewSummary={comparisonVerdict || undefined}
      />

      {/* Hero Header */}
      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
            <Link href="/" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>Home</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Link href="/benchmarks" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13 }}>Hardware</Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>/</Typography>
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800 }}>
              {gpuA.model} vs {gpuB.model}
            </Typography>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2} sx={{ mb: 1.5 }}>
            <Box>
              <Chip
                icon={<CompareArrowsIcon sx={{ fontSize: 14 }} />}
                label="HARDWARE COMPARISON"
                color="primary"
                size="small"
                sx={{ fontWeight: 900, mb: 1.5, letterSpacing: 1 }}
              />

              <Typography variant="h3" component="h1" sx={{ fontWeight: 900 }}>
                {gpuA.model} <Box component="span" sx={{ color: 'primary.main' }}>vs</Box> {gpuB.model}
              </Typography>
            </Box>

            <ShareMatchupButton comparison={comparison} />
          </Stack>

          <Paper
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 2,
              bgcolor: 'background.paper',
              borderLeft: '4px solid',
              borderLeftColor: 'primary.main',
              maxWidth: 850,
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <EmojiEventsIcon sx={{ color: '#F59E0B' }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                Performance Verdict: {comparisonVerdict}
              </Typography>
            </Stack>
          </Paper>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="compare_top" />

        {/* 1. Side-by-Side Specifications Table */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          Specifications Comparison
        </Typography>

        <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden', mb: 4 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'background.neutral' }}>
                  <TableCell sx={{ fontWeight: 900 }}>Metric</TableCell>
                  <TableCell sx={{ fontWeight: 900, color: 'primary.main' }}>{gpuA.model}</TableCell>
                  <TableCell sx={{ fontWeight: 900, color: 'secondary.main' }}>{gpuB.model}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Manufacturer</TableCell>
                  <TableCell>{gpuA.brand}</TableCell>
                  <TableCell>{gpuB.brand}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Architecture</TableCell>
                  <TableCell>{gpuA.architecture || 'Modern Die'}</TableCell>
                  <TableCell>{gpuB.architecture || 'Modern Die'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>VRAM Capacity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{Math.round(gpuA.vramMb / 1024)} GB {gpuA.memoryType || 'GDDR6'}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{Math.round(gpuB.vramMb / 1024)} GB {gpuB.memoryType || 'GDDR6'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Performance Power Tier</TableCell>
                  <TableCell sx={{ fontWeight: 900, color: 'primary.main' }}>Tier {gpuA.syntheticTier} / 100</TableCell>
                  <TableCell sx={{ fontWeight: 900, color: 'secondary.main' }}>Tier {gpuB.syntheticTier} / 100</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Rated TDP</TableCell>
                  <TableCell>{gpuA.tdpWatts} Watts</TableCell>
                  <TableCell>{gpuB.tdpWatts} Watts</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* 2. Comparative Multi-Game Benchmark Matrix */}
        {gameMatrix?.length > 0 && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
              1440p Gaming FPS Comparison Matrix
            </Typography>

            <Grid container spacing={2}>
              {gameMatrix.map((game: any) => (
                <Grid item xs={12} sm={6} md={4} key={game.gameSlug}>
                  <Card variant="outlined" sx={{ borderRadius: 2, p: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1.5 }} noWrap>
                      {game.gameTitle}
                    </Typography>

                    <Stack spacing={1} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" sx={{ fontWeight: 800 }}>{gpuA.model}</Typography>
                        <Chip label={`${game.gpuAFps1440p} FPS`} size="small" color="primary" sx={{ fontWeight: 900 }} />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" sx={{ fontWeight: 800 }}>{gpuB.model}</Typography>
                        <Chip label={`${game.gpuBFps1440p} FPS`} size="small" color="default" sx={{ fontWeight: 900 }} />
                      </Box>
                    </Stack>

                    <Divider sx={{ mb: 1.5 }} />

                    <Stack direction="row" spacing={1}>
                      <Link
                        href={`/games/${game.gameSlug}/benchmarks/${gpuASlug}`}
                        style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                      >
                        <Button
                          size="small"
                          variant="outlined"
                          fullWidth
                          sx={{ fontSize: 10, fontWeight: 700, textTransform: 'none' }}
                        >
                          {gpuA.brand} Specs & Averages
                        </Button>
                      </Link>
                      <Link
                        href={`/games/${game.gameSlug}/benchmarks/${gpuBSlug}`}
                        style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                      >
                        <Button
                          size="small"
                          variant="outlined"
                          fullWidth
                          sx={{ fontSize: 10, fontWeight: 700, textTransform: 'none' }}
                        >
                          {gpuB.brand} Specs & Averages
                        </Button>
                      </Link>
                    </Stack>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Container>
    </MainLayout>
  );
}
