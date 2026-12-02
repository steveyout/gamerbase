'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Switch from '@mui/material/Switch';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Snackbar from '@mui/material/Snackbar';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import DialogTitle from '@mui/material/DialogTitle';
import { alpha, useTheme } from '@mui/material/styles';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import Skeleton from '@mui/material/Skeleton';

import { DashboardContent } from 'src/layouts/dashboard';
import axiosInstance from 'src/utils/axios';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const PLACEMENT_ZONES = [
  { value: 'home_mid_banner', label: 'Home Page Mid-Section Banner' },
  { value: 'community_feed_native', label: 'Community Feed Native Card' },
  { value: 'sidebar_skyscraper', label: 'Right Sidebar Skyscraper' },
  { value: 'game_detail_sponsor', label: 'Game Details Hardware Sponsor' },
  { value: 'benchmark_comparison_banner', label: 'Benchmark Comparison Banner' },
  { value: 'footer_leaderboard', label: 'Footer Leaderboard Slot' },
];

const AD_FORMATS = [
  { value: 'banner', label: 'Horizontal Leaderboard Banner' },
  { value: 'native_card', label: 'Native Community Feed Card' },
  { value: 'sidebar', label: 'Sidebar Spotlight Box' },
];

const DEFAULT_AD_FORM = {
  title: '',
  sponsorName: '',
  placementZone: 'home_mid_banner',
  adFormat: 'banner',
  headline: '',
  description: '',
  imageUrl: '',
  targetUrl: 'https://',
  ctaText: 'Explore Deal',
  badgeText: 'SPONSORED',
  accentColor: '#00A76F',
  priority: 20,
  isActive: true,
};

