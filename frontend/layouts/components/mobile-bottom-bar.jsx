'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Unstable_Grid2';
import Fab from '@mui/material/Fab';
import Tooltip from '@mui/material/Tooltip';

import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import SecurityIcon from '@mui/icons-material/Security';
import BarChartIcon from '@mui/icons-material/BarChart';
import ForumIcon from '@mui/icons-material/Forum';
import AddIcon from '@mui/icons-material/Add';
import SpeedIcon from '@mui/icons-material/Speed';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';

import { usePathname } from 'src/routes/hooks';
import { useAuthContext } from 'src/auth/hooks';
import { varAlpha } from 'src/theme/styles';
import { paths } from 'src/routes/paths';
import { api } from 'src/utils/api';
import { GameLookupAutocomplete } from 'src/components/games/game-lookup-autocomplete';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

const ACTION_OPTION_SX = {
  justifyContent: 'flex-start',
  alignItems: 'flex-start',
  height: 'auto !important',
  minHeight: 72,
  py: 1.75,
  px: 2,
  borderRadius: '16px !important',
  fontWeight: 800,
  textAlign: 'left',
  textTransform: 'none',
  whiteSpace: 'normal',
  overflow: 'hidden',
  '& .MuiButton-startIcon': {
    mt: 0.4,
    mr: 1.5,
    flexShrink: 0,
  },
};

