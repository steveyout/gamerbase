'use client';

import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { api, getAuthToken } from 'src/utils/api';

export interface TriviaItem {
  id: number;
  gameId: number;
  userId: number;
  category: 'trivia' | 'easter_egg' | 'lore' | 'development';
  title: string | null;
  content: string;
  spoiler: boolean;
  upvotes: number;
  createdAt: string;
  user?: {
    id: number;
    username: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
}

interface GameTriviaDeckProps {
  gameSlug: string;
  gameTitle: string;
}

const CATEGORY_CHIPS = [
  { value: 'all', label: 'All Secrets' },
  { value: 'trivia', label: 'Trivia' },
  { value: 'easter_egg', label: 'Easter Eggs' },
  { value: 'development', label: 'Dev Feats' },
  { value: 'lore', label: 'Game Lore' },
];

export function GameTriviaDeck({ gameSlug, gameTitle }: GameTriviaDeckProps) {
  const theme = useTheme();
  const { user } = useAuthContext();

  const [triviaList, setTriviaList] = useState<TriviaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<number, boolean>>({});
  const [votedMap, setVotedMap] = useState<Record<number, boolean>>({});

  // Submit Modal
  const [openSubmit, setOpenSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formCategory, setFormCategory] = useState<'trivia' | 'easter_egg' | 'lore' | 'development'>('trivia');
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formSpoiler, setFormSpoiler] = useState(false);

