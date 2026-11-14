'use client';

import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { fRelativeOrDate } from 'src/utils/format-time';
import { playNotificationSound } from 'src/utils/notification-sound';

export interface GameReviewItem {
  id: number;
  userId: number;
  gameId: number;
  rating: number;
  title: string | null;
  content: string;
  isSpoiler: boolean;
  platform: string | null;
  hoursPlayed: number | null;
  helpfulCount: number;
  unhelpfulCount: number;
  createdAt: string;
  userVote?: 'helpful' | 'unhelpful' | null;
  user: {
    id: number;
    fullName: string | null;
    avatarUrl: string | null;
    karma?: number;
  };
}

export interface GameUserReviewsProps {
  gameId?: number | string;
  gameSlug?: string;
  gameTitle: string;
  selectedStarFilter?: number | null;
}

const PLATFORMS = ['PC (Steam/Epic)', 'PlayStation 5', 'Xbox Series X/S', 'Nintendo Switch', 'Steam Deck / Handheld'];

export function GameUserReviews({ gameId, gameSlug, gameTitle, selectedStarFilter = null }: GameUserReviewsProps) {
  const theme = useTheme();
  const { user, authenticated } = useAuthContext();
  const identifier = gameSlug || gameId;

  const [reviews, setReviews] = useState<GameReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('helpful');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Spoiler reveal state: Map<reviewId, boolean>
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<number, boolean>>({});

  // Write Review Dialog State
  const [openReviewModal, setOpenReviewModal] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(9);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [reviewPlatform, setReviewPlatform] = useState('PC (Steam/Epic)');
  const [hoursPlayed, setHoursPlayed] = useState<string>('25');

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();
      const params = new URLSearchParams({
        sort,
        page: String(page),
        limit: '10',
      });
      if (selectedStarFilter) {
        params.append('star', String(selectedStarFilter));
      }

      const res = await fetch(`${apiUrl}/games/${identifier}/reviews?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: 'include',
      });

      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
        if (data.meta) {
          setTotalPages(data.meta.lastPage || 1);
          setTotalCount(data.meta.total || 0);
        }
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [identifier, sort, page, selectedStarFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewContent.trim() || reviewContent.trim().length < 5) {
      toast.warning('Please enter a review of at least 5 characters');
      return;
    }

    setSubmittingReview(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();

      const res = await fetch(`${apiUrl}/games/${identifier}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle.trim() || undefined,
          content: reviewContent.trim(),
          isSpoiler,
          platform: reviewPlatform,
          hoursPlayed: hoursPlayed ? Number(hoursPlayed) : undefined,
        }),
      });

      if (res.ok) {
        toast.success('Your review has been published!');
        playNotificationSound('reward');
        setOpenReviewModal(false);
        setReviewContent('');
        setReviewTitle('');
        fetchReviews();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || 'Failed to submit review');
      }
    } catch {
      toast.error('Network error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Vote on review helpfulness
  const handleVote = async (reviewId: number, isHelpful: boolean) => {
    if (!authenticated) {
      toast.warning('Sign in to vote on user reviews');
      return;
    }

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();

      const res = await fetch(`${apiUrl}/games/reviews/${reviewId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
        body: JSON.stringify({ isHelpful }),
      });

      if (res.ok) {
        const data = await res.json();
        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId
              ? {
                  ...r,
                  helpfulCount: data.helpfulCount,
                  unhelpfulCount: data.unhelpfulCount,
                  userVote: data.userVote,
                }
              : r
          )
        );
        playNotificationSound('vote');
      }
    } catch {
      toast.error('Could not record vote');
    }
  };

  const toggleSpoiler = (reviewId: number) => {
    setRevealedSpoilers((prev) => ({
      ...prev,
      [reviewId]: !prev[reviewId],
    }));
  };

  return (
    <Box sx={{ mt: 4 }}>
      {/* Header Bar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            User Reviews & Ratings
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {totalCount.toLocaleString()} community reviews for {gameTitle}
            {selectedStarFilter ? ` (${selectedStarFilter}★ filtered)` : ''}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          {/* Sort Selector */}
          <TextField
            select
            size="small"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="helpful">Most Helpful</MenuItem>
            <MenuItem value="recent">Most Recent</MenuItem>
            <MenuItem value="highest">Highest Rating (10★ First)</MenuItem>
            <MenuItem value="lowest">Lowest Rating (1★ First)</MenuItem>
          </TextField>

          {/* Write Review Button */}
          <Button
            variant="contained"
            color="primary"
            startIcon={<Iconify icon="solar:pen-new-square-bold" width={18} />}
            onClick={() => {
              if (!authenticated) {
                toast.warning('Sign in to post a review');
                return;
              }
              setOpenReviewModal(true);
            }}
            sx={{ fontWeight: 800, textTransform: 'none', borderRadius: 2 }}
          >
            Write Review
          </Button>
        </Stack>
      </Stack>

      {/* Reviews Deck */}
      {loading ? (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <CircularProgress size={32} />
        </Box>
      ) : reviews.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{
            py: 6,
            px: 3,
            textAlign: 'center',
            borderRadius: 2.5,
            bgcolor: 'background.paper',
          }}
        >
          <Iconify icon="solar:chat-round-line-bold" width={48} sx={{ color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            No reviews match this filter yet
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Be the first to share your in-depth experience and score for {gameTitle}!
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={() => setOpenReviewModal(true)}
            sx={{ fontWeight: 800 }}
          >
            Write the First Review
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2.5}>
          {reviews.map((review) => {
            const isMe = user?.id === review.userId;
            const isSpoilerHidden = review.isSpoiler && !revealedSpoilers[review.id];

            return (
              <Paper
                key={review.id}
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderRadius: 2.5,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  transition: 'all 0.2s',
                  '&:hover': {
                    boxShadow: (t) => t.shadows[4],
                    borderColor: 'primary.main',
                  },
                }}
              >
                {/* Review Header */}
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                      src={review.user?.avatarUrl || undefined}
                      sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontWeight: 800 }}
                    >
                      {review.user?.fullName?.charAt(0) || 'G'}
                    </Avatar>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {review.user?.fullName || 'Anonymous Gamer'}
                        </Typography>
                        {isMe && (
                          <Chip label="You" size="small" color="primary" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800 }} />
                        )}
                        {review.user?.karma && review.user.karma > 500 && (
                          <Chip
                            size="small"
                            icon={<Iconify icon="solar:crown-star-bold" width={12} sx={{ color: '#F5C518' }} />}
                            label="Top Reviewer"
                            sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, bgcolor: 'rgba(245, 197, 24, 0.12)' }}
                          />
                        )}
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {fRelativeOrDate(review.createdAt)}
                        {review.platform ? ` • Played on ${review.platform}` : ''}
                        {review.hoursPlayed ? ` • ${review.hoursPlayed} hrs on record` : ''}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Rating Badge (IMDb Gold Badge) */}
                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      borderRadius: 1.5,
                      bgcolor: '#F5C518',
                      color: '#000000',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      fontWeight: 900,
                      fontSize: '0.9rem',
                      boxShadow: '0 2px 8px rgba(245, 197, 24, 0.35)',
                    }}
                  >
                    <Iconify icon="solar:star-bold" width={16} />
                    {review.rating} / 10
                  </Box>
                </Stack>

                {/* Review Title */}
                {review.title && (
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1 }}>
                    {review.title}
                  </Typography>
                )}

                {/* Review Body & Spoiler Protection */}
                {isSpoilerHidden ? (
                  <Box
                    onClick={() => toggleSpoiler(review.id)}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: (t) => alpha(t.palette.warning.main, 0.08),
                      border: '1px dashed',
                      borderColor: 'warning.main',
                      cursor: 'pointer',
                      textAlign: 'center',
                      '&:hover': { bgcolor: (t) => alpha(t.palette.warning.main, 0.14) },
                    }}
                  >
                    <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                      <Iconify icon="solar:danger-triangle-bold" width={20} sx={{ color: 'warning.main' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'warning.main' }}>
                        Warning: This review contains story spoilers
                      </Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                      Click to reveal review content
                    </Typography>
                  </Box>
                ) : (
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.primary',
                      lineHeight: 1.7,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {review.content}
                  </Typography>
                )}

                {review.isSpoiler && !isSpoilerHidden && (
                  <Box sx={{ mt: 1 }}>
                    <Button
                      size="small"
                      color="inherit"
                      onClick={() => toggleSpoiler(review.id)}
                      sx={{ fontSize: '0.72rem', textTransform: 'none', color: 'text.secondary' }}
                    >
                      Hide spoilers again
                    </Button>
                  </Box>
                )}

                <Divider sx={{ my: 1.5 }} />

                {/* Helpfulness Footer (IMDb style) */}
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {review.helpfulCount} of {review.helpfulCount + review.unhelpfulCount} gamers found this helpful
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                      size="small"
                      variant={review.userVote === 'helpful' ? 'contained' : 'outlined'}
                      color={review.userVote === 'helpful' ? 'primary' : 'inherit'}
                      onClick={() => handleVote(review.id, true)}
                      startIcon={<Iconify icon="solar:like-bold" width={14} />}
                      sx={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'none', height: 28 }}
                    >
                      Helpful ({review.helpfulCount})
                    </Button>
                    <Button
                      size="small"
                      variant={review.userVote === 'unhelpful' ? 'contained' : 'outlined'}
                      color={review.userVote === 'unhelpful' ? 'error' : 'inherit'}
                      onClick={() => handleVote(review.id, false)}
                      startIcon={<Iconify icon="solar:dislike-bold" width={14} />}
                      sx={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'none', height: 28 }}
                    >
                      Not Helpful ({review.unhelpfulCount})
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 2 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, p) => setPage(p)}
                color="primary"
                shape="rounded"
              />
            </Box>
          )}
        </Stack>
      )}

      {/* Write a Review Dialog */}
      <Dialog
        open={openReviewModal}
        onClose={() => setOpenReviewModal(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3, p: 1 },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Write a Review for {gameTitle}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Share your gameplay impressions, performance thoughts, and score with the community.
          </Typography>
        </DialogTitle>

        <form onSubmit={handleSubmitReview}>
          <DialogContent sx={{ py: 1 }}>
            <Stack spacing={2.5}>
              {/* Rating Selector */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
                  Your Overall Score (1 to 10 Stars) *
                </Typography>
                <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                    <Button
                      key={star}
                      size="small"
                      variant={reviewRating === star ? 'contained' : 'outlined'}
                      onClick={() => setReviewRating(star)}
                      sx={{
                        minWidth: 36,
                        height: 36,
                        fontWeight: 900,
                        p: 0,
                        ...(reviewRating === star
                          ? { bgcolor: '#F5C518', color: '#000000', '&:hover': { bgcolor: '#E2B616' } }
                          : { borderColor: alpha(theme.palette.divider, 0.8) }),
                      }}
                    >
                      {star}★
                    </Button>
                  ))}
                </Stack>
              </Box>

              {/* Review Headline */}
              <TextField
                fullWidth
                size="small"
                label="Review Headline / Summary"
                placeholder="e.g. A visual triumph with incredible narrative depth"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
              />

              {/* Review Content */}
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Detailed Review Body *"
                placeholder="Discuss the gameplay loop, story, graphics, optimization, audio design, and who this game is best for..."
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                required
              />

              {/* Platform & Playtime Row */}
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

              {/* Spoilers Toggle */}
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
                    Contains Spoilers (Will blur text by default to protect readers)
                  </Typography>
                }
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 2.5, pt: 1 }}>
            <Button color="inherit" onClick={() => setOpenReviewModal(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submittingReview}
              sx={{ fontWeight: 800, px: 3 }}
            >
              {submittingReview ? <CircularProgress size={18} color="inherit" /> : 'Publish Review'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