export function MobileBottomBar({ sx }) {
  const router = useRouter();
  const pathname = usePathname();
  const { authenticated } = useAuthContext();
  const { t } = useTranslate('common');

  const [actionSheetOpen, setActionSheetOpen] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [crackModalOpen, setCrackModalOpen] = useState(false);

  // Post form state
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState('game_discussion');
  const [postBoard, setPostBoard] = useState('pc-gaming');
  const [threads, setThreads] = useState([]);

  useEffect(() => {
    api
      .get('/community/boards')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) setThreads(res.data);
      })
      .catch(() => {});
  }, []);
  const [postGame, setPostGame] = useState(null);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [postError, setPostError] = useState('');
  const [postSuccess, setPostSuccess] = useState('');

  // Crack form state
  const [crackForm, setCrackForm] = useState({
    gameTitle: '',
    proposedStatus: 'cracked',
    drmProtection: 'Denuvo v18',
    sceneGroup: '',
    crackDate: '',
    proofUrl: '',
    notes: '',
  });
  const [crackSubmitting, setCrackSubmitting] = useState(false);
  const [crackError, setCrackError] = useState('');

  const isNavActive = (path) => pathname === path || (path !== '/' && pathname.startsWith(path));

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleFabClick = () => {
    if (!authenticated) {
      router.push(paths.auth.signIn);
      return;
    }
    setActionSheetOpen(true);
  };

  const handleCreatePost = async () => {
    if (!postTitle.trim() || postTitle.trim().length < 5) {
      setPostError('Title must be at least 5 characters');
      return;
    }
    if (!postContent.trim() || postContent.trim().length < 10) {
      setPostError('Content must be at least 10 characters');
      return;
    }

    setPostSubmitting(true);
    setPostError('');
    try {
      await api.post('/community/posts', {
        boardSlug: postBoard,
        title: postTitle.trim(),
        content: postContent.trim(),
        category: postCategory,
        gameId: typeof postGame?.id === 'number' ? postGame.id : null,
        gameSlug: postGame?.slug || null,
        type: 'text',
        turnstileToken: 'dev-bypass-token',
      });
      setPostSuccess('Gaming intel published to community feed!');
      setTimeout(() => {
        setPostModalOpen(false);
        setPostSuccess('');
        setPostTitle('');
        setPostContent('');
        setPostGame(null);
        router.push('/community');
      }, 1500);
    } catch (err) {
      setPostError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.error ||
          err.response?.data?.message ||
          'Failed to submit post'
      );
    } finally {
      setPostSubmitting(false);
    }
  };

  const handleSubmitCrack = async () => {
    if (!crackForm.gameTitle.trim()) {
      setCrackError('Please select or enter a game title');
      return;
    }

    setCrackSubmitting(true);
    setCrackError('');
    try {
      await api.post('/user/crack-submissions', {
        gameTitle: crackForm.gameTitle.trim(),
        proposedStatus: crackForm.proposedStatus,
        drmProtection: crackForm.drmProtection.trim() || undefined,
        sceneGroup: crackForm.sceneGroup.trim() || undefined,
        crackDate: crackForm.crackDate || undefined,
        proofUrl: crackForm.proofUrl.trim() || undefined,
        notes: crackForm.notes.trim() || undefined,
      });
      setPostSuccess('Crack status submitted for verification!');
      setTimeout(() => {
        setCrackModalOpen(false);
        setPostSuccess('');
        setCrackForm({
          gameTitle: '',
          proposedStatus: 'cracked',
          drmProtection: 'Denuvo v18',
          sceneGroup: '',
          crackDate: '',
          proofUrl: '',
          notes: '',
        });
        router.push('/cracks');
      }, 1500);
    } catch (err) {
      setCrackError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.error ||
          err.response?.data?.message ||
          'Failed to submit crack status'
      );
    } finally {
      setCrackSubmitting(false);
    }
  };

  return (
    <>
      {/* Desktop Floating Action Button (FAB) when Logged In */}
      {authenticated && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
            zIndex: 1100,
            display: { xs: 'none', md: 'flex' },
          }}
        >
          <Tooltip title="Create Post or Game Discussion" placement="left" arrow>
            <Fab
              variant="extended"
              onClick={handleFabClick}
              sx={{
                px: 2.5,
                py: 1.5,
                height: 48,
                borderRadius: '24px',
                background: (theme) =>
                  `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.primary.dark} 100%)`,
                color: (theme) => theme.palette.primary.contrastText || '#000',
                fontWeight: 900,
                fontSize: 14,
                textTransform: 'none',
                boxShadow: (theme) => `0 8px 24px ${theme.palette.primary.main}66`,
                transition: 'all 0.25s ease-in-out',
                border: '2px solid',
                borderColor: 'background.paper',
                '&:hover': {
                  transform: 'translateY(-3px) scale(1.04)',
                  boxShadow: (theme) => `0 14px 32px ${theme.palette.primary.main}99`,
                  background: (theme) =>
                    `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                },
              }}
            >
              <AddIcon sx={{ mr: 1, fontSize: 22, fontWeight: 900 }} />
              {t('community.create_post', 'Add Post')}
            </Fab>
          </Tooltip>
        </Box>
      )}

      {/* Floating Pill Mobile Dock */}
      <Paper
        elevation={0}
        sx={{
          position: 'fixed',
          bottom: { xs: 16, sm: 20 },
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: 440,
          height: 64,
          zIndex: 1100,
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          justifyContent: 'space-around',
          px: 1.5,
          borderRadius: '32px',
          bgcolor: (theme) => varAlpha(theme.vars?.palette?.background?.paperChannel || '22 28 36', 0.92),
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45), 0 0 1px rgba(255, 255, 255, 0.2)',
          border: '1px solid',
          borderColor: 'divider',
          ...sx,
        }}
      >
        {/* Left Item 1: Games Catalog */}
        <Box
          component={Link}
          href="/games"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            color: isNavActive('/games') ? 'primary.main' : 'text.secondary',
            transition: 'color 0.2s',
          }}
        >
          <SportsEsportsIcon sx={{ fontSize: 22 }} />
          <Typography variant="caption" sx={{ fontSize: 10, fontWeight: isNavActive('/games') ? 800 : 600, mt: 0.25 }}>
            Games
          </Typography>
        </Box>

        {/* Left Item 2: Crack Status */}
        <Box
          component={Link}
          href="/cracks"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            color: isNavActive('/cracks') ? 'primary.main' : 'text.secondary',
            transition: 'color 0.2s',
          }}
        >
          <SecurityIcon sx={{ fontSize: 21 }} />
          <Typography variant="caption" sx={{ fontSize: 10, fontWeight: isNavActive('/cracks') ? 800 : 600, mt: 0.25 }}>
            Cracks
          </Typography>
        </Box>

        {/* Center Item: Floating Action Button (FAB) when Logged In */}
        <Box
          sx={{
            position: 'relative',
            width: 60,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Box
            onClick={handleFabClick}
            sx={{
              position: 'absolute',
              top: -22,
              width: 54,
              height: 54,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              background: (theme) =>
                `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.primary.dark} 100%)`,
              boxShadow: (theme) => `0 0 20px ${theme.palette.primary.main}88, 0 4px 16px rgba(0, 0, 0, 0.4)`,
              border: '3px solid',
              borderColor: 'background.paper',
              transition: 'transform 0.2s, box-shadow 0.2s',
              '&:hover': {
                transform: 'scale(1.08)',
                boxShadow: (theme) => `0 0 28px ${theme.palette.primary.main}, 0 6px 20px rgba(0, 0, 0, 0.5)`,
              },
              '&:active': {
                transform: 'scale(0.95)',
              },
            }}
          >
            <AddIcon sx={{ color: (theme) => theme.palette.primary.contrastText || '#000', fontSize: 28, fontWeight: 900 }} />
          </Box>
        </Box>

        {/* Right Item 1: Benchmarks */}
        <Box
          component={Link}
          href="/benchmarks"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            color: isNavActive('/benchmarks') ? 'primary.main' : 'text.secondary',
            transition: 'color 0.2s',
          }}
        >
          <BarChartIcon sx={{ fontSize: 21 }} />
          <Typography variant="caption" sx={{ fontSize: 10, fontWeight: isNavActive('/benchmarks') ? 800 : 600, mt: 0.25 }}>
            Bench
          </Typography>
        </Box>

        {/* Right Item 2: Community */}
        <Box
          component={Link}
          href="/community"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            color: isNavActive('/community') ? 'primary.main' : 'text.secondary',
            transition: 'color 0.2s',
          }}
        >
          <ForumIcon sx={{ fontSize: 21 }} />
          <Typography variant="caption" sx={{ fontSize: 10, fontWeight: isNavActive('/community') ? 800 : 600, mt: 0.25 }}>
            Community
          </Typography>
        </Box>
      </Paper>

      {/* FAB Quick Action Sheet (Mobile Overflow Fixed) */}
      <Dialog
        open={actionSheetOpen}
        onClose={() => setActionSheetOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: { xs: 1, sm: 1.5 },
            m: { xs: 1.5, sm: 2 },
            width: 'calc(100% - 24px)',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
          },
        }}
      >
        <DialogTitle
          sx={{
            fontWeight: 900,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 1,
            px: { xs: 2, sm: 2.5 },
          }}
        >
          Create & Contribute
          <IconButton size="small" onClick={() => setActionSheetOpen(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1, px: { xs: 2, sm: 2.5 }, pb: 2 }}>
          <Stack spacing={1.5}>
            {/* Game Discussion Option */}
            <Button
              variant="outlined"
              fullWidth
              startIcon={<SportsEsportsIcon color="info" />}
              onClick={() => {
                setActionSheetOpen(false);
                setPostCategory('game_discussion');
                setPostModalOpen(true);
              }}
              sx={{
                ...ACTION_OPTION_SX,
                borderColor: 'info.main',
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.3, mb: 0.25 }}>
                  🎮 Game Discussion
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    lineHeight: 1.4,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                  }}
                >
                  Discuss specific video games, lore, tips, or reviews
                </Typography>
              </Box>
            </Button>

            {/* Post Gaming Intel Option */}
            <Button
              variant="outlined"
              fullWidth
              startIcon={<ChatIcon color="primary" />}
              onClick={() => {
                setActionSheetOpen(false);
                setPostCategory('performance');
                setPostModalOpen(true);
              }}
              sx={ACTION_OPTION_SX}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.3, mb: 0.25 }}>
                  🚀 Post Gaming Intel
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    lineHeight: 1.4,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                  }}
                >
                  Share frametime analysis, stutter fix or modding guide
                </Typography>
              </Box>
            </Button>

            {/* Submit Crack Status */}
            <Button
              variant="outlined"
              fullWidth
              startIcon={<SecurityIcon color="warning" />}
              onClick={() => {
                setActionSheetOpen(false);
                setCrackModalOpen(true);
              }}
              sx={ACTION_OPTION_SX}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.3, mb: 0.25 }}>
                  🛡️ Submit Crack Status
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    lineHeight: 1.4,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                  }}
                >
                  Report verified Denuvo removal or DRM bypass
                </Typography>
              </Box>
            </Button>

            {/* Submit Rig Benchmark */}
            <Button
              variant="outlined"
              fullWidth
              component={Link}
              href="/dashboard"
              onClick={() => setActionSheetOpen(false)}
              startIcon={<SpeedIcon color="success" />}
              sx={ACTION_OPTION_SX}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.3, mb: 0.25 }}>
                  ⚡ Submit Rig Benchmark
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    display: 'block',
                    lineHeight: 1.4,
                    whiteSpace: 'normal',
                    wordBreak: 'break-word',
                  }}
                >
                  Record hardware FPS and earn contributor rep
                </Typography>
              </Box>
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>

      {/* Post Discussion Modal with Instant Game Auto-lookup */}
      <Dialog open={postModalOpen} onClose={() => setPostModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {postCategory === 'game_discussion' ? '🎮 New Game Discussion' : '🚀 Post Gaming Intel'}
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            {postError && (
              <Alert severity="error" sx={{ fontWeight: 700 }}>
                {postError}
              </Alert>
            )}
            {postSuccess && (
              <Alert severity="success" sx={{ fontWeight: 700 }}>
                {postSuccess}
              </Alert>
            )}

            <TextField
              select
              label="Intel / Discussion Category"
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value)}
              fullWidth
            >
              <MenuItem value="game_discussion">🎮 Game Discussion & Reviews</MenuItem>
              <MenuItem value="performance">🚀 FPS & Performance Optimization</MenuItem>
              <MenuItem value="stutter_fix">🐛 Stutter & DirectStorage Fix</MenuItem>
              <MenuItem value="optimal_settings">⚙️ Optimal Visuals vs FPS Settings</MenuItem>
              <MenuItem value="modding">🔧 Engine INI & Ultra Modding</MenuItem>
            </TextField>

            <TextField
              select
              label="Target Community Thread / Board"
              value={postBoard}
              onChange={(e) => setPostBoard(e.target.value)}
              fullWidth
              helperText="Choose the gaming thread this post belongs to"
            >
              {threads.length > 0 ? (
                threads.map((t) => (
                  <MenuItem key={t.id || t.slug} value={t.slug}>
                    {t.name}
                  </MenuItem>
                ))
              ) : (
                <>
                  <MenuItem value="pc-gaming">PC Gaming & Hardware</MenuItem>
                  <MenuItem value="stutter-fixes">Shader Stutter & Crash Fixes</MenuItem>
                  <MenuItem value="game-optimizations">Game Optimization Deck</MenuItem>
                </>
              )}
            </TextField>

            <GameLookupAutocomplete
              label={
                postCategory === 'game_discussion'
                  ? 'Game Title (Search & Select Game)'
                  : 'Related Game (Optional - Auto-Lookup)'
              }
              placeholder="Type to search games (e.g. Cyberpunk 2077, Elden Ring)..."
              value={postGame}
              onChange={(game) => setPostGame(game)}
            />

            <TextField
              label="Discussion Title"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder={
                postCategory === 'game_discussion'
                  ? 'e.g. Shadow of the Erdtree: Final Boss Build Strategies'
                  : 'e.g. DLSS 3.7 vs FSR 3.1: 1% Low Stability'
              }
              fullWidth
              required
            />

            <TextField
              label="Discussion Content & Intel"
              multiline
              rows={4}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Share your thoughts, recommendations, settings, or gameplay analysis..."
              fullWidth
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPostModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreatePost}
            disabled={postSubmitting}
            sx={{ fontWeight: 800 }}
          >
            {postSubmitting ? <CircularProgress size={20} /> : 'Publish Discussion'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Crack Submission Modal with Instant Game Auto-lookup */}
      <Dialog open={crackModalOpen} onClose={() => setCrackModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Submit Crack Status</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {crackError && (
              <Alert severity="error" sx={{ fontWeight: 700 }}>
                {crackError}
              </Alert>
            )}
            {postSuccess && (
              <Alert severity="success" sx={{ fontWeight: 700 }}>
                {postSuccess}
              </Alert>
            )}

            <GameLookupAutocomplete
              label="Game Title (Auto-Lookup)"
              value={crackForm.gameTitle}
              onChange={(selected) => {
                if (!selected) {
                  setCrackForm((prev) => ({ ...prev, gameTitle: '' }));
                } else if (typeof selected === 'string') {
                  setCrackForm((prev) => ({ ...prev, gameTitle: selected }));
                } else {
                  setCrackForm((prev) => ({
                    ...prev,
                    gameTitle: selected.title,
                  }));
                }
              }}
              required
            />

            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  select
                  label="Status"
                  value={crackForm.proposedStatus}
                  onChange={(e) => setCrackForm({ ...crackForm, proposedStatus: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="cracked">🟢 Cracked (Working release)</MenuItem>
                  <MenuItem value="uncracked">🔴 Uncracked (Active Denuvo)</MenuItem>
                  <MenuItem value="drm_free">🔵 DRM-Free (Native build)</MenuItem>
                </TextField>
              </Grid>

              <Grid xs={12} sm={6}>
                <TextField
                  label="Protection"
                  value={crackForm.drmProtection}
                  onChange={(e) => setCrackForm({ ...crackForm, drmProtection: e.target.value })}
                  placeholder="e.g. Denuvo v18"
                  fullWidth
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Release Group"
                  value={crackForm.sceneGroup}
                  onChange={(e) => setCrackForm({ ...crackForm, sceneGroup: e.target.value })}
                  placeholder="e.g. RUNE, EMPRESS"
                  fullWidth
                />
              </Grid>

              <Grid xs={12} sm={6}>
                <TextField
                  label="Date"
                  type="date"
                  value={crackForm.crackDate}
                  onChange={(e) => setCrackForm({ ...crackForm, crackDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Proof / Source Link (Optional)"
              value={crackForm.proofUrl}
              onChange={(e) => setCrackForm({ ...crackForm, proofUrl: e.target.value })}
              placeholder="https://steamdb.info/... or patch notes URL"
              fullWidth
            />

            <TextField
              label="Technical Notes & Performance Impact (Optional)"
              multiline
              rows={2}
              value={crackForm.notes}
              onChange={(e) => setCrackForm({ ...crackForm, notes: e.target.value })}
              placeholder="Notes on Denuvo removal, frametime improvements, or bypass details..."
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCrackModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitCrack}
            disabled={crackSubmitting}
            sx={{ fontWeight: 800 }}
          >
            {crackSubmitting ? <CircularProgress size={20} /> : 'Submit'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
