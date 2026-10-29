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

export const revalidate = 86400;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

async function getGame(slug: string) {
  try {
    const res = await fetch(`${API_URL}/games/${slug}`, {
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

  const canonicalUrl = `https://gamerbase.gg/games/${slug}/can-i-run-it`;

  return {
    title: `Can I Run ${game.title}? System Requirements & PC FPS Check`,
    description: `Check if your PC can run ${game.title}. Instant WebGL browser hardware probe, minimum vs recommended requirements, and target resolution clearance scores.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `Can I Run ${game.title}? PC Requirements & Compatibility Engine`,
      description: `Test your CPU, GPU, and RAM against official ${game.title} requirements.`,
      url: canonicalUrl,
      images: [
        {
          url: game.coverUrl || '/assets/gamerbase-app-icon.jpg',
          width: 600,
          height: 800,
          alt: `Can I run ${game.title}`,
        },
      ],
    },
  };
}

export default async function CanIRunItGamePage({ params }: Props) {
  const { slug } = await params;
  const game = await getGame(slug);

  if (!game) {
    notFound();
  }

  const minReq = game.requirements?.find((r: any) => r.tier === 'minimum');
  const recReq = game.requirements?.find((r: any) => r.tier === 'recommended');
  const ultraReq = game.requirements?.find((r: any) => r.tier === 'ultra');

  const breadcrumbs = [
    { name: 'Home', url: 'https://gamerbase.gg' },
    { name: 'Games', url: 'https://gamerbase.gg/games' },
    { name: game.title, url: `https://gamerbase.gg/games/${slug}` },
    { name: 'Can I Run It', url: `https://gamerbase.gg/games/${slug}/can-i-run-it` },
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
                Automatic WebGL GPU detection tests your PC against official developer requirements to predict 1080p, 1440p, and 4K performance clearance.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              component={Link}
              href={`/games/${slug}`}
              startIcon={<ArrowForwardIcon />}
              sx={{ fontWeight: 800, textTransform: 'none' }}
            >
              Game Overview
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="can_i_run_top" />

        <Box sx={{ mb: 4 }}>
          <HardwareProbeBar />
        </Box>

        <Box sx={{ mb: 4 }}>
          <InteractiveCompatibilityCard gameSlug={slug} gameTitle={game.title} />
        </Box>

        {/* Requirements Comparison Grid */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          {game.title} Official PC System Requirements
        </Typography>

        <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden', mb: 4 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'background.neutral' }}>
                  <TableCell sx={{ fontWeight: 900 }}>Hardware Component</TableCell>
                  <TableCell sx={{ fontWeight: 900 }}>Minimum (1080p 30 FPS)</TableCell>
                  <TableCell sx={{ fontWeight: 900 }}>Recommended (1080p/1440p 60 FPS)</TableCell>
                  {ultraReq && <TableCell sx={{ fontWeight: 900 }}>Ultra / 4K Ray Tracing</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Graphics Card (GPU)</TableCell>
                  <TableCell>{minReq?.gpuLabel || 'GTX 1060 (6GB) / RX 580'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>{recReq?.gpuLabel || 'RTX 2060 SUPER / RX 5700 XT'}</TableCell>
                  {ultraReq && <TableCell>{ultraReq.gpuLabel}</TableCell>}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Processor (CPU)</TableCell>
                  <TableCell>{minReq?.cpuLabel || 'Core i7-6700 / Ryzen 5 1600'}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>{recReq?.cpuLabel || 'Core i7-12700 / Ryzen 7 7800X3D'}</TableCell>
                  {ultraReq && <TableCell>{ultraReq.cpuLabel}</TableCell>}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>System Memory (RAM)</TableCell>
                  <TableCell>{minReq?.minRamGb || 12} GB RAM</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>{recReq?.minRamGb || 16} GB RAM</TableCell>
                  {ultraReq && <TableCell>{ultraReq.minRamGb || 32} GB RAM</TableCell>}
                </TableRow>
                <TableRow>
                  <TableCell sx={{ fontWeight: 800 }}>Storage Space</TableCell>
                  <TableCell>{minReq?.storageGb || 70} GB SSD</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>{recReq?.storageGb || 70} GB NVMe SSD</TableCell>
                  {ultraReq && <TableCell>{ultraReq.storageGb || 70} GB NVMe SSD</TableCell>}
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Modular Internal Linking: Popular GPU Benchmark Landing Pages */}
        <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
          Tested GPU Benchmark Clusters for {game.title}
        </Typography>

        <Grid container spacing={2} sx={{ mb: 4 }}>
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
                <Button
                  size="small"
                  variant="outlined"
                  fullWidth
                  component={Link}
                  href={`/games/${slug}/benchmarks/${item.slug}`}
                  endIcon={<ArrowForwardIcon sx={{ fontSize: 14 }} />}
                  sx={{ textTransform: 'none', fontWeight: 800 }}
                >
                  View Telemetry
                </Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>
    </MainLayout>
  );
}