export function AdminAdsView({ embedded = false }) {
  const theme = useTheme();

  const [ads, setAds] = useState([]);
  const [summary, setSummary] = useState({
    totalAds: 0,
    activeCount: 0,
    pausedCount: 0,
    totalImpressions: 0,
    totalClicks: 0,
    avgCtr: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Server-side pagination
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [meta, setMeta] = useState({
    total: 0,
    perPage: 10,
    currentPage: 1,
    lastPage: 1,
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState(null);
  const [selectedAds, setSelectedAds] = useState([]);

  const handleSelectAllAds = (e) => {
    if (e.target.checked) {
      setSelectedAds(ads.map((a) => a.id));
    } else {
      setSelectedAds([]);
    }
  };

  const handleSelectAd = (id) => {
    setSelectedAds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkAdAction = async (action) => {
    if (selectedAds.length === 0) return;
    try {
      const res = await axiosInstance.post('/api/v1/admin/ads/bulk-action', {
        adIds: selectedAds,
        action,
      });
      setToast({
        open: true,
        message: res.data?.message || `Bulk ${action} completed successfully!`,
        severity: 'success',
      });
      setSelectedAds([]);
      fetchAds();
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || `Failed to bulk ${action} campaigns`,
        severity: 'error',
      });
    }
  };
  const [form, setForm] = useState(DEFAULT_AD_FORM);
  const [saving, setSaving] = useState(false);

  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchAds = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/v1/admin/ads', {
        params: {
          page,
          limit: rowsPerPage,
          search: search || undefined,
          zone: zoneFilter !== 'all' ? zoneFilter : undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
        },
      });
      setAds(res.data?.data || []);
      if (res.data?.meta) {
        setMeta(res.data.meta);
      } else {
        setMeta({
          total: res.data?.data?.length || 0,
          perPage: rowsPerPage,
          currentPage: page,
          lastPage: 1,
        });
      }
      if (res.data?.summary) {
        setSummary(res.data.summary);
      }
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || 'Failed to load ad placements',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, zoneFilter, statusFilter]);

  useEffect(() => {
    fetchAds();
  }, [fetchAds]);

  const handleOpenCreate = () => {
    setEditingAd(null);
    setForm(DEFAULT_AD_FORM);
    setDialogOpen(true);
  };

  const handleOpenEdit = (ad) => {
    setEditingAd(ad);
    setForm({
      title: ad.title || '',
      sponsorName: ad.sponsorName || '',
      placementZone: ad.placementZone || 'home_mid_banner',
      adFormat: ad.adFormat || 'banner',
      headline: ad.headline || '',
      description: ad.description || '',
      imageUrl: ad.imageUrl || '',
      targetUrl: ad.targetUrl || 'https://',
      ctaText: ad.ctaText || 'Learn More',
      badgeText: ad.badgeText || 'SPONSORED',
      accentColor: ad.accentColor || '#00A76F',
      priority: Number(ad.priority ?? 10),
      isActive: Boolean(ad.isActive),
    });
    setDialogOpen(true);
  };

  const handleSaveAd = async () => {
    if (!form.title.trim() || !form.sponsorName.trim() || !form.targetUrl.trim()) {
      setToast({
        open: true,
        message: 'Title, Sponsor Name, and Target URL are required.',
        severity: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      if (editingAd) {
        await axiosInstance.put(`/api/v1/admin/ads/${editingAd.id}`, form);
        setToast({ open: true, message: `Updated ad "${form.title}"!`, severity: 'success' });
      } else {
        await axiosInstance.post('/api/v1/admin/ads', form);
        setToast({ open: true, message: `Created ad "${form.title}"!`, severity: 'success' });
      }
      setDialogOpen(false);
      fetchAds();
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || 'Failed to save ad placement',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (ad) => {
    try {
      const res = await axiosInstance.patch(`/api/v1/admin/ads/${ad.id}/toggle`, {
        isActive: !ad.isActive,
      });
      setToast({
        open: true,
        message: res.data?.message || 'Ad status updated',
        severity: 'success',
      });
      fetchAds();
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || 'Failed to toggle ad status',
        severity: 'error',
      });
    }
  };

  const handleDeleteAd = async (ad) => {
    try {
      await axiosInstance.delete(`/api/v1/admin/ads/${ad.id}`);
      setToast({ open: true, message: `Deleted ad "${ad.title}"`, severity: 'info' });
      fetchAds();
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || 'Failed to delete ad placement',
        severity: 'error',
      });
    }
  };

  const content = (
    <Stack spacing={{ xs: 2.5, md: 3.5 }} sx={{ pb: 4 }}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ pt: 1 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            Ads & Hardware Sponsorships Manager
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Manage sponsored banners, native community cards, hardware affiliate deals, and click-through metrics across GamerBase.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Tooltip title="Refresh Ad Campaigns & CTR Metrics">
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:refresh-bold" />}
              onClick={fetchAds}
              sx={{ fontWeight: 700 }}
            >
              Refresh
            </Button>
          </Tooltip>
          <Button
            variant="contained"
            color="warning"
            startIcon={<Iconify icon="solar:add-circle-bold" />}
            onClick={handleOpenCreate}
            sx={{ fontWeight: 800 }}
          >
            New Ad Campaign
          </Button>
        </Stack>
      </Stack>

      {/* KPI Summary Cards */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, border: `1px solid ${alpha(theme.palette.primary.main, 0.25)}`, height: '100%' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              ACTIVE PLACEMENTS
            </Typography>
            {loading ? (
              <>
                <Skeleton variant="rounded" width={88} height={36} sx={{ my: 0.5 }} />
                <Skeleton variant="text" width="65%" height={18} />
              </>
            ) : (
              <>
                <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'primary.main' }}>
                  {summary.activeCount} / {summary.totalAds}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {summary.pausedCount} paused campaigns
                </Typography>
              </>
            )}
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, border: `1px solid ${alpha(theme.palette.info.main, 0.25)}`, height: '100%' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              TOTAL IMPRESSIONS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={88} height={36} sx={{ my: 0.5 }} />
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'info.main' }}>
                {Number(summary.totalImpressions || 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Real-time zone views
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`, height: '100%' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              TOTAL CLICKS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={88} height={36} sx={{ my: 0.5 }} />
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'warning.main' }}>
                {Number(summary.totalClicks || 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Verified outbound clicks
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, border: `1px solid ${alpha(theme.palette.success.main, 0.25)}`, height: '100%' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              AVERAGE CTR
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={88} height={36} sx={{ my: 0.5 }} />
            ) : (
              <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5, color: 'success.main' }}>
                {summary.avgCtr}%
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Click-through conversion rate
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ p: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by campaign title, sponsor name, or headline..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 240 } }}>
            <InputLabel>Placement Zone</InputLabel>
            <Select
              label="Placement Zone"
              value={zoneFilter}
              onChange={(e) => {
                setZoneFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="all">All Placement Zones</MenuItem>
              {PLACEMENT_ZONES.map((z) => (
                <MenuItem key={z.value} value={z.value}>
                  {z.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 170 } }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="active">Active Only</MenuItem>
              <MenuItem value="paused">Paused Only</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Card>

      {/* Ads Table */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        {selectedAds.length > 0 && (
          <Box
            sx={{
              p: 1.5,
              px: 2.5,
              bgcolor: 'action.selected',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
              {selectedAds.length} campaign{selectedAds.length > 1 ? 's' : ''} selected
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                color="success"
                startIcon={<Iconify icon="solar:play-bold" />}
                onClick={() => handleBulkAdAction('activate')}
                sx={{ fontWeight: 800 }}
              >
                Bulk Activate
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                startIcon={<Iconify icon="solar:pause-bold" />}
                onClick={() => handleBulkAdAction('pause')}
                sx={{ fontWeight: 800 }}
              >
                Bulk Pause
              </Button>
              <Button
                size="small"
                variant="contained"
                color="error"
                startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
                onClick={() => handleBulkAdAction('delete')}
                sx={{ fontWeight: 800 }}
              >
                Bulk Delete
              </Button>
            </Stack>
          </Box>
        )}
        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table sx={{ minWidth: 840 }}>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Creative & Sponsor</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Placement Zone</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800 }}>Impressions</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800 }}>Clicks</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800 }}>CTR</TableCell>
                <TableCell align="center" sx={{ fontWeight: 800 }}>Active</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : ads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      No ad placements found matching your filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                ads.map((ad) => (
                  <TableRow key={ad.id} hover selected={selectedAds.includes(ad.id)}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        size="small"
                        checked={selectedAds.includes(ad.id)}
                        onChange={() => handleSelectAd(ad.id)}
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 360 }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        {ad.imageUrl && (
                          <Box
                            component="img"
                            src={ad.imageUrl}
                            alt={ad.title}
                            sx={{
                              width: 68,
                              height: 46,
                              objectFit: 'cover',
                              borderRadius: 1,
                              flexShrink: 0,
                              border: `1px solid ${alpha(ad.accentColor || '#00A76F', 0.4)}`,
                            }}
                          />
                        )}
                        <Box sx={{ minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              size="small"
                              label={ad.badgeText || 'SPONSORED'}
                              sx={{
                                height: 18,
                                fontSize: '0.62rem',
                                fontWeight: 900,
                                bgcolor: alpha(ad.accentColor || '#FFAB00', 0.16),
                                color: ad.accentColor || '#FFAB00',
                              }}
                            />
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                              {ad.sponsorName}
                            </Typography>
                          </Stack>
                          <Typography variant="subtitle2" noWrap sx={{ fontWeight: 800, mt: 0.3 }}>
                            {ad.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{ color: 'text.secondary', display: 'block' }}
                          >
                            {ad.headline || ad.targetUrl}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={
                          PLACEMENT_ZONES.find((z) => z.value === ad.placementZone)?.label ||
                          ad.placementZone
                        }
                        sx={{ fontWeight: 700, fontSize: 11 }}
                      />
                      <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 0.5 }}>
                        Format: {ad.adFormat} • Priority: {ad.priority}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {Number(ad.impressionsCount || 0).toLocaleString()}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'warning.main' }}>
                        {Number(ad.clicksCount || 0).toLocaleString()}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        size="small"
                        color={Number(ad.ctr || 0) >= 5 ? 'success' : 'default'}
                        label={`${ad.ctr ?? 0}%`}
                        sx={{ fontWeight: 800 }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Tooltip title={ad.isActive ? 'Pause Ad Campaign' : 'Activate Ad Campaign'}>
                        <Switch
                          checked={Boolean(ad.isActive)}
                          onChange={() => handleToggleActive(ad)}
                          color="success"
                        />
                      </Tooltip>
                    </TableCell>

                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                        <Tooltip title="Edit Ad Creative & Targeting">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEdit(ad)}
                          >
                            <Iconify icon="solar:pen-bold" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Ad Placement Permanently">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteAd(ad)}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Server-side Table Pagination */}
        <TablePagination
          component="div"
          count={meta.total || ads.length}
          page={Math.max(0, page - 1)}
          rowsPerPage={rowsPerPage}
          onPageChange={(e, newPage) => setPage(newPage + 1)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(1);
          }}
          rowsPerPageOptions={[5, 10, 20, 50]}
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        />
      </Card>

      {/* Create / Edit Ad Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingAd ? `Edit Ad Placement: ${editingAd.title}` : 'Create New Ad Placement'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2.5} sx={{ pt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Campaign Title *"
                placeholder="e.g. NVIDIA RTX 50-Series DLSS 4 Showcase"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Sponsor / Brand Name *"
                placeholder="e.g. NVIDIA GeForce, MSI Gaming, Framework"
                value={form.sponsorName}
                onChange={(e) => setForm({ ...form, sponsorName: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Placement Zone</InputLabel>
                <Select
                  label="Placement Zone"
                  value={form.placementZone}
                  onChange={(e) => setForm({ ...form, placementZone: e.target.value })}
                >
                  {PLACEMENT_ZONES.map((z) => (
                    <MenuItem key={z.value} value={z.value}>
                      {z.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Ad Format</InputLabel>
                <Select
                  label="Ad Format"
                  value={form.adFormat}
                  onChange={(e) => setForm({ ...form, adFormat: e.target.value })}
                >
                  {AD_FORMATS.map((f) => (
                    <MenuItem key={f.value} value={f.value}>
                      {f.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Display Headline"
                placeholder="e.g. Multiply Frame Rates with DLSS 4 Multi-Frame Generation"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description Copy"
                placeholder="Short compelling pitch tailored for PC gamers and hardware enthusiasts..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Target Destination URL *"
                placeholder="https://..."
                value={form.targetUrl}
                onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Banner / Thumbnail Image URL"
                placeholder="https://images.unsplash.com/..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="CTA Button Text"
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Sponsor Badge Label"
                value={form.badgeText}
                onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
              />
            </Grid>

            <Grid item xs={6} sm={2}>
              <TextField
                fullWidth
                label="Accent Hex"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              />
            </Grid>

            <Grid item xs={6} sm={2}>
              <TextField
                fullWidth
                type="number"
                label="Priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleSaveAd}
            disabled={saving}
            sx={{ fontWeight: 800 }}
          >
            {saving ? 'Saving...' : editingAd ? 'Update Ad Campaign' : 'Create Ad Campaign'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4500}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast({ ...toast, open: false })}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Stack>
  );

  if (embedded) return content;

  return <DashboardContent maxWidth="xl">{content}</DashboardContent>;
}
