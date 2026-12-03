'use client';

import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { playNotificationSound } from 'src/utils/notification-sound';

const STAR_LABELS: Record<number, string> = {
  1: '1 - Appalling',
  2: '2 - Terrible',
  3: '3 - Bad',
  4: '4 - Poor',
  5: '5 - Average',
  6: '6 - Fine',
  7: '7 - Good',
  8: '8 - Great',
  9: '9 - Superb',
  10: '10 - Masterpiece',
};

const PLATFORMS = [
  'PC (Steam/Epic)',
  'PlayStation 5',
  'Xbox Series X/S',
  'Nintendo Switch',
  'Steam Deck / Handheld',
];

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
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewPlatform, setReviewPlatform] = useState('PC (Steam/Epic)');
  const [hoursPlayed, setHoursPlayed] = useState('25');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentRating && currentRating > 0) {
      setSelectedRating(currentRating);
    }
  }, [currentRating]);

  const identifier = gameSlug || gameId;
  const activeDisplayRating = hoverRating !== null ? hoverRating : selectedRating;
  const trimmedReview = reviewContent.trim();

  const handleSubmitRating = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!selectedRating || selectedRating < 1 || selectedRating > 10) {
      toast.warning('Please select a star rating between 1 and 10');
      return;
    }

    if (!authenticated) {
      toast.warning('Please sign in to rate and review games');
      return;
    }

    if (trimmedReview.length > 0 && trimmedReview.length < 5) {
      toast.warning(
        'Please enter at least 5 characters for your written review, or leave it blank to submit stars only'
      );
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();

      const payload: Record<string, any> = {
        rating: selectedRating,
        content: trimmedReview || 'User rating on GamerBase',
      };

      if (trimmedReview.length > 0) {
        if (reviewTitle.trim()) payload.title = reviewTitle.trim();
        payload.isSpoiler = isSpoiler;
        payload.platform = reviewPlatform;
        if (hoursPlayed) payload.hoursPlayed = Number(hoursPlayed);
      }

      const res = await fetch(`${apiUrl}/games/${identifier}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        if (onRatingSubmitted) onRatingSubmitted(selectedRating);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('gamerbase:review-submitted', {
              detail: { identifier: String(identifier || '') },
            })
          );
        }
        playNotificationSound('reward');
        toast.success(
          trimmedReview
            ? `Published ${selectedRating}/10 rating & review for ${gameTitle}!`
            : `Rated ${gameTitle} ${selectedRating}/10 Stars!`
        );
        setReviewTitle('');
        setReviewContent('');
        setIsSpoiler(false);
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
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          p: 1,
          bgcolor: 'background.paper',
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(245, 197, 24, 0.12), transparent 70%)',
          border: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1, pr: 6, position: 'relative' }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
          <Iconify icon="eva:star-fill" width={28} sx={{ color: '#F5C518' }} />
          <Typography variant="h6" component="div" sx={{ fontWeight: 900 }}>
            Rate &amp; Review {gameTitle}
          </Typography>
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          Pick a 1–10 star score, and optionally add your gameplay &amp; performance review.
        </Typography>
        <IconButton
          aria-label="Close rating dialog"
          onClick={onClose}
          disabled={submitting}
          sx={{ position: 'absolute', right: 12, top: 12 }}
        >
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </DialogTitle>

      <form onSubmit={handleSubmitRating}>
        <DialogContent sx={{ py: 2 }}>
          <Stack spacing={2.5}>
            {/* Active rating score callout */}
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="h2"
                component="div"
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
                  mt: 0.75,
                  color: activeDisplayRating > 0 ? 'primary.main' : 'text.disabled',
                  minHeight: 22,
                }}
              >
                {activeDisplayRating > 0 ? STAR_LABELS[activeDisplayRating] : 'Select a star score (required)'}
              </Typography>
            </Box>

            {/* 10 Star Buttons Row */}
            <Stack
              direction="row"
              justifyContent="center"
              alignItems="center"
              spacing={0.5}
              sx={{
                py: 1.25,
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
                    aria-label={`Rate ${starValue} out of 10`}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setSelectedRating(starValue)}
                    disabled={submitting}
                    sx={{
                      p: { xs: 0.25, sm: 0.5 },
                      color: isFilled ? '#F5C518' : 'text.disabled',
                      transition: 'transform 0.15s ease',
                      '&:hover': {
                        transform: 'scale(1.2)',
                        color: '#F5C518',
                      },
                    }}
                  >
                    <Iconify icon={isFilled ? 'eva:star-fill' : 'solar:star-outline'} width={24} />
                  </IconButton>
                );
              })}
            </Stack>

            <Divider>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, px: 1 }}>
                WRITTEN REVIEW (OPTIONAL)
              </Typography>
            </Divider>

            <TextField
              fullWidth
              size="small"
              label="Review Headline (optional)"
              placeholder="e.g. Smooth PC port with great frame pacing"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Detailed Review (optional)"
              placeholder="Leave blank to submit stars only, or share gameplay, graphics, and PC optimization impressions..."
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Platform Played On"
                value={reviewPlatform}
                onChange={(e) => setReviewPlatform(e.target.value)}
              >
                {PLATFORMS.map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                size="small"
                type="number"
                label="Playtime (Hours)"
                value={hoursPlayed}
                onChange={(e) => setHoursPlayed(e.target.value)}
              />
            </Stack>

            <FormControlLabel
              control={
                <Switch
                  checked={isSpoiler}
                  onChange={(e) => setIsSpoiler(e.target.checked)}
                  color="warning"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Contains Spoilers (blurs written text by default)
                </Typography>
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2, pt: 1 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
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
            {trimmedReview ? 'Publish Rating & Review' : 'Submit Rating'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
