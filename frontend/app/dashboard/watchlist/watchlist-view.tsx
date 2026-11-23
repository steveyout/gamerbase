'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Menu from '@mui/material/Menu';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { api } from 'src/utils/api';
import { getSafeGameCover } from 'src/utils/game-image';
import { useHardwareProbe } from 'src/hooks/use-hardware-probe';
import { getGamePlatformInfo } from 'src/utils/game-platform';
import { GameRatingDialog } from 'src/components/imdb/game-rating-dialog';
import { STATUS_MAP } from 'src/components/imdb/game-watchlist-button';
import { RecommendedGamesSection } from 'src/components/games/recommended-games-section';

export interface WatchlistEntry {
  id: number;
  userId: number;
  gameId: number;
  status: 'plan_to_play' | 'playing' | 'completed' | 'on_hold' | 'dropped';
  favorite: boolean;
  hoursPlayed: number | null;
  platform: string | null;
  notes: string | null;
  userRating: number | null;
  createdAt: string;
  updatedAt: string;
  game?: {
    id: number;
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
  };
}

export function WatchlistView() {
  const theme = useTheme();
  const { hardware, openRigModal } = useHardwareProbe();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('created_at_desc');
  const [items, setItems] = useState<WatchlistEntry[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [advisor, setAdvisor] = useState<any>(null);
  const [advisorLoading, setAdvisorLoading] = useState(false);

  // Quick edit details dialog
  const [editItem, setEditItem] = useState<WatchlistEntry | null>(null);
  const [editHours, setEditHours] = useState<string>('');
  const [editPlatform, setEditPlatform] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Rate dialog
  const [rateItem, setRateItem] = useState<WatchlistEntry | null>(null);

  // Quick status menu anchor
  const [statusMenuAnchor, setStatusMenuAnchor] = useState<{ el: HTMLElement; item: WatchlistEntry } | null>(null);

  const fetchWatchlist = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTab !== 'all') {
        params.set('status', activeTab);
      }
      params.set('sort', sortBy);
      const res = await api.get(`/watchlist/me?${params.toString()}`);
      const list = res.data?.data || res.data?.watchlist || (Array.isArray(res.data) ? res.data : []);
      setItems(list);
      const statCounts = res.data?.meta?.countsByStatus || res.data?.stats || {};
      setCounts({
        all: statCounts.total || statCounts.all || list.length,
        ...statCounts,
      });
    } catch (err: any) {
      console.error('Failed to load watchlist:', err);
      toast.error('Failed to load watchlist');
    } finally {
      setLoading(false);
    }
  }, [activeTab, sortBy]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  useEffect(() => {
    if (hardware.isProbing || items.length === 0) {
      setAdvisor(null);
      return;
    }
    const gameIds = items.map((it) => it.game?.id).filter(Boolean);
    if (gameIds.length === 0) return;

    let mounted = true;
    setAdvisorLoading(true);
    api
      .post('/hardware/watchlist-advisor', {
        gameIds,
        cpuId: hardware.selectedCpuId,
        cpuModel: hardware.selectedCpuModel,
        cpuCores: hardware.cpuCores,
        gpuId: hardware.selectedGpuId,
        gpuModel: hardware.selectedGpuModel,
        ramGb: hardware.ramGb || 16,
        targetResolution: hardware.targetResolution || '1080p',
      })
      .then((res) => {
        if (mounted) setAdvisor(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setAdvisorLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [items, hardware.isProbing, hardware.selectedCpuId, hardware.selectedCpuModel, hardware.selectedGpuId, hardware.selectedGpuModel, hardware.ramGb, hardware.targetResolution, hardware.cpuCores]);

  const handleUpdateStatus = async (item: WatchlistEntry, newStatus: string) => {
    setStatusMenuAnchor(null);
    try {
      await api.post(`/games/${item.game?.slug}/watchlist`, {
        status: newStatus,
        favorite: item.favorite,
      });
      toast.success(`Updated to ${STATUS_MAP[newStatus]?.label || newStatus}`);
      fetchWatchlist();
    } catch (err: any) {
      toast.error('Failed to update status');
    }
  };

  const handleToggleFavorite = async (item: WatchlistEntry) => {
    try {
      const nextFav = !item.favorite;
      await api.post(`/games/${item.game?.slug}/watchlist`, {
        status: item.status,
        favorite: nextFav,
      });
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, favorite: nextFav } : it))
      );
      toast.success(nextFav ? 'Added to favorites!' : 'Removed from favorites');
    } catch (err: any) {
      toast.error('Failed to update favorite status');
    }
  };

  const handleRemove = async (item: WatchlistEntry) => {
    try {
      await api.delete(`/games/${item.game?.slug}/watchlist`);
      toast.success(`Removed ${item.game?.title} from watchlist`);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setCounts((prev) => ({
        ...prev,
        all: Math.max(0, (prev.all || 1) - 1),
        [item.status]: Math.max(0, (prev[item.status] || 1) - 1),
      }));
    } catch (err: any) {
      toast.error('Failed to remove from watchlist');
    }
  };

  const openEditModal = (item: WatchlistEntry) => {
    setEditItem(item);
    setEditHours(item.hoursPlayed !== null ? String(item.hoursPlayed) : '');
    setEditPlatform(item.platform || '');
    setEditNotes(item.notes || '');
  };

  const handleSaveDetails = async () => {
    if (!editItem) return;
    try {
      setSavingEdit(true);
      await api.post(`/games/${editItem.game?.slug}/watchlist`, {
        status: editItem.status,
        favorite: editItem.favorite,
        hoursPlayed: editHours ? Number(editHours) : null,
        platform: editPlatform.trim() || null,
        notes: editNotes.trim() || null,
      });
      toast.success('Saved backlog details');
      setEditItem(null);
      fetchWatchlist();
    } catch (err: any) {
      toast.error('Failed to save details');
    } finally {
      setSavingEdit(false);
    }
  };

  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = item.game?.title?.toLowerCase().includes(q);
    const genreMatch = item.game?.genre?.toLowerCase().includes(q);
    return titleMatch || genreMatch;
  });

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Page Header */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 6,
              height: 36,
              borderRadius: '3px',
              bgcolor: '#F5C518',
            }}
          />
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
              My Game Watchlist &amp; Backlog
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Track games you want to play, log hours beaten, and build your gaming backlog
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5}>
          <Button
            component={Link}
            href="/games/top-rated"
            variant="outlined"
            startIcon={<Iconify icon="solar:cup-star-bold" />}
            sx={{ fontWeight: 800, borderRadius: 1.5, borderColor: '#F5C518', color: '#F5C518' }}
          >
            Top Rated Games
          </Button>
          <Button
            component={Link}
            href="/games"
            variant="contained"
            startIcon={<Iconify icon="solar:magnifer-bold" />}
            sx={{ fontWeight: 800, borderRadius: 1.5, bgcolor: '#F5C518', color: '#000', '&:hover': { bgcolor: '#E2B616' } }}
          >
            Browse Games
          </Button>
        </Stack>
      </Stack>

      {/* Watchlist PC Readiness & Upgrade Advisor Banner */}
      {items.length > 0 && (
        <Card
          variant="outlined"
          sx={{
            p: { xs: 2, sm: 2.5 },
            mb: 3,
            borderRadius: 2.5,
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ md: 'center' }}
            spacing={2}
            sx={{ mb: advisor?.upgradeTiers?.length > 0 ? 2 : 0 }}
          >
            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
                <Chip
                  label="WATCHLIST HARDWARE ADVISOR"
                  color="primary"
                  size="small"
                  sx={{ fontWeight: 800, fontSize: 11 }}
                />
                {advisor && (
                  <Chip
                    label={`${advisor.smooth60Count} / ${advisor.pcGamesCount} PC Titles Ready (60+ FPS)`}
                    color={advisor.smooth60Count === advisor.pcGamesCount ? 'success' : 'warning'}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 800 }}
                  />
                )}
                {advisor?.consoleGamesCount > 0 && (
                  <Chip
                    label={`${advisor.consoleGamesCount} Console Only`}
                    size="small"
                    variant="outlined"
                    sx={{ fontWeight: 700 }}
                  />
                )}
              </Stack>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                Active Rig: {hardware.selectedGpuModel || 'Detecting GPU...'} • {hardware.ramGb || 16}GB RAM @ {(hardware.targetResolution || '1080p').toUpperCase()}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {advisorLoading
                  ? 'Scanning backlog requirements against your PC specs...'
                  : advisor
                    ? advisor.primaryBottleneck === 'BALANCED'
                      ? 'Your PC handles your PC backlog well. Optional GPU tiers below boost high-refresh headroom.'
                      : `Primary backlog bottleneck: ${advisor.primaryBottleneck}. Compare budget-to-enthusiast upgrade wins below.`
                    : 'Configure your PC profile to see how your rig handles your saved backlog.'}
              </Typography>
            </Box>

            <Button
              type="button"
              variant="outlined"
              size="small"
              onClick={openRigModal}
              sx={{ fontWeight: 800, textTransform: 'none', minHeight: 36, flexShrink: 0 }}
            >
              Change My PC
            </Button>
          </Stack>

          {advisor?.upgradeTiers?.length > 0 && (
            <Grid container spacing={1.5}>
              {advisor.upgradeTiers.map((tier: any, idx: number) => (
                <Grid item xs={12} md={4} key={`${tier.tier}-${idx}`}>
                  <Box
                    sx={{
                      p: 1.75,
                      borderRadius: 2,
                      bgcolor: 'background.neutral',
                      border: '1px solid',
                      borderColor: tier.tier === 'Sweet Spot' ? 'primary.main' : 'divider',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                        <Chip label={`${tier.tier} ${tier.component}`} size="small" color={tier.tier === 'Sweet Spot' ? 'primary' : 'default'} sx={{ fontWeight: 800, fontSize: 10.5 }} />
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'success.main' }}>
                          {tier.gamesUnlockedCount > 0 ? `+${tier.gamesUnlockedCount} games unlocked` : `+${tier.estimatedFpsGain} avg FPS`}
                        </Typography>
                      </Stack>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {tier.suggestedModel}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        {tier.priceTier} • {tier.reason}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      color="warning"
                      href={tier.affiliateUrl}
                      target="_blank"
                      rel="noopener sponsored"
                      sx={{ fontWeight: 700, textTransform: 'none', alignSelf: 'flex-start', mt: 0.5 }}
                    >
                      View {tier.component} Deals
                    </Button>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </Card>
      )}

      {/* Status Filter Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTabs-indicator': { bgcolor: '#F5C518', height: 3 },
            '& .MuiTab-root': { fontWeight: 800, textTransform: 'none', fontSize: 14 },
          }}
        >
          <Tab
            value="all"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>All Games</span>
                <Chip label={counts.all || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800 }} />
              </Stack>
            }
          />
          <Tab
            value="plan_to_play"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Plan to Play</span>
                <Chip label={counts.plan_to_play || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800, bgcolor: 'rgba(56, 189, 248, 0.15)', color: '#38BDF8' }} />
              </Stack>
            }
          />
          <Tab
            value="playing"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Currently Playing</span>
                <Chip label={counts.playing || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800, bgcolor: 'rgba(52, 211, 153, 0.15)', color: '#34D399' }} />
              </Stack>
            }
          />
          <Tab
            value="completed"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Completed</span>
                <Chip label={counts.completed || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800, bgcolor: 'rgba(245, 197, 24, 0.2)', color: '#F5C518' }} />
              </Stack>
            }
          />
          <Tab
            value="on_hold"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>On Hold</span>
                <Chip label={counts.on_hold || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800 }} />
              </Stack>
            }
          />
          <Tab
            value="dropped"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Dropped</span>
                <Chip label={counts.dropped || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800 }} />
              </Stack>
            }
          />
          <Tab
            value="favorite"
            label={
              <Stack direction="row" spacing={1} alignItems="center">
                <span>Favorites</span>
                <Chip label={counts.favorite || 0} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 800, bgcolor: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }} />
              </Stack>
            }
          />
        </Tabs>
      </Box>

      {/* Search & Sort Filters Bar */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField
          placeholder="Filter by title or genre..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          sx={{ flexGrow: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="solar:magnifer-linear" sx={{ color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          select
          label="Sort By"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="created_at_desc">Date Added (Newest)</MenuItem>
          <MenuItem value="created_at_asc">Date Added (Oldest)</MenuItem>
          <MenuItem value="rating_desc">Highest Rated (Community)</MenuItem>
          <MenuItem value="hours_desc">Most Hours Played</MenuItem>
          <MenuItem value="title_asc">Title (A - Z)</MenuItem>
        </TextField>
      </Stack>

      {/* Watchlist Cards Grid */}
      {loading ? (
        <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Grid item xs={6} sm={6} md={4} lg={3} key={i}>
              <Card variant="outlined" sx={{ borderRadius: 2, p: { xs: 1.25, sm: 2 } }}>
                <Skeleton variant="rectangular" sx={{ width: '100%', aspectRatio: '16/9', borderRadius: 1 }} />
                <Skeleton width="70%" height={24} sx={{ mt: 1.5 }} />
                <Skeleton width="40%" height={16} sx={{ mt: 0.5 }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredItems.length === 0 ? (
        <Card
          variant="outlined"
          sx={{
            py: 8,
            px: 3,
            textAlign: 'center',
            borderRadius: 3,
            bgcolor: alpha((theme.palette.background as any).neutral || theme.palette.action.hover, 0.5),
            border: '2px dashed',
            borderColor: 'divider',
          }}
        >
          <Iconify icon="solar:bookmark-circle-bold" width={64} sx={{ color: '#F5C518', mb: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 1 }}>
            {activeTab === 'all' ? 'Your Watchlist is Empty' : `No ${activeTab.replace('_', ' ')} games found`}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 460, mx: 'auto', mb: 3 }}>
            Add games to your backlog by clicking the <strong>+ Watchlist</strong> button on any game page or explore our top-rated catalog!
          </Typography>
          <Button
            component={Link}
            href="/games"
            variant="contained"
            size="large"
            startIcon={<Iconify icon="solar:gamepad-bold" />}
            sx={{
              fontWeight: 800,
              bgcolor: '#F5C518',
              color: '#000',
              '&:hover': { bgcolor: '#E2B616' },
            }}
          >
            Explore Games Catalog
          </Button>
        </Card>
      ) : (
        <Grid container spacing={{ xs: 1.5, sm: 2.5 }}>
          {filteredItems.map((item) => {
            const statusConfig = STATUS_MAP[item.status] || STATUS_MAP.plan_to_play;
            const gameRating = Number(item.game?.userRating || 0);
            const releaseYear = item.game?.releaseDate ? new Date(item.game.releaseDate).getFullYear() : null;
            const gamePerf = item.game?.slug ? advisor?.perGame?.[item.game.slug] : null;
            const isPcItem = item.game ? getGamePlatformInfo(item.game).isPc : true;

            return (
              <Grid item xs={6} sm={6} md={4} lg={3} key={item.id}>
                <Card
                  component="article"
                  variant="outlined"
                  sx={{
                    containerType: 'inline-size',
                    height: '100%',
                    borderRadius: 2.5,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    bgcolor: 'background.paper',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                      borderColor: '#F5C518',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
                    },
                  }}
                >
                  <Box>
                    {/* Poster Header */}
                    <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16/9', bgcolor: 'background.neutral' }}>
                      <Link href={`/games/${item.game?.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                        <Box
                          component="img"
                          src={getSafeGameCover(item.game?.coverUrl || item.game?.bannerUrl, item.game?.slug || item.game?.title)}
                          alt={item.game?.title || 'Game'}
                          loading="lazy"
                          sx={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                        />
                      </Link>

                      {/* Favorite Button */}
                      <IconButton
                        size="small"
                        onClick={() => handleToggleFavorite(item)}
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          bgcolor: 'rgba(0,0,0,0.6)',
                          backdropFilter: 'blur(4px)',
                          color: item.favorite ? '#EF4444' : 'rgba(255,255,255,0.7)',
                          '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' },
                        }}
                      >
                        <Iconify icon={item.favorite ? 'solar:heart-bold' : 'solar:heart-outline'} width={18} />
                      </IconButton>

                      {/* Metascore if present */}
                      {item.game?.metacriticScore && (
                        <Chip
                          label={Math.round(Number(item.game.metacriticScore) * 10)}
                          size="small"
                          sx={{
                            position: 'absolute',
                            bottom: 8,
                            right: 8,
                            fontWeight: 900,
                            fontSize: 10,
                            height: 20,
                            bgcolor: Number(item.game.metacriticScore) >= 8 ? '#66CC33' : '#FFCC33',
                            color: '#000',
                          }}
                        />
                      )}
                    </Box>

                    {/* Card Content */}
                    <Box sx={{ p: { xs: 1.25, sm: 2 } }}>
                      {/* Status Chip (Clickable for quick switch) */}
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1.5 }}>
                        <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                          <Chip
                            icon={<Iconify icon={statusConfig.icon} width={14} />}
                            label={statusConfig.label}
                            size="small"
                            onClick={(e) => setStatusMenuAnchor({ el: e.currentTarget, item })}
                            sx={{
                              fontWeight: 800,
                              fontSize: 11,
                              bgcolor: statusConfig.bg,
                              color: statusConfig.color,
                              cursor: 'pointer',
                              '&:hover': { opacity: 0.85 },
                            }}
                          />
                          {isPcItem && gamePerf && (
                            <Chip
                              label={`~${gamePerf.estimatedFps} FPS`}
                              size="small"
                              variant="outlined"
                              color={gamePerf.canRun60 ? 'success' : gamePerf.canRunMinimum ? 'warning' : 'error'}
                              sx={{ fontWeight: 800, fontSize: 10.5, height: 22 }}
                            />
                          )}
                        </Stack>

                        {/* Remove button */}
                        <Tooltip title="Remove from Watchlist">
                          <IconButton size="small" onClick={() => handleRemove(item)} sx={{ color: 'text.disabled' }}>
                            <Iconify icon="solar:trash-bin-trash-bold" width={16} />
                          </IconButton>
                        </Tooltip>
                      </Stack>

                      {/* Title */}
                      <Link href={`/games/${item.game?.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 800,
                            lineHeight: 1.3,
                            mb: 0.5,
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {item.game?.title}
                        </Typography>
                      </Link>

                      {/* Genre & Year */}
                      <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1.5 }}>
                        {item.game?.genre && (
                          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                            {item.game.genre.split(',')[0]}
                          </Typography>
                        )}
                        {releaseYear && (
                          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                            • {releaseYear}
                          </Typography>
                        )}
                      </Stack>

                      {/* User Rating & Community Rating */}
                      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Iconify icon="eva:star-fill" width={16} sx={{ color: '#F5C518' }} />
                          <Typography variant="caption" sx={{ fontWeight: 800 }}>
                            {gameRating > 0 ? gameRating.toFixed(1) : '–'}/10
                          </Typography>
                        </Stack>

                        {/* User personal rating */}
                        <Button
                          size="small"
                          onClick={() => setRateItem(item)}
                          startIcon={<Iconify icon={item.userRating ? 'eva:star-fill' : 'solar:star-outline'} sx={{ color: item.userRating ? '#38BDF8' : 'text.disabled' }} />}
                          sx={{
                            textTransform: 'none',
                            p: 0,
                            minWidth: 0,
                            fontWeight: 800,
                            fontSize: 11,
                            color: item.userRating ? '#38BDF8' : 'text.secondary',
                          }}
                        >
                          {item.userRating ? `${item.userRating}/10 You` : 'Rate'}
                        </Button>
                      </Stack>

                      {/* Backlog Metadata Tags: Platform & Hours */}
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                        {item.platform && (
                          <Chip
                            label={item.platform}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                          />
                        )}
                        {item.hoursPlayed !== null && (
                          <Chip
                            icon={<Iconify icon="solar:clock-circle-bold" width={12} />}
                            label={`${item.hoursPlayed} hrs`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                          />
                        )}
                      </Stack>

                      {/* Notes snippet if present */}
                      {item.notes && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            fontStyle: 'italic',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          &ldquo;{item.notes}&rdquo;
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {/* Card Bottom Actions */}
                  <Box sx={{ p: { xs: 1.25, sm: 1.5 }, pt: 0, borderTop: '1px solid', borderColor: 'divider', mt: 1 }}>
                    <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} sx={{ pt: 1 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        fullWidth
                        startIcon={<Iconify icon="solar:pen-bold" />}
                        onClick={() => openEditModal(item)}
                        sx={{ fontWeight: 800, fontSize: { xs: 10.5, sm: 11 }, textTransform: 'none' }}
                      >
                        Edit Details
                      </Button>
                      <Button
                        component={Link}
                        href={`/games/${item.game?.slug}`}
                        size="small"
                        variant="contained"
                        sx={{ fontWeight: 800, fontSize: 11, textTransform: 'none', minWidth: { xs: 36, sm: 44 } }}
                      >
                        <Iconify icon="solar:arrow-right-bold" />
                      </Button>
                    </Stack>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Recommended Next For Your Backlog */}
      <Box sx={{ mt: 6 }}>
        <RecommendedGamesSection
          title="Recommended Next For Your Backlog"
          subtitle="Picked from your watchlist genres and calibrated for your PC rig."
          favoriteGenres={Array.from(
            new Set(
              items
                .flatMap((entry) => (entry.game?.genre || '').split(/[,/]/))
                .map((s) => s.trim())
                .filter((s) => s.length > 2)
            )
          )}
          excludeSlugs={items.map((entry) => entry.game?.slug || '').filter(Boolean)}
        />
      </Box>

      {/* Quick Status Change Menu */}
      <Menu
        anchorEl={statusMenuAnchor?.el}
        open={Boolean(statusMenuAnchor)}
        onClose={() => setStatusMenuAnchor(null)}
      >
        {Object.entries(STATUS_MAP).map(([key, config]: [string, any]) => (
          <MenuItem
            key={key}
            onClick={() => statusMenuAnchor && handleUpdateStatus(statusMenuAnchor.item, key)}
            selected={statusMenuAnchor?.item.status === key}
            sx={{ fontWeight: 700, gap: 1.5 }}
          >
            <Iconify icon={config.icon} sx={{ color: config.color }} />
            {config.label}
          </MenuItem>
        ))}
      </Menu>

      {/* Edit Backlog Details Dialog */}
      <Dialog open={Boolean(editItem)} onClose={() => setEditItem(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          Backlog Details: {editItem?.game?.title}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Stack spacing={2.5}>
            <TextField
              label="Platform"
              placeholder="e.g. PC, Steam Deck, PS5, Xbox, Switch"
              value={editPlatform}
              onChange={(e) => setEditPlatform(e.target.value)}
              fullWidth
            />

            <TextField
              label="Hours Played"
              type="number"
              placeholder="e.g. 45"
              value={editHours}
              onChange={(e) => setEditHours(e.target.value)}
              fullWidth
            />

            <TextField
              label="Personal Notes"
              placeholder="Difficulty, backlog priority, build used..."
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              multiline
              rows={3}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditItem(null)} color="inherit" disabled={savingEdit}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveDetails}
            disabled={savingEdit}
            sx={{ fontWeight: 800, bgcolor: '#F5C518', color: '#000', '&:hover': { bgcolor: '#E2B616' } }}
          >
            {savingEdit ? <CircularProgress size={20} sx={{ color: '#000' }} /> : 'Save Details'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Interactive 10-Star Rating Modal */}
      {rateItem && (
        <GameRatingDialog
          open={Boolean(rateItem)}
          onClose={() => setRateItem(null)}
          gameSlug={rateItem.game?.slug || ''}
          gameTitle={rateItem.game?.title || ''}
          currentRating={rateItem.userRating}
          onRatingSubmitted={(newScore) => {
            setItems((prev) =>
              prev.map((it) => (it.id === rateItem.id ? { ...it, userRating: newScore } : it))
            );
          }}
        />
      )}
    </Container>
  );
}
