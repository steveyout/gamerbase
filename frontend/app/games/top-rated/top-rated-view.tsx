'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import { useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { formatMetascore, formatUserRating10 } from 'src/utils/game-platform';
import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button';
import { GameRatingDialog } from 'src/components/imdb/game-rating-dialog';

export interface TopRatedGameItem {
  id: number;
  rank: number;
  title: string;
  slug: string;
  coverUrl: string | null;
  bannerUrl: string | null;
  genre: string | null;
  releaseDate: string | null;
  metacriticScore: number | string | null;
  userRating: number | string | null;
  ratingCount: number | null;
  developer: string | null;
  effectiveScore?: number;
}

const GENRE_FILTERS = [
  'All Genres',
  'Action',
  'RPG',
  'Open World',
  'Adventure',
  'Platform',
  'Shooter',
  'Strategy',
  'Racing',
  'Fighting',
];

export function TopRatedView() {
  const theme = useTheme();

  const [games, setGames] = useState<TopRatedGameItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGenre, setSelectedGenre] = useState('All Genres');
  const [searchQuery, setSearchQuery] = useState('');

  // Rating modal state
  const [ratingTarget, setRatingTarget] = useState<TopRatedGameItem | null>(null);

  const fetchTopRated = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedGenre !== 'All Genres') {
        params.set('genre', selectedGenre);
      }
      params.set('limit', '100');
      const res = await api.get(`/games/top-rated?${params.toString()}`);
      const items = res.data?.data || res.data?.games || (Array.isArray(res.data) ? res.data : []);
      setGames(items);
    } catch (err: any) {
      console.error('Failed to load top rated games:', err);
      setGames([]);
    } finally {
      setLoading(false);
    }
  }, [selectedGenre]);

  useEffect(() => {
    fetchTopRated();
  }, [fetchTopRated]);

  const filteredGames = games.filter((g) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return g.title.toLowerCase().includes(q) || (g.developer && g.developer.toLowerCase().includes(q));
  });

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: '#F5C518',
            color: '#000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: 16,
          }}
        >
          1
        </Box>
      );
    }
    if (rank === 2) {
      return (
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: '#E5E7EB',
            color: '#111827',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: 16,
          }}
        >
          2
        </Box>
      );
    }
    if (rank === 3) {
      return (
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            bgcolor: '#D97706',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: 16,
          }}
        >
          3
        </Box>
      );
    }
    return (
      <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.secondary', width: 36, textAlign: 'center' }}>
        {rank}
      </Typography>
    );
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Leaderboard Header */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box
            sx={{
              width: 6,
              height: 38,
              borderRadius: '3px',
              bgcolor: '#F5C518',
            }}
          />
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
            Top Rated Games
          </Typography>
        </Stack>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 720 }}>
          The definitive top 100 video games of all time, ranked purely by weighted player review scores and community votes.
        </Typography>
      </Box>

      {/* Genre Filter Pills & Search */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {GENRE_FILTERS.map((genre) => (
            <Chip
              key={genre}
              label={genre}
              clickable
              onClick={() => setSelectedGenre(genre)}
              color={selectedGenre === genre ? 'primary' : 'default'}
              variant={selectedGenre === genre ? 'filled' : 'outlined'}
              sx={{
                fontWeight: 700,
                borderRadius: 1.5,
                height: 32,
                ...(selectedGenre === genre && {
                  bgcolor: '#F5C518',
                  color: '#000',
                  borderColor: '#F5C518',
                  '&:hover': { bgcolor: '#E2B616' },
                }),
              }}
            />
          ))}
        </Stack>

        <TextField
          placeholder="Filter by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          sx={{ minWidth: 240 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="solar:magnifer-linear" sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      {/* Top 100 Games Ranking List */}
      {loading ? (
        <Stack spacing={2}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Skeleton width={36} height={36} variant="circular" />
                <Skeleton width={60} height={80} variant="rounded" />
                <Box sx={{ flexGrow: 1 }}>
                  <Skeleton width="40%" height={24} />
                  <Skeleton width="20%" height={16} sx={{ mt: 1 }} />
                </Box>
              </Stack>
            </Card>
          ))}
        </Stack>
      ) : filteredGames.length === 0 ? (
        <Card variant="outlined" sx={{ py: 8, textAlign: 'center', borderRadius: 2 }}>
          <Iconify icon="solar:cup-star-bold" width={54} sx={{ color: '#F5C518', mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            No games found matching your filter
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Try selecting another genre or clearing the search query.
          </Typography>
        </Card>
      ) : (
        <Stack spacing={1.5}>
          {filteredGames.map((game) => {
            const ratingInfo = formatUserRating10(game.effectiveScore ?? game.userRating ?? game.metacriticScore);
            const metascore = formatMetascore(game.metacriticScore);
            const releaseYear = game.releaseDate ? new Date(game.releaseDate).getFullYear() : null;

            return (
              <Card
                key={game.id}
                variant="outlined"
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#F5C518',
                    transform: 'translateX(4px)',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                  },
                }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                  spacing={2}
                >
                  {/* Left: Rank + Poster + Title & Meta */}
                  <Stack direction="row" spacing={{ xs: 1.5, sm: 2.5 }} alignItems="center" sx={{ flexGrow: 1, minWidth: 0 }}>
                    {/* Rank Badge */}
                    <Box sx={{ flexShrink: 0 }}>
                      {getRankBadge(game.rank)}
                    </Box>

                    {/* Poster with Ribbon */}
                    <Box
                      sx={{
                        position: 'relative',
                        width: { xs: 60, sm: 72 },
                        aspectRatio: '3/4',
                        borderRadius: 1.5,
                        overflow: 'hidden',
                        flexShrink: 0,
                        bgcolor: 'background.neutral',
                      }}
                    >
                      <Link href={`/games/${game.slug}`}>
                        <Box
                          component="img"
                          src={getSafeGameCover(game.coverUrl, game.slug || game.title)}
                          alt={game.title}
                          loading="lazy"
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                        />
                      </Link>
                      <Box sx={{ position: 'absolute', top: 0, left: 0 }}>
                        <GameWatchlistButton gameSlug={game.slug} gameTitle={game.title} variant="ribbon" />
                      </Box>
                    </Box>

                    {/* Title, Year, Developer */}
                    <Box sx={{ minWidth: 0 }}>
                      <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 900,
                            lineHeight: 1.3,
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {game.title}
                        </Typography>
                      </Link>

                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                        {releaseYear && (
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                            {releaseYear}
                          </Typography>
                        )}
                        {game.genre && (
                          <Chip
                            label={game.genre.split(',')[0]}
                            size="small"
                            sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                          />
                        )}
                        {game.developer && (
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                            by {game.developer}
                          </Typography>
                        )}
                      </Stack>
                    </Box>
                  </Stack>

                  {/* Right: Score + Rate + Watchlist Action */}
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={{ xs: 1.5, sm: 2.5 }}
                    sx={{ width: { xs: '100%', sm: 'auto' }, justifyContent: { xs: 'space-between', sm: 'flex-end' } }}
                  >
                    {/* Metascore if present */}
                    {metascore !== null && (
                      <Tooltip title={`Metascore: ${metascore}/100`}>
                        <Chip
                          label={metascore}
                          size="small"
                          sx={{
                            fontWeight: 900,
                            bgcolor: metascore >= 80 ? '#66CC33' : '#FFCC33',
                            color: '#000',
                            borderRadius: 1,
                            height: 24,
                          }}
                        />
                      </Tooltip>
                    )}

                    {/* Gamerbase Rating Score */}
                    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 80 }}>
                      <Iconify icon="eva:star-fill" width={24} sx={{ color: '#F5C518', flexShrink: 0 }} />
                      <Box>
                        <Stack direction="row" alignItems="baseline" spacing={0.25}>
                          <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1 }}>
                            {ratingInfo.value10 !== null ? ratingInfo.value10.toFixed(1) : '—'}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                            /10
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10, display: 'block' }}>
                          {(game.ratingCount || 0).toLocaleString()} votes
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Rate Button */}
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => setRatingTarget(game)}
                      startIcon={<Iconify icon="solar:star-outline" sx={{ color: '#F5C518' }} />}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 800,
                        fontSize: 12,
                        borderRadius: 1.5,
                        borderColor: 'divider',
                        color: 'text.secondary',
                        '&:hover': { borderColor: '#F5C518', color: '#F5C518' },
                      }}
                    >
                      Rate
                    </Button>

                    {/* Watchlist Quick Button */}
                    <GameWatchlistButton
                      gameSlug={game.slug}
                      gameTitle={game.title}
                      size="small"
                      showLabel
                    />
                  </Stack>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}

      {/* Rating Dialog */}
      {ratingTarget && (
        <GameRatingDialog
          open={Boolean(ratingTarget)}
          onClose={() => setRatingTarget(null)}
          gameSlug={ratingTarget.slug}
          gameTitle={ratingTarget.title}
          currentRating={null}
          onRatingSubmitted={() => {
            fetchTopRated();
          }}
        />
      )}
    </Container>
  );
}
