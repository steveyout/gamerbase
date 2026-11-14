'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { useAuthContext } from 'src/auth/hooks';
import { api, getAuthToken } from 'src/utils/api';
import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button';
import { GameRatingDialog } from 'src/components/imdb/game-rating-dialog';

interface GameHeroImdbActionsProps {
  gameId: number | string;
  gameSlug: string;
  gameTitle: string;
  initialRating?: number;
  initialRatingCount?: number;
}

export function GameHeroImdbActions({
  gameId,
  gameSlug,
  gameTitle,
  initialRating = 0,
  initialRatingCount = 0,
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
        const userScore = res.data?.userReview?.rating || res.data?.watchlist?.rating;
        if (isMounted && userScore) {
          setUserRating(userScore);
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
      sx={{ mt: 3, mb: 1 }}
    >
      {/* 1. Quick Watchlist / Backlog Status Picker */}
      <GameWatchlistButton
        gameId={gameId}
        gameSlug={gameSlug}
        gameTitle={gameTitle}
        variant="button"
        size="medium"
        sx={{
          minWidth: { sm: 190 },
          boxShadow: `0 4px 16px ${alpha(theme.palette.primary.main, 0.28)}`,
        }}
      />

      {/* 2. Rate Game (IMDb 10-Star Style) */}
      <Tooltip
        title={
          userRating
            ? `You rated this ${userRating}/10 stars. Click to edit your score.`
            : 'Rate this game on Gamerbase out of 10 stars'
        }
        arrow
      >
        <Button
          variant="outlined"
          color={userRating ? 'warning' : 'inherit'}
          startIcon={
            <Iconify
              icon={userRating ? 'solar:star-bold' : 'solar:star-linear'}
              width={20}
              sx={{ color: userRating ? '#FFAB00' : 'inherit' }}
            />
          }
          onClick={() => setOpenRateDialog(true)}
          sx={{
            py: 1,
            px: 2,
            borderRadius: 1.5,
            fontWeight: 800,
            letterSpacing: 0.2,
            borderColor: userRating ? alpha('#FFAB00', 0.5) : alpha(theme.palette.grey[500], 0.32),
            bgcolor: userRating ? alpha('#FFAB00', 0.08) : 'transparent',
            '&:hover': {
              borderColor: '#FFAB00',
              bgcolor: alpha('#FFAB00', 0.14),
            },
          }}
        >
          {userRating ? (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <span>Your Rating:</span>
              <Typography component="span" sx={{ fontWeight: 900, color: '#FFAB00' }}>
                {userRating}/10
              </Typography>
            </Stack>
          ) : (
            'Rate This Game'
          )}
        </Button>
      </Tooltip>

      {/* 3. Rating Dialog */}
      <GameRatingDialog
        open={openRateDialog}
        onClose={() => setOpenRateDialog(false)}
        gameId={gameId}
        gameSlug={gameSlug}
        gameTitle={gameTitle}
        currentRating={userRating}
        onRatingSubmitted={handleRatingSubmitted}
      />
    </Stack>
  );
}
