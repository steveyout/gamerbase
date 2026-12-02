'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import InputAdornment from '@mui/material/InputAdornment';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { Editor } from 'src/components/editor';
import { api } from 'src/utils/api';
import { SmtpAndWelcomeCard } from 'src/components/admin/smtp-and-welcome-card';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const INITIAL_TEMPLATES = [
  {
    id: 'welcome',
    name: 'Welcome to GamerBase',
    subject: 'Welcome to GamerBase, {{userName}}!',
    category: 'Onboarding',
    status: 'Active',
    defaultBody:
      'Welcome to GamerBase, {{userName}}!\n\nYour account is ready. Compare 1% Low FPS benchmarks, follow DRM status updates, and share your PC benchmarks with the community.',
  },
  {
    id: 'newsletter',
    name: 'Weekly Benchmarks & Digest',
    subject: 'GamerBase Weekly Digest: Top Benchmarks & Optimization Watch',
    category: 'Newsletter',
    status: 'Active',
    defaultBody:
      'Hello {{userName}},\n\nHere is this week’s PC optimization & benchmark digest across 1080p, 1440p, and 4K Ultra presets. Check out the newly verified community runs on your dashboard.',
  },
  {
    id: 'crack_alert',
    name: 'Denuvo Stripped / DRM Status Alert',
    subject: 'DRM Status Alert: Major Protection Update on GamerBase',
    category: 'Preservation',
    status: 'Active',
    defaultBody:
      'Attention {{userName}},\n\nA major DRM protection status change has been verified by community consensus. Review frame-time impact and preservation notes in the Crack Status Tracker.',
  },
  {
    id: 'security',
    name: 'Security & Account Compliance Notice',
    subject: 'Important Security Notice for your GamerBase Account',
    category: 'Security',
    status: 'Active',
    defaultBody:
      'Hello {{userName}},\n\nWe have upgraded our session authentication and security audit trail on gamerbase.co. Review your active hardware profile and account settings in your dashboard.',
  },
];

