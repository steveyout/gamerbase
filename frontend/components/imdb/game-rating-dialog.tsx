'use client';

import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { playNotificationSound } from 'src/utils/notification-sound';

const STAR_LABELS: Record<number, string> = {
  1: '1 - Appalling 🤢',
  2: '2 - Terrible 🤮',
  3: '3 - Bad 👎',
  4: '4 - Poor ⚠️',
  5: '5 - Average 😐',
  6: '6 - Fine 🙂',
  7: '7 - Good 👍',
  8: '8 - Great 🔥',
  9: '9 - Superb 🚀',
  10: '10 - Masterpiece 👑',
};

export interface GameRatingDialogProps {
  open: boolean;
  onClose: () => void;
  gameId?: number | string;
  gameSlug?: string;
  gameTitle: string;
  currentRating?: number | null;
  onRatingSubmitted?: (newRating: number) => void;
}

export function GameRatingDialog({
  open,
  onClose,
  gameId,
  gameSlug,
  gameTitle,
  currentRating = null,
  onRatingSubmitted,
}: GameRatingDialogProps) {
  const theme = useTheme();
  const { authenticated } = useAuthContext();
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState<number>(currentRating || 0);
  const [submitting, setSubmitting] = useState(false);

  const identifier = gameSlug || gameId;
  const activeDisplayRating = hoverRating !== null ? hoverRating : selectedRating;

  const handleSubmitRating = async (ratingToSubmit = selectedRating) => {
    if (!ratingToSubmit || ratingToSubmit < 1 || ratingToSubmit > 10) {
      toast.warning('Please select a star rating between 1 and 10');
      return;
    }

    if (!authenticated) {
      toast.warning('Please sign in to rate games');
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();

      // Submit rating through review/watchlist endpoint
      const res = await fetch(`${apiUrl}/games/${identifier}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
        body: JSON.stringify({
          rating: ratingToSubmit,
          content: 'User rating via Gamerbase Star Rating',
        }),
      });

      if (res.ok) {
        setSelectedRating(ratingToSubmit);
        if (onRatingSubmitted) onRatingSubmitted(ratingToSubmit);
        playNotificationSound('reward');
        toast.success(`Rated ${gameTitle} ${ratingToSubmit}/10 Stars!`);
        onClose();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to submit rating');
      }
    } catch {
      toast.error('Network error submitting rating');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          p: 2,
          bgcolor: 'background.paper',
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(245, 197, 24, 0.12), transparent 70%)',
          border: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
        <Stack direction="row" alignItems="center" justifyContent="center" spacing={1} sx={{ mb: 1 }}>
          <Iconify icon="eva:star-fill" width={32} sx={{ color: '#F5C518' }} />
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            RATE THIS GAME
          </Typography>
        </Stack>
        <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
          {gameTitle}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ textAlign: 'center', py: 3 }}>
        {/* Active rating score callout */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              color: activeDisplayRating > 0 ? '#F5C518' : 'text.disabled',
              lineHeight: 1,
            }}
          >
            {activeDisplayRating > 0 ? activeDisplayRating : '?'}
            <Typography component="span" variant="h5" sx={{ color: 'text.secondary', ml: 0.5 }}>
              / 10
            </Typography>
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 800,
              mt: 1,
              color: activeDisplayRating > 0 ? 'primary.main' : 'text.disabled',
              minHeight: 24,
            }}
          >
            {activeDisplayRating > 0 ? STAR_LABELS[activeDisplayRating] : 'Click or hover stars to score'}
          </Typography>
        </Box>

        {/* 10 Star Buttons Row */}
        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={0.5}
          sx={{
            py: 1.5,
            px: 1,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.background.default, 0.6),
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          {Array.from({ length: 10 }).map((_, index) => {
            const starValue = index + 1;
            const isFilled = activeDisplayRating >= starValue;

            return (
              <IconButton
                key={starValue}
                size="small"
                onMouseEnter={() => setHoverRating(starValue)}
                onMouseLeave={() => setHoverRating(null)}
                onClick={() => {
                  setSelectedRating(starValue);
                  handleSubmitRating(starValue);
                }}
                disabled={submitting}
                sx={{
                  p: { xs: 0.25, sm: 0.5 },
                  color: isFilled ? '#F5C518' : 'text.disabled',
                  transition: 'transform 0.15s ease',
                  '&:hover': {
                    transform: 'scale(1.25)',
                    color: '#F5C518',
                  },
                }}
              >
                <Iconify
                  icon={isFilled ? 'eva:star-fill' : 'solar:star-outline'}
                  width={24}
                />
              </IconButton>
            );
          })}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', px: 2, pb: 1 }}>
        <Button onClick={onClose} color="inherit" disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => handleSubmitRating()}
          disabled={submitting || selectedRating === 0}
          startIcon={submitting && <CircularProgress size={16} color="inherit" />}
          sx={{
            bgcolor: '#F5C518',
            color: '#000000',
            fontWeight: 800,
            borderRadius: 1.5,
            px: 3,
            '&:hover': { bgcolor: '#E2B616' },
          }}
        >
          Rate {selectedRating > 0 ? `${selectedRating}/10` : ''}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
