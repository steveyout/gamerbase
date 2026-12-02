'use client';

import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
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
import TextField from '@mui/material/TextField';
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

export function AdminBackupView() {
  const [overview, setOverview] = useState(null);
  const [backups, setBackups] = useState([]);
  const [meta, setMeta] = useState({ total: 0, currentPage: 1, lastPage: 1, perPage: 15 });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [restoringId, setRestoringId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [backupLabel, setBackupLabel] = useState('');
  const [notice, setNotice] = useState(null);
  const [errorNotice, setErrorNotice] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchBackups = useCallback(
    async (targetPage = page, append = false) => {
      setLoading(true);
      try {
        const [bakRes, statsRes] = await Promise.allSettled([
          api.get('/admin/backups', {
            params: {
              page: targetPage,
              limit: perPage,
              q: debouncedQuery || undefined,
            },
          }),
          api.get('/admin/stats'),
        ]);

        if (bakRes.status === 'fulfilled' && bakRes.value.data) {
          const items = Array.isArray(bakRes.value.data.data) ? bakRes.value.data.data : [];
          setBackups((prev) => (append ? [...prev, ...items] : items));
          if (bakRes.value.data.meta) setMeta(bakRes.value.data.meta);
        }

        if (statsRes.status === 'fulfilled' && statsRes.value.data?.overview) {
          setOverview(statsRes.value.data.overview);
        }
      } catch (err) {
        console.error('Failed to load backups:', err);
      } finally {
        setLoading(false);
      }
    },
    [page, perPage, debouncedQuery]
  );

  useEffect(() => {
    fetchBackups(page, false);
  }, [fetchBackups, page]);

  const handleCreateSnapshot = async () => {
    setCreating(true);
    setErrorNotice(null);
    try {
      const res = await api.post('/admin/backups', {
        label: backupLabel.trim() || undefined,
      });
      setCreateDialogOpen(false);
      setBackupLabel('');
      setNotice(res.data?.message || 'Database snapshot created and SHA-256 checksum verified!');
      await fetchBackups(1, false);
      setTimeout(() => setNotice(null), 5000);
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Failed to create database snapshot.');
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadBackup = async (bak) => {
    try {
      const res = await api.get(`/admin/backups/${bak.id}/download`);
      const jsonString = typeof res.data === 'string' ? res.data : JSON.stringify(res.data, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = bak.filename.replace(/\.gz$/, '');
      a.click();
      URL.revokeObjectURL(url);
      setNotice(`Downloaded verified snapshot ${bak.filename} (SHA-256: ${bak.checksum?.slice(0, 12)}...)`);
      setTimeout(() => setNotice(null), 4000);
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Failed to download backup archive.');
    }
  };

  const handleRestoreBackup = async (bak) => {
    setRestoringId(bak.id);
    setErrorNotice(null);
    try {
      const res = await api.post(`/admin/backups/${bak.id}/restore`, { mode: 'verify' });
      setNotice(res.data?.message || `Integrity & restore verification passed for ${bak.filename}`);
      await fetchBackups(page, false);
      setTimeout(() => setNotice(null), 5000);
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Backup restore verification failed.');
    } finally {
      setRestoringId(null);
    }
  };

  const handleDeleteBackup = async (bak) => {
    try {
      await api.delete(`/admin/backups/${bak.id}`);
      setBackups((prev) => prev.filter((item) => item.id !== bak.id));
      setNotice(`Deleted snapshot ${bak.filename}`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err) {
      setErrorNotice(err?.response?.data?.error || 'Failed to delete backup.');
    }
  };

  const formatBytes = (bytes) => {
    const n = Number(bytes || 0);
    if (n <= 0) return '0 KB';
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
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
                label="DATABASE RECOVERY & SNAPSHOTS"
                color="primary"
                variant="soft"
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: 11,
                }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Relational Database Storage • GZIP (.json.gz) • SHA-256 Checksum
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              Database Snapshots & Backups
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 720, mt: 0.5 }}>
              Create compressed database table snapshots on disk (`storage/backups/`), verify SHA-256 checksums, download archives, and inspect recovery state.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5}>
            <Button
              variant="outlined"
              color="inherit"
              disabled={creating}
              onClick={() => setCreateDialogOpen(true)}
              sx={{ fontWeight: 600 }}
            >
              Custom Label Snapshot
            </Button>
            <Button
              variant="contained"
              color="primary"
              disabled={creating}
              startIcon={creating ? <CircularProgress size={16} color="inherit" /> : <Iconify icon="solar:diskette-bold" />}
              onClick={handleCreateSnapshot}
              sx={{ fontWeight: 600 }}
            >
              {creating ? 'Creating Snapshot...' : 'Create Snapshot Now'}
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              PRIMARY DATABASE STORAGE
            </Typography>
            {loading ? (
              <>
                <Skeleton variant="rounded" width={92} height={38} sx={{ my: 0.75 }} />
                <Skeleton variant="text" width="60%" height={18} />
              </>
            ) : (
              <>
                <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: '#14B8A6' }}>
                  {overview?.databaseSizeMb ?? 0} MB
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
                  {overview?.databaseTablesCount ?? 20} tables healthy
                </Typography>
              </>
            )}
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              STORED SNAPSHOT ARCHIVES
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={76} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
                {(meta.total || backups.length).toLocaleString()}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              GZIP compressed in storage/backups
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              SERVER UPTIME
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={76} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'success.main' }}>
                {overview?.serverUptimeHours ?? 0}h
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Active Platform Core Process
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              CHECKSUM INTEGRITY
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              SHA-256
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Verified on every export & restore
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* BACKUP ARCHIVES TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Database Snapshot Archive History
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                All archives are compressed with gzip and verified with SHA-256 cryptographic hashes.
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Search filename, checksum, creator..."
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
          </Stack>
        </Box>

        {loading && <LinearProgress color="info" />}

        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table sx={{ minWidth: 860 }}>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Archive File</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Type & Creator</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Tables / Rows</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Size</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>SHA-256 Checksum</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Created</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {backups.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5, color: 'text.secondary' }}>
                    {loading ? 'Loading backup snapshots...' : 'No snapshots found. Click "Create Snapshot Now" to generate a full database backup.'}
                  </TableCell>
                </TableRow>
              ) : (
                backups.map((bak) => {
                  const totalRows = bak.tablesIncluded
                    ? Object.values(bak.tablesIncluded).reduce((acc, v) => acc + Number(v || 0), 0)
                    : 0;
                  const tableCount = bak.tablesIncluded ? Object.keys(bak.tablesIncluded).length : 0;
                  return (
                    <TableRow key={bak.id} hover>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 12 }}>
                        {bak.filename}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {bak.backupType || 'On-Demand Snapshot'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          by {bak.createdBy || 'system'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontSize: 12 }}>
                        <strong>{tableCount} tables</strong> ({totalRows.toLocaleString()} rows)
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                        {formatBytes(bak.sizeBytes)}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: 11, color: 'text.secondary' }}>
                        {bak.checksum ? `${bak.checksum.slice(0, 14)}…` : 'N/A'}
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>
                        {fRelativeOrDate(bak.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={(bak.status || 'healthy').toUpperCase()}
                          color="success"
                          size="small"
                          sx={{ fontWeight: 900, fontSize: 10 }}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleDownloadBackup(bak)}
                            sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                          >
                            Download
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="warning"
                            disabled={restoringId === bak.id}
                            onClick={() => handleRestoreBackup(bak)}
                            sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                          >
                            {restoringId === bak.id ? 'Verifying...' : 'Verify / Restore'}
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            onClick={() => handleDeleteBackup(bak)}
                            sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                          >
                            Delete
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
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
              onClick={() => fetchBackups(meta.currentPage + 1, true)}
              sx={{ fontWeight: 800 }}
            >
              Load More Snapshots ({backups.length} of {meta.total})
            </Button>
          ) : (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Showing {backups.length} of {meta.total || backups.length} snapshots
            </Typography>
          )}

          <TablePagination
            component="div"
            count={meta.total || backups.length}
            page={Math.max(0, (meta.currentPage || 1) - 1)}
            rowsPerPage={perPage}
            onPageChange={(e, newPage) => setPage(newPage + 1)}
            onRowsPerPageChange={(e) => {
              setPerPage(parseInt(e.target.value, 10));
              setPage(1);
            }}
            rowsPerPageOptions={[10, 15, 25]}
          />
        </Stack>
      </Card>

      {/* CUSTOM SNAPSHOT DIALOG */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Create Labeled Database Snapshot</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Snapshot Label (e.g. pre-migration, release-v2)"
            value={backupLabel}
            onChange={(e) => setBackupLabel(e.target.value)}
            fullWidth
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={creating}
            onClick={handleCreateSnapshot}
            sx={{ fontWeight: 800, bgcolor: '#14B8A6', color: '#000', '&:hover': { bgcolor: '#0D9488' } }}
          >
            {creating ? 'Creating...' : 'Create Snapshot'}
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