export function AdminEmailsView() {
  const [templates] = useState(INITIAL_TEMPLATES);
  const [campaigns, setCampaigns] = useState([]);
  const [campaignsMeta, setCampaignsMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 15 });
  const [transports, setTransports] = useState([]);
  const [overview, setOverview] = useState(null);
  const [queueStats, setQueueStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dispatching, setDispatching] = useState(false);

  // Search & pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  // Campaign / Mass Email Composer Modal
  const [composerOpen, setComposerOpen] = useState(false);
  const [campaignForm, setCampaignForm] = useState({
    title: 'Monthly Hardware & DRM Intelligence Digest',
    subject: 'GamerBase Monthly Update: New Verified Benchmarks & DRM Alerts',
    audience: 'all',
    singleEmail: 'admin@gamerbase.co',
    template: 'newsletter',
    channel: 'both',
    actionLabel: 'Explore GamerBase Dashboard',
    actionUrl: 'https://gamerbase.co/dashboard',
    message:
      'Hello {{userName}},\n\nNew hardware benchmarks, GPU VRAM stress tests, and DRM preservation updates have landed on GamerBase. Visit your dashboard to check compatibility with your rig.',
  });

  const [notice, setNotice] = useState(null);
  const [errorNotice, setErrorNotice] = useState(null);
  const loadMoreRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchCommunicationsData = useCallback(
    async (targetPage = page, append = false) => {
      setLoading(true);
      try {
        const [campRes, notifRes, statsRes] = await Promise.allSettled([
          api.get('/admin/communications/campaigns', {
            params: {
              page: targetPage,
              limit: perPage,
              q: debouncedQuery || undefined,
              status: statusFilter !== 'all' ? statusFilter : undefined,
            },
          }),
          api.get('/admin/notifications', { params: { page: 1, limit: 15 } }),
          api.get('/admin/stats'),
        ]);

        if (campRes.status === 'fulfilled' && campRes.value.data) {
          const items = Array.isArray(campRes.value.data.data) ? campRes.value.data.data : [];
          setCampaigns((prev) => (append ? [...prev, ...items] : items));
          if (campRes.value.data.meta) setCampaignsMeta(campRes.value.data.meta);
          if (campRes.value.data.queue) setQueueStats(campRes.value.data.queue);
        }

        if (notifRes.status === 'fulfilled' && notifRes.value.data) {
          const nItems = Array.isArray(notifRes.value.data.data)
            ? notifRes.value.data.data
            : Array.isArray(notifRes.value.data)
              ? notifRes.value.data
              : [];
          setTransports(nItems);
        }

        if (statsRes.status === 'fulfilled' && statsRes.value.data?.overview) {
          setOverview(statsRes.value.data.overview);
        }
      } catch (err) {
        console.error('Failed to fetch communication data:', err);
      } finally {
        setLoading(false);
      }
    },
    [page, perPage, debouncedQuery, statusFilter]
  );

  useEffect(() => {
    fetchCommunicationsData(page, false);
  }, [fetchCommunicationsData, page]);

  // Poll queue stats while any campaign is queued/processing
  useEffect(() => {
    const hasActiveCampaign = campaigns.some((c) => c.status === 'queued' || c.status === 'processing');
    if (!hasActiveCampaign) return undefined;

    const interval = setInterval(() => {
      fetchCommunicationsData(1, false);
    }, 3500);
    return () => clearInterval(interval);
  }, [campaigns, fetchCommunicationsData]);

  const handleOpenTemplate = (tpl) => {
    setCampaignForm((prev) => ({
      ...prev,
      title: tpl.name,
      subject: tpl.subject,
      template: tpl.id,
      message: tpl.defaultBody,
    }));
    setComposerOpen(true);
  };

  const handleDispatchCampaign = async () => {
    if (!campaignForm.subject.trim() || !campaignForm.message.trim()) {
      setErrorNotice('Subject and message body are required.');
      return;
    }
    setDispatching(true);
    setErrorNotice(null);
    try {
      const res = await api.post('/admin/communications/campaigns', campaignForm);
      setNotice(
        res.data?.message ||
          'Mass communication dispatched and queued for asynchronous delivery (HTTP 202 Accepted — non-blocking).'
      );
      setComposerOpen(false);
      await fetchCommunicationsData(1, false);
      setTimeout(() => setNotice(null), 6000);
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Failed to enqueue mass communication campaign.');
    } finally {
      setDispatching(false);
    }
  };

  const mailQueue = queueStats?.mailQueue || overview?.queueStats?.mailQueue || {
    waiting: 0,
    active: 0,
    completed: 0,
    failed: 0,
  };

  return (
    <DashboardContent maxWidth="xl">
      {notice && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setNotice(null)}>
          {notice}
        </Alert>
      )}
      {errorNotice && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setErrorNotice(null)}>
          {errorNotice}
        </Alert>
      )}

      {/* HEADER */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap' }}>
              <Chip
                label="ASYNC EMAIL QUEUE"
                color="secondary"
                variant="soft"
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: 11,
                }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Background Worker Delivery • Active Recipients: {overview?.totalUsers ?? 0}
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              Email Campaigns &amp; Notifications
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 760, mt: 0.5 }}>
              Mass email campaigns and platform broadcasts are queued via background workers (`202 Accepted`) without blocking requests.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Iconify icon="solar:refresh-bold" />}
              onClick={() => fetchCommunicationsData(1, false)}
              sx={{ fontWeight: 600 }}
            >
              Refresh Queue
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<Iconify icon="solar:letter-bold" />}
              onClick={() => setComposerOpen(true)}
              sx={{ fontWeight: 600 }}
            >
              New Mass Campaign
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* LIVE QUEUE & CAMPAIGN METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              BACKGROUND WORKER QUEUE STATUS
            </Typography>
            {loading ? (
              <>
                <Skeleton variant="rounded" width={82} height={38} sx={{ my: 0.75 }} />
                <Skeleton variant="text" width="75%" height={18} />
              </>
            ) : (
              <>
                <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: '#A855F7' }}>
                  {(mailQueue.completed || 0).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
                  Completed Jobs • {mailQueue.active || 0} Active • {mailQueue.waiting || 0} Waiting
                </Typography>
              </>
            )}
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              MASS CAMPAIGNS DISPATCHED
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={76} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'info.main' }}>
                {(campaignsMeta.total || campaigns.length).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Non-blocking 202 Accepted dispatches
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              IN-APP & INSTANT LIVE ALERTS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={76} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'success.main' }}>
                {(overview?.totalNotifications ?? transports.length).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Real-time socket.io + DB notifications
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              ELIGIBLE RECIPIENT POOL
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={76} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
                {(overview?.activeUsers ?? overview?.totalUsers ?? 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Active non-banned accounts
            </Typography>
          </Card>
        </Grid>
      </Grid>

      <SmtpAndWelcomeCard onSuccess={setNotice} onError={setErrorNotice} onRefresh={() => fetchCommunicationsData(1, false)} />

      {/* MASS CAMPAIGNS QUEUE HISTORY TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
        <Box sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Queued Mass Email & Broadcast Campaigns
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Real-time job execution progress from background campaign workers.
              </Typography>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField
                size="small"
                placeholder="Search campaigns, subjects, job IDs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 260 }}
              />
              <TextField
                select
                size="small"
                label="Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="all">All Statuses</MenuItem>
                <MenuItem value="queued">Queued</MenuItem>
                <MenuItem value="processing">Processing</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="failed">Failed</MenuItem>
              </TextField>
            </Stack>
          </Stack>
        </Box>

        {loading && <LinearProgress color="secondary" />}

        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table sx={{ minWidth: 840 }}>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>ID / Job</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Campaign & Subject</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Audience</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Channel</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Delivery Progress</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Dispatched</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Worker Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {campaigns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    {loading ? 'Loading mass communication campaigns...' : 'No mass communication campaigns found. Click "New Mass Campaign" to dispatch a campaign.'}
                  </TableCell>
                </TableRow>
              ) : (
                campaigns.map((camp) => {
                  const total = Math.max(1, camp.totalRecipients || 1);
                  const sent = camp.sentCount || 0;
                  const pct = camp.status === 'completed' ? 100 : Math.min(100, Math.round((sent / total) * 100));
                  return (
                    <TableRow key={camp.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                        <strong>#{camp.id}</strong>
                        <Typography variant="caption" display="block" sx={{ color: 'text.secondary', fontFamily: 'monospace' }}>
                          {camp.jobId || 'sync-fallback'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                          {camp.title}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {camp.subject}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={(camp.audience || 'all').toUpperCase()}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 800, fontSize: 10 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={(camp.channel || 'both').toUpperCase()}
                          size="small"
                          color="secondary"
                          variant="soft"
                          sx={{ fontWeight: 800, fontSize: 10 }}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 170 }}>
                        <Stack spacing={0.5}>
                          <Stack direction="row" justifyContent="space-between">
                            <Typography variant="caption" sx={{ fontWeight: 800 }}>
                              {camp.sentCount ?? 0} / {camp.totalRecipients ?? 0} sent
                            </Typography>
                            {camp.failedCount > 0 && (
                              <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 800 }}>
                                {camp.failedCount} failed
                              </Typography>
                            )}
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={pct}
                            color={camp.status === 'failed' ? 'error' : camp.status === 'completed' ? 'success' : 'secondary'}
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>
                        {fRelativeOrDate(camp.createdAt)}
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={(camp.status || 'queued').toUpperCase()}
                          color={
                            camp.status === 'completed'
                              ? 'success'
                              : camp.status === 'failed'
                                ? 'error'
                                : camp.status === 'processing'
                                  ? 'warning'
                                  : 'info'
                          }
                          size="small"
                          sx={{ fontWeight: 900, fontSize: 10 }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          {campaignsMeta.currentPage < campaignsMeta.lastPage ? (
            <Button
              ref={loadMoreRef}
              size="small"
              variant="outlined"
              disabled={loading}
              onClick={() => fetchCommunicationsData(campaignsMeta.currentPage + 1, true)}
              startIcon={loading ? <CircularProgress size={14} /> : <Iconify icon="solar:double-alt-arrow-down-bold" />}
              sx={{ fontWeight: 800 }}
            >
              Load More Campaigns ({campaigns.length} of {campaignsMeta.total})
            </Button>
          ) : (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Showing {campaigns.length} of {campaignsMeta.total || campaigns.length} campaigns
            </Typography>
          )}

          <TablePagination
            component="div"
            count={campaignsMeta.total || campaigns.length}
            page={Math.max(0, (campaignsMeta.currentPage || 1) - 1)}
            rowsPerPage={perPage}
            onPageChange={(e, newPage) => setPage(newPage + 1)}
            onRowsPerPageChange={(e) => {
              setPerPage(parseInt(e.target.value, 10));
              setPage(1);
            }}
            rowsPerPageOptions={[10, 15, 25, 50]}
          />
        </Stack>
      </Card>

      {/* TEMPLATES TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              Transactional & Mass Campaign Presets
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Dynamic responsive templates with {'{{userName}}'} personalization.
            </Typography>
          </Box>
        </Box>

        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table sx={{ minWidth: 840 }}>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Template Name</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Subject Line</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {templates.map((tpl) => (
                <TableRow key={tpl.id} hover>
                  <TableCell sx={{ fontWeight: 700 }}>{tpl.name}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: 13 }}>{tpl.subject}</TableCell>
                  <TableCell>
                    <Chip label={tpl.category} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                  </TableCell>
                  <TableCell>
                    <Chip label={tpl.status} color="success" size="small" sx={{ fontWeight: 800, fontSize: 10 }} />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenTemplate(tpl)}
                      sx={{ fontWeight: 800, textTransform: 'none' }}
                    >
                      Use Template in Queue
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* RECENT OUTBOX LOGS */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Recent Notification & Delivery Status
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Real-time delivery confirmation and recipient engagement from the database.
          </Typography>
        </Box>

        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table sx={{ minWidth: 840 }}>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Channel / Type</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Subject & Message</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Dispatched</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Delivery State</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No recent dispatches recorded.
                  </TableCell>
                </TableRow>
              ) : (
                transports.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>#{log.id}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{(log.type || 'system').toUpperCase()}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      <strong>{log.title}</strong> — {log.message}
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>
                      {fRelativeOrDate(log.createdAt)}
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={log.isRead ? 'Read' : 'Delivered'}
                        color={log.isRead ? 'success' : 'info'}
                        size="small"
                        sx={{ fontWeight: 800, fontSize: 10 }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* MASS CAMPAIGN / QUEUE DISPATCH MODAL */}
      <Dialog open={composerOpen} onClose={() => setComposerOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          Dispatch Mass Communication Campaign (Asynchronous Worker)
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <Alert severity="info">
              Submitting this form enqueues an asynchronous background delivery job so HTTP responses return immediately (<code>202 Accepted</code>).
            </Alert>

            <Grid container spacing={2}>
              <Grid xs={12} md={6}>
                <TextField
                  label="Campaign Internal Title"
                  value={campaignForm.title}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, title: e.target.value }))}
                  fullWidth
                />
              </Grid>
              <Grid xs={12} md={6}>
                <TextField
                  select
                  label="Delivery Channel"
                  value={campaignForm.channel}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, channel: e.target.value }))}
                  fullWidth
                >
                  <MenuItem value="both">Email Queue (SMTP) + Instant Live Alert</MenuItem>
                  <MenuItem value="email">Email Queue (SMTP) Only</MenuItem>
                  <MenuItem value="notification">In-App & Instant Live Broadcast Only</MenuItem>
                </TextField>
              </Grid>

              <Grid xs={12} md={6}>
                <TextField
                  select
                  label="Target Recipient Audience"
                  value={campaignForm.audience}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, audience: e.target.value }))}
                  fullWidth
                >
                  <MenuItem value="all">All Active Registered Users</MenuItem>
                  <MenuItem value="verified_users">Verified Contributors (Karma &gt; 0)</MenuItem>
                  <MenuItem value="moderators">Moderators & Admins</MenuItem>
                  <MenuItem value="admins">Administrators Only</MenuItem>
                  <MenuItem value="single">Single Recipient Email (Test / Direct)</MenuItem>
                </TextField>
              </Grid>

              <Grid xs={12} md={6}>
                {campaignForm.audience === 'single' ? (
                  <TextField
                    label="Single Recipient Email Address"
                    value={campaignForm.singleEmail}
                    onChange={(e) => setCampaignForm((p) => ({ ...p, singleEmail: e.target.value }))}
                    fullWidth
                    placeholder="e.g. admin@gamerbase.co"
                  />
                ) : (
                  <TextField
                    select
                    label="Email Design Template"
                    value={campaignForm.template}
                    onChange={(e) => setCampaignForm((p) => ({ ...p, template: e.target.value }))}
                    fullWidth
                  >
                    <MenuItem value="newsletter">Newsletter / Weekly Digest</MenuItem>
                    <MenuItem value="crack_alert">DRM / Crack Alert</MenuItem>
                    <MenuItem value="security">Security & Compliance Notice</MenuItem>
                    <MenuItem value="welcome">Onboarding / Welcome</MenuItem>
                    <MenuItem value="custom">Custom Announcement</MenuItem>
                  </TextField>
                )}
              </Grid>

              <Grid xs={12}>
                <TextField
                  label="Email Subject Line"
                  value={campaignForm.subject}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, subject: e.target.value }))}
                  fullWidth
                />
              </Grid>

              <Grid xs={12}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
                  Campaign Body Content (Rich Text / HTML with {'{{userName}}'} variable)
                </Typography>
                <Editor
                  value={campaignForm.message}
                  onChange={(val) => setCampaignForm((p) => ({ ...p, message: val }))}
                  placeholder="Draft your rich campaign message with formatting, lists, and links..."
                  sx={{ minHeight: 200 }}
                />
              </Grid>

              <Grid xs={12} md={6}>
                <TextField
                  label="CTA Button Label (Optional)"
                  value={campaignForm.actionLabel}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, actionLabel: e.target.value }))}
                  fullWidth
                />
              </Grid>
              <Grid xs={12} md={6}>
                <TextField
                  label="CTA Button URL (Optional)"
                  value={campaignForm.actionUrl}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, actionUrl: e.target.value }))}
                  fullWidth
                />
              </Grid>
            </Grid>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setComposerOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={dispatching}
            onClick={handleDispatchCampaign}
            startIcon={dispatching ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="solar:plain-bold" />}
            sx={{ fontWeight: 800, bgcolor: '#A855F7', '&:hover': { bgcolor: '#9333EA' } }}
          >
            {dispatching ? 'Enqueuing Campaign...' : 'Enqueue Mass Campaign'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