  const fetchTrivia = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/games/${gameSlug}/trivia`);
      setTriviaList(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch trivia:', err);
    } finally {
      setLoading(false);
    }
  }, [gameSlug]);

  useEffect(() => {
    fetchTrivia();
  }, [fetchTrivia]);

  const toggleSpoiler = (id: number) => {
    setRevealedSpoilers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpvote = (id: number) => {
    if (votedMap[id]) return;
    setTriviaList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, upvotes: item.upvotes + 1 } : item))
    );
    setVotedMap((prev) => ({ ...prev, [id]: true }));
    toast.success('Voted as interesting!');
  };

  const handleSubmitTrivia = async () => {
    if (!formContent.trim()) {
      toast.error('Please enter trivia content');
      return;
    }
    const token = getAuthToken();
    if (!token) {
      toast.error('Please log in to submit game trivia');
      return;
    }

    try {
      setSubmitting(true);
      await api.post(`/games/${gameSlug}/trivia`, {
        category: formCategory,
        title: formTitle.trim() || undefined,
        content: formContent.trim(),
        spoiler: formSpoiler,
      });

      toast.success('Trivia submitted successfully!');
      setOpenSubmit(false);
      setFormTitle('');
      setFormContent('');
      setFormSpoiler(false);
      fetchTrivia();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to submit trivia');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredList =
    selectedCategory === 'all'
      ? triviaList
      : triviaList.filter((item) => item.category === selectedCategory);

  return (
    <Card
      variant="outlined"
      sx={{
        p: { xs: 2.5, md: 3 },
        my: 4,
        borderRadius: 2.5,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 2.5 }}
      >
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
              Did You Know? Trivia &amp; Easter Eggs
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Behind-the-scenes secrets, development lore, and hidden mechanics for {gameTitle}
            </Typography>
          </Box>
        </Stack>

        <Button
          variant="contained"
          color="primary"
          startIcon={<Iconify icon="solar:pen-bold" />}
          onClick={() => {
            if (!getAuthToken()) {
              toast.info('Please log in to submit trivia');
              return;
            }
            setOpenSubmit(true);
          }}
          sx={{
            fontWeight: 800,
            borderRadius: 1.5,
            bgcolor: '#F5C518',
            color: '#000',
            '&:hover': { bgcolor: '#E2B616' },
          }}
        >
          Submit Trivia
        </Button>
      </Stack>

      {/* Filter Tabs */}
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 3 }}>
        {CATEGORY_CHIPS.map((cat) => (
          <Chip
            key={cat.value}
            label={cat.label}
            clickable
            color={selectedCategory === cat.value ? 'primary' : 'default'}
            variant={selectedCategory === cat.value ? 'filled' : 'outlined'}
            onClick={() => setSelectedCategory(cat.value)}
            sx={{
              fontWeight: 700,
              borderRadius: 1.5,
              height: 30,
              ...(selectedCategory === cat.value && {
                bgcolor: '#F5C518',
                color: '#000',
                borderColor: '#F5C518',
                '&:hover': { bgcolor: '#E2B616' },
              }),
            }}
          />
        ))}
      </Stack>

      {/* Trivia Items Deck */}
      {loading ? (
        <Stack spacing={2}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={80} />
          ))}
        </Stack>
      ) : filteredList.length === 0 ? (
        <Box
          sx={{
            py: 4,
            textAlign: 'center',
            bgcolor: alpha((theme.palette.background as any).neutral || theme.palette.action.hover, 0.5),
            borderRadius: 2,
            border: '1px dashed',
            borderColor: 'divider',
          }}
        >
          <Iconify icon="solar:lightbulb-bolt-bold" width={40} sx={{ color: '#F5C518', mb: 1 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            No secrets found in this category yet
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Know a cool easter egg or development fact about {gameTitle}? Be the first to share it!
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setOpenSubmit(true)}
            sx={{ fontWeight: 700 }}
          >
            Submit Fact
          </Button>
        </Box>
      ) : (
        <Stack spacing={2}>
          {filteredList.map((item) => {
            const isSpoilerHidden = item.spoiler && !revealedSpoilers[item.id];
            const hasVoted = !!votedMap[item.id];

            return (
              <Box
                key={item.id}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: alpha((theme.palette.background as any).neutral || theme.palette.action.hover, 0.6),
                  border: '1px solid',
                  borderColor: 'divider',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                  },
                }}
              >
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      label={item.category.replace('_', ' ').toUpperCase()}
                      size="small"
                      sx={{
                        fontWeight: 900,
                        fontSize: 10,
                        height: 20,
                        bgcolor: alpha(theme.palette.primary.main, 0.15),
                        color: 'primary.main',
                      }}
                    />
                    {item.spoiler && (
                      <Chip
                        label="SPOILER"
                        size="small"
                        color="error"
                        sx={{ fontWeight: 900, fontSize: 10, height: 20 }}
                      />
                    )}
                    {item.title && (
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {item.title}
                      </Typography>
                    )}
                  </Stack>

                  {/* "Did you know?" / Interesting Button */}
                  <Button
                    size="small"
                    variant={hasVoted ? 'contained' : 'outlined'}
                    color={hasVoted ? 'primary' : 'inherit'}
                    startIcon={<Iconify icon={hasVoted ? 'solar:like-bold' : 'solar:like-outline'} />}
                    onClick={() => handleUpvote(item.id)}
                    sx={{
                      height: 26,
                      fontSize: 11,
                      fontWeight: 700,
                      borderRadius: 1,
                      textTransform: 'none',
                    }}
                  >
                    Interesting ({item.upvotes})
                  </Button>
                </Stack>

                {/* Content with Spoiler Blur */}
                <Box
                  onClick={() => isSpoilerHidden && toggleSpoiler(item.id)}
                  sx={{
                    position: 'relative',
                    cursor: isSpoilerHidden ? 'pointer' : 'default',
                    mb: 1.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      lineHeight: 1.6,
                      color: 'text.primary',
                      filter: isSpoilerHidden ? 'blur(6px)' : 'none',
                      userSelect: isSpoilerHidden ? 'none' : 'text',
                      transition: 'filter 0.2s',
                    }}
                  >
                    {item.content}
                  </Typography>

                  {isSpoilerHidden && (
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        borderRadius: 1,
                      }}
                    >
                      <Button size="small" variant="contained" color="warning" sx={{ fontWeight: 800 }}>
                        Click to Reveal Spoiler
                      </Button>
                    </Box>
                  )}
                </Box>

                {/* Contributor Footer */}
                {item.user && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Avatar
                      src={item.user.avatarUrl || undefined}
                      alt={item.user.username}
                      sx={{ width: 18, height: 18, fontSize: 10 }}
                    >
                      {item.user.username.charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Shared by <span style={{ fontWeight: 700 }}>{item.user.displayName || item.user.username}</span>
                    </Typography>
                  </Stack>
                )}
              </Box>
            );
          })}
        </Stack>
      )}

      {/* Submit Trivia Dialog */}
      <Dialog open={openSubmit} onClose={() => setOpenSubmit(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900, pb: 1 }}>
          Submit Game Secret or Trivia
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2.5}>
            <TextField
              select
              label="Secret Category"
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value as any)}
              fullWidth
            >
              <MenuItem value="trivia">Fun Trivia Fact</MenuItem>
              <MenuItem value="easter_egg">Hidden Easter Egg</MenuItem>
              <MenuItem value="development">Development Feat / Tech Secret</MenuItem>
              <MenuItem value="lore">Story &amp; World Lore</MenuItem>
            </TextField>

            <TextField
              label="Fact Title (Optional)"
              placeholder="e.g. Secret UFO Easter Egg on Mount Shann"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              fullWidth
            />

            <TextField
              label="Trivia Description"
              placeholder="Describe what happens, where to find it, or how the developers pulled it off..."
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              multiline
              rows={4}
              required
              fullWidth
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formSpoiler}
                  onChange={(e) => setFormSpoiler(e.target.checked)}
                  color="warning"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  This contains major campaign/story spoilers
                </Typography>
              }
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setOpenSubmit(false)} color="inherit" disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitTrivia}
            disabled={submitting}
            sx={{
              fontWeight: 800,
              bgcolor: '#F5C518',
              color: '#000',
              '&:hover': { bgcolor: '#E2B616' },
            }}
          >
            {submitting ? <CircularProgress size={20} sx={{ color: '#000' }} /> : 'Submit to Community'}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}
