'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { formatMetascore } from 'src/utils/game-platform';
import { useHardwareProbe } from 'src/hooks/use-hardware-probe';
import { estimateGameForRig } from 'src/utils/rig-compatibility';
import { GameWatchlistButton } from './game-watchlist-button';

export interface SimilarGameItem {
  id: number;
  title: string;
  slug: string;
  coverUrl: string | null;
  bannerUrl: string | null;
  genre: string | null;
  userRating: number | string | null;
  ratingCount: number | null;
  metacriticScore: number | string | null;
  releaseDate: string | null;
  developer: string | null;
  similarityReason?: string;
  matchReason?: string;
  matchPercent?: number;
  requirements?: any[];
  crack?: any;
  igdbMeta?: any;
}

interface GameMoreLikeThisProps {
  gameSlug: string;
  gameTitle: string;
}

export function GameMoreLikeThis({ gameSlug, gameTitle }: GameMoreLikeThisProps) {
  const theme = useTheme();
  const { hardware } = useHardwareProbe();
  const [games, setGames] = useState<SimilarGameItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchSimilar() {
      try {
        setLoading(true);
        const res = await api.get(`/games/${gameSlug}/similar?limit=6`);
        if (isMounted) {
          const list = res.data?.recommendations || res.data?.data || [];
          setGames(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error('Failed to fetch similar games:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchSimilar();
    return () => {
      isMounted = false;
    };
  }, [gameSlug]);

  if (!loading && games.length === 0) {
    return null;
  }

  return (
    <Box sx={{ my: 4 }}>
      {/* Section Header with IMDb Style */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2.5 }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 5,
              height: 28,
              borderRadius: '2px',
              bgcolor: '#F5C518',
            }}
          />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
              More Like This
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Games matching {gameTitle}&apos;s genre DNA, mechanics, and gamer community ratings
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* Grid of Similar Games */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(4, 1fr)',
            lg: 'repeat(6, 1fr)',
          },
          gap: 2,
        }}
      >
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Card
                key={i}
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  overflow: 'hidden',
                  bgcolor: 'background.paper',
                }}
              >
                <Skeleton variant="rectangular" sx={{ aspectRatio: '3/4', width: '100%' }} />
                <Box sx={{ p: 1.5 }}>
                  <Skeleton width="80%" height={20} />
                  <Skeleton width="50%" height={16} sx={{ mt: 1 }} />
                  <Skeleton width="100%" height={28} sx={{ mt: 1.5 }} />
                </Box>
              </Card>
            ))
          : games.map((item) => {
              const rating = Number(item.userRating || 0);
              const normalizedRating = rating > 10 ? rating / 10 : rating;
              const metascore = formatMetascore(item.metacriticScore);
              const releaseYear = item.releaseDate ? new Date(item.releaseDate).getFullYear() : null;
              const reasonLabel = item.matchReason || item.similarityReason;
              const rigEst = estimateGameForRig(item, hardware);

              return (
                <Card
                  key={item.id}
                  variant="outlined"
                  sx={{
                    borderRadius: 2,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    bgcolor: 'background.paper',
                    transition: 'all 0.25s ease',
                    position: 'relative',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      borderColor: '#F5C518',
                      boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.3)}`,
                    },
                  }}
                >
                  {/* Poster Image */}
                  <Box sx={{ position: 'relative', width: '100%', aspectRatio: '3/4', bgcolor: 'background.neutral' }}>
                    <Link href={`/games/${item.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                      <Box
                        component="img"
                        src={getSafeGameCover(item.coverUrl, item.slug || item.title)}
                        alt={item.title}
                        loading="lazy"
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </Link>

                    {/* Watchlist Ribbon on Poster */}
                    <GameWatchlistButton gameSlug={item.slug} gameTitle={item.title} variant="ribbon" />

                    {/* Metascore Chip on Top Left if available */}
                    {metascore !== null && (
                      <Chip
                        label={metascore}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                          height: 22,
                          fontSize: 11,
                          fontWeight: 900,
                          bgcolor: metascore >= 80 ? '#66CC33' : '#FFCC33',
                          color: '#000',
                          borderRadius: 0.75,
                          zIndex: 2,
                        }}
                      />
                    )}

                    {/* Match % Chip on Bottom Left */}
                    {item.matchPercent && (
                      <Chip
                        label={`${item.matchPercent}% Match`}
                        size="small"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          left: 8,
                          height: 20,
                          fontSize: 10.5,
                          fontWeight: 800,
                          bgcolor: 'rgba(15, 23, 42, 0.86)',
                          color: '#FDE68A',
                          border: '1px solid rgba(251, 191, 36, 0.4)',
                          borderRadius: 0.75,
                          zIndex: 2,
                        }}
                      />
                    )}
                  </Box>

                  {/* Card Body */}
                  <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between' }}>
                    <Box>
                      {/* Rating row */}
                      <Stack direction="row" alignItems="center" spacing={0.6} sx={{ mb: 0.5 }}>
                        <Iconify icon="eva:star-fill" width={16} sx={{ color: '#F5C518' }} />
                        <Typography variant="body2" sx={{ fontWeight: 800, color: 'text.primary' }}>
                          {normalizedRating > 0 ? normalizedRating.toFixed(1) : '–'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                          / 10
                        </Typography>
                      </Stack>

                      {/* Title */}
                      <Link href={`/games/${item.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 800,
                            lineHeight: 1.25,
                            mb: 0.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {item.title}
                        </Typography>
                      </Link>

                      {/* Genre & Year */}
                      <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                        {item.genre && (
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                            {item.genre.split(',')[0]}
                          </Typography>
                        )}
                        {releaseYear && (
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                            • {releaseYear}
                          </Typography>
                        )}
                      </Stack>

                      {/* Similarity Reason & Live FPS Badges */}
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                        {reasonLabel && (
                          <Chip
                            size="small"
                            variant="outlined"
                            label={reasonLabel}
                            sx={{
                              height: 20,
                              fontSize: 10.5,
                              fontWeight: 700,
                              borderColor: alpha('#F5C518', 0.45),
                              color: 'text.secondary',
                              maxWidth: '100%',
                            }}
                          />
                        )}
                        {rigEst && (
                          <Chip
                            size="small"
                            color={rigEst.badgeColor}
                            variant="outlined"
                            label={rigEst.badgeLabel}
                            sx={{ height: 20, fontSize: 10.5, fontWeight: 800 }}
                          />
                        )}
                      </Stack>
                    </Box>

                    {/* Bottom Action: Watchlist + Compare */}
                    <Stack spacing={0.75} sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                      <GameWatchlistButton
                        gameSlug={item.slug}
                        gameTitle={item.title}
                        size="small"
                        fullWidth
                        showLabel
                      />
                      <Button
                        component={Link}
                        href={`/compare/${gameSlug}-vs-${item.slug}`}
                        size="small"
                        variant="outlined"
                        color="inherit"
                        fullWidth
                        sx={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          textTransform: 'none',
                          py: 0.35,
                          borderColor: 'divider',
                        }}
                      >
                        Compare
                      </Button>
                    </Stack>
                  </Box>
                </Card>
              );
            })}
      </Box>
    </Box>
  );
}
