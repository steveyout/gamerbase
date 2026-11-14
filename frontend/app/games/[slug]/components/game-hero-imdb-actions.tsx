'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { useAuthContext } from 'src/auth/hooks';
import { api, getAuthToken } from 'src/utils/api';
import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button';
import { GameRatingDialog } from 'src/components/imdb/game-rating-dialog';

interface GameHeroImdbActionsProps {
  gameSlug: string;
  gameTitle: string;
  initialRating: number;
  initialRatingCount: number;
}

export function GameHeroImdbActions({
  gameSlug,
  gameTitle,
  initialRating,
  initialRatingCount,
}: GameHeroImdbActionsProps) {
  const theme = useTheme();
  const { user } = useAuthContext();

  const [currentRating, setCurrentRating] = useState(initialRating);
  const [currentCount, setCurrentCount] = useState(initialRatingCount);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [openRateDialog, setOpenRateDialog] = useState(false);

  // Fetch current user rating if authenticated
  useEffect(() => {
    let isMounted = true;
    async function fetchUserRating() {
      const token = getAuthToken();
      if (!token) return;
      try {
        const res = await api.get(`/games/${gameSlug}/watchlist`);
        if (isMounted && res.data?.data?.userRating) {
          setUserRating(res.data.data.userRating);
        }
      } catch (err) {
        // Silently continue if not found
      }
    }
    fetchUserRating();
    return () => {
      isMounted = false;
    };
  }, [gameSlug]);

  const handleRatingSubmitted = (newScore: number) => {
    setUserRating(newScore);
    // Optimistically adjust count if first time
    if (!userRating) {
      setCurrentCount((c) => c + 1);
    }
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: 'stretch', sm: 'center' }}
      spacing={2}
      sx={{ pt: 1, pb: 1 }}
    >
      {/* 1. Community Rating Score Card */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1,
          px: 1.5,
          borderRadius: 1.5,
          bgcolor: 'rgba(0,0,0,0.4)',
          border: '1px solid rgba(255,255,255,0.15)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Iconify icon="eva:star-fill" width={28} sx={{ color: '#F5C518', mr: 0.75 }} />
          <Box>
            <Stack direction="row" alignItems="baseline" spacing={0.5}>
              <Typography variant="h6" sx={{ fontWeight: 900, lineHeight: 1 }}>
                {currentRating > 0 ? currentRating.toFixed(1) : '–'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 700 }}>
                / 10
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, display: 'block' }}>
              {(currentCount || 0).toLocaleString()} votes
            </Typography>
          </Box>
        </Box>

        {/* Vertical divider */}
        <Box sx={{ width: '1px', height: 28, bgcolor: 'rgba(255,255,255,0.2)' }} />

        {/* User's Own Rating Button */}
        <Button
          size="small"
          onClick={() => setOpenRateDialog(true)}
          startIcon={
            <Iconify
              icon={userRating ? 'eva:star-fill' : 'solar:star-outline'}
              sx={{ color: userRating ? '#38BDF8' : 'rgba(255,255,255,0.8)' }}
            />
          }
          sx={{
            textTransform: 'none',
            color: userRating ? '#38BDF8' : 'rgba(255,255,255,0.9)',
            fontWeight: 800,
            fontSize: 12,
            px: 1,
            py: 0.5,
            borderRadius: 1,
            '&:hover': {
              bgcolor: 'rgba(255,255,255,0.1)',
            },
          }}
        >
          {userRating ? (
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="caption" sx={{ display: 'block', fontSize: 10, lineHeight: 1, color: 'rgba(255,255,255,0.6)' }}>
                YOUR RATING
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
                {userRating}/10
              </Typography>
            </Box>
          ) : (
            'Rate'
          )}
        </Button>
      </Box>

      {/* 2. IMDb Watchlist / Backlog Button */}
      <GameWatchlistButton
        gameSlug={gameSlug}
        gameTitle={gameTitle}
        size="medium"
        showLabel
      />

      {/* 3. Interactive 10-Star Rating Dialog Modal */}
      <GameRatingDialog
        open={openRateDialog}
        onClose={() => setOpenRateDialog(false)}
        gameSlug={gameSlug}
        gameTitle={gameTitle}
        currentRating={userRating}
        onRatingSubmitted={handleRatingSubmitted}
      />
    </Stack>
  );
}
