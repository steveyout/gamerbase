'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Unstable_Grid2';
import Skeleton from '@mui/material/Skeleton';

import { MainLayout } from 'src/layouts/main';
import { Iconify } from 'src/components/iconify';
import { AnimatedCounter } from 'src/components/animate/animated-counter';
import { paths } from 'src/routes/paths';
import { api } from 'src/utils/api';

// ----------------------------------------------------------------------

const CORE_PILLARS = [
  {
    icon: 'solar:cpu-bolt-bold-duotone',
    title: 'Hardware Compatibility Engine',
    description:
      'Instant CPU, GPU, and RAM performance tier evaluation against official developer minimum and recommended requirements across 1080p, 1440p, and 4K targets.',
    href: paths.canIRunIt,
    cta: 'Launch Compatibility Engine',
  },
  {
    icon: 'solar:graph-up-bold-duotone',
    title: 'Community Benchmarks',
    description:
      'Real-world average FPS, 1% low, and 0.1% low frame-pacing results submitted by PC gamers and reviewed by moderators.',
    href: paths.benchmarks,
    cta: 'Browse Benchmarks',
  },
  {
    icon: 'solar:shield-keyhole-bold-duotone',
    title: 'DRM & Anti-Cheat Database',
    description:
      'Technical tracking for Denuvo, store DRM wrappers, kernel anti-cheat systems, and DRM-Free releases with Linux Proton and performance notes.',
    href: paths.drmTracker,
    cta: 'Open DRM Database',
  },
  {
    icon: 'solar:chat-round-dots-bold-duotone',
    title: 'Technical Community & Shader Fixes',
    description:
      'Dedicated PC optimization boards for UE5 shader stutter workarounds, DLSS/FSR frame generation configs, and Linux/SteamOS Proton tweaks.',
    href: paths.community.root,
    cta: 'Join Community Deck',
  },
];

export default function AboutPage() {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get('/platform-stats')
      .then((res) => {
        if (active && res.data) {
          setStats(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <MainLayout>
      <Box
        sx={{
          py: { xs: 8, md: 12 },
        }}
      >
        <Container maxWidth="lg">
          {/* HERO */}
          <Stack spacing={2.5} alignItems="center" textAlign="center" sx={{ mb: 8 }}>
            <Chip
              label="ABOUT GAMERBASE"
              color="primary"
              size="small"
              sx={{ fontWeight: 900, letterSpacing: 1 }}
            />
            <Typography variant="h2" component="h1" sx={{ fontWeight: 900, maxWidth: 800 }}>
              Built for PC Gamers &amp; Hardware Enthusiasts
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 680, lineHeight: 1.7 }}>
              GamerBase brings together game system requirements, community 1% low FPS benchmarks, DRM and anti-cheat compatibility info, and PC hardware calculators in one place.
            </Typography>
          </Stack>

          {/* LIVE PLATFORM METRICS */}
          <Grid container spacing={3} sx={{ mb: 8 }}>
            <Grid xs={6} md={3}>
              <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h3" sx={{ fontWeight: 900, color: 'primary.main' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={84} height={52} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(stats?.totalGames ?? 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  INDEXED PC GAMES
                </Typography>
              </Card>
            </Grid>
            <Grid xs={6} md={3}>
              <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h3" sx={{ fontWeight: 900, color: 'success.main' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={84} height={52} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(stats?.totalBenchmarks ?? 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  BENCHMARK RUNS
                </Typography>
              </Card>
            </Grid>
            <Grid xs={6} md={3}>
              <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h3" sx={{ fontWeight: 900, color: 'info.main' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={84} height={52} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number((stats?.totalCpus ?? 0) + (stats?.totalGpus ?? 0))} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  BENCHMARKED CPUS & GPUS
                </Typography>
              </Card>
            </Grid>
            <Grid xs={6} md={3}>
              <Card sx={{ p: 3, textAlign: 'center', borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h3" sx={{ fontWeight: 900, color: 'warning.main' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={84} height={52} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(stats?.totalDiscussions ?? 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                  OPTIMIZATION THREADS
                </Typography>
              </Card>
            </Grid>
          </Grid>

          {/* CORE PILLARS */}
          <Grid container spacing={3}>
            {CORE_PILLARS.map((pillar) => (
              <Grid key={pillar.title} xs={12} md={6}>
                <Card
                  sx={{
                    p: 4,
                    height: '100%',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <Box>
                    <Iconify icon={pillar.icon} width={40} sx={{ color: 'primary.main', mb: 2 }} />
                    <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>
                      {pillar.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 3 }}>
                      {pillar.description}
                    </Typography>
                  </Box>
                  <Box>
                    <Button
                      component={Link}
                      href={pillar.href}
                      variant="outlined"
                      endIcon={<Iconify icon="solar:arrow-right-bold" />}
                      sx={{ fontWeight: 800 }}
                    >
                      {pillar.cta}
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </MainLayout>
  );
}
