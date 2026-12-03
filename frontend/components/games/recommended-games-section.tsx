'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import SpeedIcon from '@mui/icons-material/Speed';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MemoryIcon from '@mui/icons-material/Memory';
import TuneIcon from '@mui/icons-material/Tune';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { formatMetascore, formatUserRating10 } from 'src/utils/game-platform';
import { useHardwareProbe } from 'src/hooks/use-hardware-probe';
import { estimateGameForRig } from 'src/utils/rig-compatibility';
import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button';

type RecommendationMode = 'rig_optimal' | 'all' | 'well_optimized' | 'drm_free';

const MODE_OPTIONS: Array<{ id: RecommendationMode; label: string }> = [
  { id: 'rig_optimal', label: '60+ FPS on My PC' },
  { id: 'all', label: 'Best Overall Match' },
  { id: 'well_optimized', label: 'Well-Optimized Gems' },
  { id: 'drm_free', label: 'DRM-Free Picks' },
];

export interface RecommendedGamesSectionProps {
  title?: string;
  subtitle?: string;
  favoriteGenres?: string[];
  excludeSlugs?: string[];
  compact?: boolean;
}

export function RecommendedGamesSection({
  title = 'Recommended For You & Your Rig',
  subtitle,
  favoriteGenres = [],
  excludeSlugs = [],
  compact = false,
}: RecommendedGamesSectionProps) {
  const { hardware, openRigModal } = useHardwareProbe();
  const [mode, setMode] = useState<RecommendationMode>('rig_optimal');
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const genresParam = useMemo(
    () =>
      favoriteGenres
        .map((g) => g.trim())
        .filter(Boolean)
        .slice(0, 8)
        .join(','),
    [favoriteGenres]
  );

  const excludeParam = useMemo(
    () =>
      excludeSlugs
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 40)
        .join(','),
    [excludeSlugs]
  );

  const gpuTier = Number(hardware?.gpuTier || 55);
  const cpuTier = Number(hardware?.cpuTier || 55);
  const ramGb = Number(hardware?.ramGb || 16);
  const targetRes = String(hardware?.targetResolution || '1080p').toLowerCase();

  useEffect(() => {
    let active = true;
    async function loadRecommendations() {
      try {
        setLoading(true);
        const params = new URLSearchParams({
          gpuTier: String(gpuTier),
          cpuTier: String(cpuTier),
          ramGb: String(ramGb),
          targetRes,
          mode,
          limit: '6',
        });
        if (genresParam) params.set('genres', genresParam);
        if (excludeParam) params.set('excludeSlugs', excludeParam);

        const res = await api.get(`/games/recommendations?${params.toString()}`);
        const list = res.data?.recommendations || res.data?.data || [];
        if (active) {
          setGames(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error('Failed to load personalized recommendations:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRecommendations();
    return () => {
      active = false;
    };
  }, [gpuTier, cpuTier, ramGb, targetRes, mode, genresParam, excludeParam]);

  if (!loading && games.length === 0) {
    return null;
  }

  const rigLabel = hardware?.selectedGpuModel
    ? `${hardware.selectedGpuModel} @ ${targetRes.toUpperCase()}`
    : `${targetRes.toUpperCase()} Baseline Profile`;

  const resolvedSubtitle =
    subtitle ||
    `Tailored to your ${rigLabel}, community scores, and favorite genres.`;

  return (
    <Box sx={{ my: compact ? 3 : 2 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ md: 'center' }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
            <AutoAwesomeIcon color="primary" />
            <Typography variant={compact ? 'h5' : 'h4'} component="h2" sx={{ fontWeight: 800 }}>
              {title}
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {resolvedSubtitle}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            startIcon={<TuneIcon sx={{ fontSize: 16 }} />}
            onClick={openRigModal}
            sx={{ fontWeight: 700, textTransform: 'none', borderColor: 'divider' }}
          >
            {hardware?.selectedGpuModel ? 'Change PC' : 'Set My PC'}
          </Button>
          {!compact && (
            <Button
              size="small"
              variant="outlined"
              endIcon={<ArrowForwardIcon />}
              component={Link}
              href="/games"
              sx={{ fontWeight: 600, textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              Explore Catalog
            </Button>
          )}
        </Stack>
      </Stack>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
        {MODE_OPTIONS.map((option) => (
          <Chip
            key={option.id}
            label={option.label}
            clickable
            size="small"
            color={mode === option.id ? 'primary' : 'default'}
            variant={mode === option.id ? 'filled' : 'outlined'}
            onClick={() => setMode(option.id)}
            sx={{ fontWeight: 700 }}
          />
        ))}
      </Stack>

      <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
        {loading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <Grid item xs={6} sm={6} md={4} key={`rec-skel-${idx}`}>
                <Card variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
                  <Skeleton variant="rectangular" sx={{ width: '100%', height: 'auto', aspectRatio: { xs: '4 / 3', sm: '16 / 10' } }} />
                  <Box sx={{ p: { xs: 1.25, sm: 2 } }}>
                    <Skeleton width="45%" height={16} />
                    <Skeleton width="80%" height={24} sx={{ my: 0.75 }} />
                    <Skeleton width="100%" height={42} sx={{ mb: 1.5 }} />
                    <Skeleton width="100%" height={32} />
                  </Box>
                </Card>
              </Grid>
            ))
          : games.map((game) => {
              const metascore = formatMetascore(game.metacriticScore);
              const ratingInfo = formatUserRating10(game.userRating);
              const reqs = Array.isArray(game.requirements) ? game.requirements : [];
              const recReq =
                reqs.find((r: any) => r.tier === 'recommended') || reqs[0] || {};
              const rigEst = estimateGameForRig(game, hardware);
              const reasonText =
                game.matchReason ||
                game.similarityReason ||
                (game.estimatedFps ? `~${game.estimatedFps} FPS @ ${targetRes.toUpperCase()}` : 'Top Rated');

              return (
                <Grid item xs={6} sm={6} md={4} key={game.slug}>
                  <Card
                    component="article"
                    variant="outlined"
                    sx={{
                      containerType: 'inline-size',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 2.5,
                      overflow: 'hidden',
                      bgcolor: 'background.paper',
                      borderColor: 'divider',
                      transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        borderColor: 'primary.main',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'grey.900' }}>
                      <Box
                        component="img"
                        src={getSafeGameCover(game.coverUrl, game.slug || game.title)}
                        alt={game.title}
                        loading="lazy"
                        sx={{
                          width: '100%',
                          aspectRatio: { xs: '4 / 3', sm: '16 / 10' },
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'linear-gradient(to top, rgba(10, 14, 23, 0.88) 0%, rgba(10, 14, 23, 0.15) 50%, rgba(10, 14, 23, 0.45) 100%)',
                          pointerEvents: 'none',
                        }}
                      />

                      <GameWatchlistButton
                        gameSlug={game.slug}
                        gameTitle={game.title}
                        variant="ribbon"
                      />

                      {game.matchPercent && (
                        <Chip
                          size="small"
                          label={`${game.matchPercent}% Match`}
                          sx={{
                            position: 'absolute',
                            top: { xs: 8, sm: 10 },
                            right: { xs: 8, sm: 10 },
                            height: { xs: 20, sm: 22 },
                            fontWeight: 800,
                            fontSize: { xs: 10, sm: 11 },
                            bgcolor: 'rgba(15, 23, 42, 0.88)',
                            color: '#6EE7B7',
                            border: '1px solid rgba(52, 211, 153, 0.45)',
                            zIndex: 2,
                          }}
                        />
                      )}

                      {metascore !== null && (
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: { xs: 8, sm: 10 },
                            left: { xs: 8, sm: 10 },
                            px: { xs: 0.7, sm: 0.85 },
                            py: 0.25,
                            borderRadius: 1,
                            bgcolor: metascore >= 75 ? '#15803D' : metascore >= 50 ? '#A16207' : '#B91C1C',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: { xs: 10.5, sm: 11.5 },
                            zIndex: 2,
                          }}
                        >
                          {metascore}{' '}
                          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                            Metascore
                          </Box>
                        </Box>
                      )}

                      <Chip
                        size="small"
                        label={reasonText}
                        sx={{
                          display: { xs: 'none', sm: 'inline-flex' },
                          position: 'absolute',
                          bottom: 10,
                          right: 10,
                          height: 22,
                          fontWeight: 700,
                          fontSize: 10.5,
                          bgcolor: 'rgba(15, 23, 42, 0.88)',
                          color: '#E2E8F0',
                          border: '1px solid rgba(148, 163, 184, 0.35)',
                          zIndex: 2,
                        }}
                      />
                    </Box>

                    <Box sx={{ p: { xs: 1.25, sm: 2 }, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="caption" noWrap sx={{ color: 'text.secondary', fontWeight: 500, fontSize: { xs: 10.5, sm: 12 } }}>
                        {game.genre || 'Action'} • {game.developer || 'PC Release'}
                      </Typography>
                      <Typography
                        variant="h6"
                        component="h3"
                        sx={{
                          fontWeight: 700,
                          my: 0.5,
                          fontSize: { xs: 13.5, sm: 16.5 },
                          lineHeight: 1.3,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          minHeight: { xs: '2.6em', sm: 'auto' },
                        }}
                      >
                        {game.title}
                      </Typography>

                      <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: { xs: 1, sm: 1.5 } }}>
                        <Rating
                          value={ratingInfo.stars5}
                          precision={0.1}
                          size="small"
                          readOnly
                          sx={{
                            color: 'warning.main',
                            '& .MuiRating-icon': { fontSize: { xs: 13, sm: 18 } },
                          }}
                        />
                        <Typography variant="caption" sx={{ fontWeight: 600, fontSize: { xs: 10.5, sm: 12 }, color: 'text.secondary' }}>
                          {ratingInfo.label}
                        </Typography>
                        {rigEst && (
                          <Chip
                            size="small"
                            color={rigEst.badgeColor}
                            variant="outlined"
                            label={rigEst.badgeLabel}
                            sx={{ ml: { xs: 0, sm: 'auto' }, fontWeight: 800, fontSize: { xs: 10, sm: 11 }, height: { xs: 20, sm: 22 } }}
                          />
                        )}
                      </Stack>

                      <Box
                        sx={{
                          p: { xs: 1, sm: 1.25 },
                          borderRadius: 1.5,
                          bgcolor: 'background.neutral',
                          border: '1px solid',
                          borderColor: 'divider',
                          mb: { xs: 1.25, sm: 2 },
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: { xs: 10, sm: 10.5 }, fontWeight: 600 }}>
                            Recommended GPU
                          </Typography>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{ fontWeight: 600, fontFamily: 'monospace', fontSize: { xs: 11, sm: 12 } }}
                          >
                            {recReq.gpuLabel || 'Specs verified'}
                          </Typography>
                        </Box>
                        <MemoryIcon sx={{ display: { xs: 'none', sm: 'block' }, color: 'primary.main', opacity: 0.85, fontSize: 20, flexShrink: 0 }} />
                      </Box>

                      <Box sx={{ mt: 'auto', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.2fr 1fr' }, gap: { xs: 0.75, sm: 1 } }}>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          startIcon={<SpeedIcon sx={{ fontSize: 16 }} />}
                          component={Link}
                          href={`/games/${game.slug}/can-i-run-it`}
                          sx={{ fontWeight: 600, fontSize: { xs: 11.5, sm: 12 }, py: { xs: 0.5, sm: 0.6 }, textTransform: 'none', whiteSpace: 'nowrap' }}
                        >
                          Can I Run It?
                        </Button>
                        <Button
                          variant="outlined"
                          color="inherit"
                          size="small"
                          component={Link}
                          href={`/games/${game.slug}`}
                          sx={{
                            fontWeight: 600,
                            fontSize: { xs: 11.5, sm: 12 },
                            py: { xs: 0.5, sm: 0.6 },
                            textTransform: 'none',
                            whiteSpace: 'nowrap',
                            borderColor: 'divider',
                          }}
                        >
                          Details
                        </Button>
                      </Box>
                    </Box>
                  </Card>
                </Grid>
              );
            })}
      </Grid>
    </Box>
  );
}
