'use client';

import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TablePagination from '@mui/material/TablePagination';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'auth', label: 'Authentication' },
  { value: 'users', label: 'Users & ACL' },
  { value: 'security', label: 'Security & Bans' },
  { value: 'games', label: 'Games & IGDB' },
  { value: 'cracks', label: 'DRM & Cracks' },
  { value: 'benchmarks', label: 'Benchmarks' },
  { value: 'community', label: 'Community & Posts' },
  { value: 'communications', label: 'Mass Communications' },
  { value: 'backups', label: 'Database Backups' },
  { value: 'dropdowns', label: 'System Dropdowns' },
  { value: 'system', label: 'System & SEO' },
];

export function AdminLogsView() {
  const [logs, setLogs] = useState([]);
  const [meta, setMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 30 });
  const [summary, setSummary] = useState({ totalEvents: 0, infoCount: 0, warningCount: 0, errorCount: 0 });
  const [loading, setLoading] = useState(true);

  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(30);

  // Manual Audit Event Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newLog, setNewLog] = useState({
    event: 'MANUAL_SECURITY_AUDIT',
    category: 'security',
    severity: 'info',
    details: '',
  });

  const [notice, setNotice] = useState(null);
  const [errorNotice, setErrorNotice] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchAuditLogs = useCallback(
    async (targetPage = page, append = false) => {
      setLoading(true);
      try {
        const res = await api.get('/admin/audit-logs', {
          params: {
            page: targetPage,
            limit: perPage,
            q: debouncedQuery || undefined,
            severity: filterSeverity !== 'all' ? filterSeverity : undefined,
            category: filterCategory !== 'all' ? filterCategory : undefined,
          },
        });
        if (res.data) {
          const items = Array.isArray(res.data.logs)
            ? res.data.logs
            : Array.isArray(res.data.data)
              ? res.data.data
              : [];
          setLogs((prev) => (append ? [...prev, ...items] : items));
          if (res.data.meta) setMeta(res.data.meta);
          if (res.data.summary) setSummary(res.data.summary);
        }
      } catch (e) {
        console.error('Failed to load audit logs:', e);
      } finally {
        setLoading(false);
      }
    },
    [page, perPage, debouncedQuery, filterSeverity, filterCategory]
  );

  useEffect(() => {
    fetchAuditLogs(page, false);
  }, [fetchAuditLogs, page]);

  const handleExportLogs = async () => {
    try {
      const res = await api.get('/admin/audit-logs/export');
      const ndjson = typeof res.data === 'string' ? res.data : logs.map((l) => JSON.stringify(l)).join('\n');
      const blob = new Blob([ndjson], { type: 'application/x-ndjson' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gamerbase_event_logs_${Date.now()}.ndjson`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice('Exported persistent security & event logs in NDJSON format.');
      setTimeout(() => setNotice(null), 4000);
    } catch {
      const ndjson = logs.map((l) => JSON.stringify(l)).join('\n');
      const blob = new Blob([ndjson], { type: 'application/x-ndjson' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gamerbase_event_logs_${Date.now()}.ndjson`;
      a.click();
      URL.revokeObjectURL(url);
      setNotice(`Exported ${logs.length} security audit log events in NDJSON format.`);
      setTimeout(() => setNotice(null), 4000);
    }
  };

  const handleCreateLog = async () => {
    if (!newLog.event.trim() || !newLog.details.trim()) {
      setErrorNotice('Event code and details are required.');
      return;
    }
    try {
      await api.post('/admin/audit-logs', newLog);
      setCreateOpen(false);
      setNewLog({ event: 'MANUAL_SECURITY_AUDIT', category: 'security', severity: 'info', details: '' });
      setNotice('Recorded manual event log in event_logs table.');
      await fetchAuditLogs(1, false);
      setTimeout(() => setNotice(null), 4000);
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Failed to record manual event log.');
    }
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
                label="AUDIT LOGS"
                color="primary"
                variant="soft"
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: 11,
                }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Audit Trail • IP Logs • Auth, Moderation, Queue, Backup &amp; CRUD Events
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              Security &amp; System Event Logs
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 720, mt: 0.5 }}>
              Authentication events, user bans, CRUD updates, email jobs, and database backups recorded in `event_logs`.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Iconify icon="solar:add-circle-bold" />}
              onClick={() => setCreateOpen(true)}
              sx={{ fontWeight: 600 }}
            >
              Log Event
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<Iconify icon="solar:download-bold" />}
              onClick={handleExportLogs}
              sx={{ fontWeight: 600 }}
            >
              Export NDJSON
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              TOTAL RECORDED EVENTS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={82} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
                {(summary.totalEvents || meta.total || 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Live event_logs stream
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              INFORMATIONAL EVENTS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={82} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'info.main' }}>
                {(summary.infoCount || 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Auth, CRUD, queue & backup events
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              WARNING / MODERATION EVENTS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={82} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'warning.main' }}>
                {(summary.warningCount || 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Deletions, bans & flags
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              CRITICAL / BLOCKED EVENTS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={82} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'error.main' }}>
                {(summary.errorCount || 0).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Banned login attempts & errors
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* FILTER BAR & TABS */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ px: 2.5, pt: 2 }}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
            <Tabs
              value={filterSeverity}
              onChange={(e, val) => {
                setFilterSeverity(val);
                setPage(1);
              }}
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab label={`All Events (${summary.totalEvents || meta.total})`} value="all" />
              <Tab label={`Informational (${summary.infoCount || 0})`} value="info" />
              <Tab label={`Warnings (${summary.warningCount || 0})`} value="warning" />
              <Tab label={`Critical / Errors (${summary.errorCount || 0})`} value="error" />
            </Tabs>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pb: { xs: 2, md: 0 } }}>
              <TextField
                size="small"
                placeholder="Search event, actor, IP, details..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Iconify icon="solar:magnifer-bold" width={18} sx={{ color: 'text.disabled' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 250 }}
              />

              <TextField
                select
                size="small"
                label="Category"
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setPage(1);
                }}
                sx={{ minWidth: 180 }}
              >
                {CATEGORIES.map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Stack>
        </Box>

        {loading && <LinearProgress />}

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Event</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Actor</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>IP / Source</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Details</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Severity</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Timestamp</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    {loading ? 'Loading audit event stream...' : 'No audit log events matching the selected filter.'}
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 12 }}>
                      {log.event}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={(log.category || 'system').toUpperCase()}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 800, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 13 }}>{log.actor}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, color: 'text.secondary' }}>
                      {log.ip}
                    </TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{log.details}</TableCell>
                    <TableCell>
                      <Chip
                        label={(log.severity || 'info').toUpperCase()}
                        color={
                          log.severity === 'error' || log.severity === 'critical'
                            ? 'error'
                            : log.severity === 'warning'
                              ? 'warning'
                              : 'info'
                        }
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary', fontSize: 12 }}>
                      {fRelativeOrDate(log.timestamp || log.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" sx={{ px: 2, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          {meta.currentPage < meta.lastPage ? (
            <Button
              size="small"
              variant="outlined"
              disabled={loading}
              onClick={() => fetchAuditLogs(meta.currentPage + 1, true)}
              startIcon={loading ? <CircularProgress size={14} /> : <Iconify icon="solar:double-alt-arrow-down-bold" />}
              sx={{ fontWeight: 800 }}
            >
              Load More Events ({logs.length} of {meta.total})
            </Button>
          ) : (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Showing {logs.length} of {meta.total || logs.length} events
            </Typography>
          )}

          <TablePagination
            component="div"
            count={meta.total || logs.length}
            page={Math.max(0, (meta.currentPage || 1) - 1)}
            rowsPerPage={perPage}
            onPageChange={(e, newPage) => setPage(newPage + 1)}
            onRowsPerPageChange={(e) => {
              setPerPage(parseInt(e.target.value, 10));
              setPage(1);
            }}
            rowsPerPageOptions={[15, 30, 50, 100]}
          />
        </Stack>
      </Card>

      {/* RECORD MANUAL AUDIT EVENT DIALOG */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Record Manual Security / System Event</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Event Identifier"
              value={newLog.event}
              onChange={(e) => setNewLog((p) => ({ ...p, event: e.target.value.toUpperCase() }))}
              fullWidth
            />
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="Category"
                value={newLog.category}
                onChange={(e) => setNewLog((p) => ({ ...p, category: e.target.value }))}
                fullWidth
              >
                {CATEGORIES.filter((c) => c.value !== 'all').map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Severity"
                value={newLog.severity}
                onChange={(e) => setNewLog((p) => ({ ...p, severity: e.target.value }))}
                fullWidth
              >
                <MenuItem value="info">INFO</MenuItem>
                <MenuItem value="warning">WARNING</MenuItem>
                <MenuItem value="error">ERROR</MenuItem>
                <MenuItem value="critical">CRITICAL</MenuItem>
              </TextField>
            </Stack>
            <TextField
              label="Audit Event Details"
              value={newLog.details}
              onChange={(e) => setNewLog((p) => ({ ...p, details: e.target.value }))}
              fullWidth
              multiline
              rows={3}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateLog} sx={{ fontWeight: 800 }}>
            Save Event Log
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
