'use client';

import { useState, useEffect } from 'react';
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
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

export function AdminLogsView() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({ totalEvents: 0, infoCount: 0, warningCount: 0, errorCount: 0 });
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    async function fetchAuditLogs() {
      setLoading(true);
      try {
        const res = await api.get('/admin/audit-logs');
        if (active && res.data) {
          setLogs(Array.isArray(res.data.logs) ? res.data.logs : []);
          if (res.data.summary) {
            setSummary(res.data.summary);
          }
        }
      } catch (e) {
        console.error('Failed to load audit logs:', e);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchAuditLogs();
    return () => {
      active = false;
    };
  }, []);

  const filteredLogs = filterSeverity === 'all'
    ? logs
    : logs.filter((l) => l.severity === filterSeverity);

  const handleExportLogs = () => {
    const ndjson = logs.map((l) => JSON.stringify(l)).join('\n');
    const blob = new Blob([ndjson], { type: 'application/x-ndjson' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gamerbase_audit_logs_${Date.now()}.ndjson`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${logs.length} security audit log events in NDJSON format.`);
    setTimeout(() => setNotice(null), 3000);
  };

  return (
    <DashboardContent maxWidth="xl">
      {notice && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setNotice(null)}>
          {notice}
        </Alert>
      )}

      {/* HEADER */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #090D16 0%, #1F2937 50%, #374151 100%)',
          border: '1.5px solid rgba(156, 163, 175, 0.4)',
          boxShadow: '0 0 30px rgba(0, 0, 0, 0.3)',
          color: '#fff',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label="SECURITY & COMPLIANCE"
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: 10,
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                  color: '#F3F4F6',
                  border: '1px solid #9CA3AF',
                }}
              />
              <Typography variant="caption" sx={{ color: 'grey.400' }}>
                Immutable Audit Trail • IP Telemetry • Turnstile & Rate-Limit Tracking
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 900 }}>
              Security & Audit Event Logs
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.400', maxWidth: 700, mt: 0.5 }}>
              Monitor system access control events, administrative actions, benchmark verifications, and DRM moderation activity.
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="inherit"
            startIcon={<Iconify icon="solar:download-bold" />}
            onClick={handleExportLogs}
            sx={{ fontWeight: 800, bgcolor: '#fff', color: '#000', '&:hover': { bgcolor: '#E5E7EB' } }}
          >
            Export Audit Log
          </Button>
        </Stack>
      </Card>

      {/* KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              TOTAL AUDIT EVENTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              {summary.totalEvents.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Live database event stream
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              INFORMATIONAL EVENTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'info.main' }}>
              {summary.infoCount.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Certified runs & discussions
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              PENDING / WARNING EVENTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'warning.main' }}>
              {summary.warningCount.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Awaiting peer/admin review
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              REJECTED / CRITICAL EVENTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'error.main' }}>
              {summary.errorCount.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Flagged reports intercepted
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* FILTER TABS */}
      <Tabs
        value={filterSeverity}
        onChange={(e, val) => setFilterSeverity(val)}
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Tab label={`All Events (${logs.length})`} value="all" />
        <Tab label={`Informational (${logs.filter((l) => l.severity === 'info').length})`} value="info" />
        <Tab label={`Warnings (${logs.filter((l) => l.severity === 'warning').length})`} value="warning" />
        <Tab label={`Critical / Rejected (${logs.filter((l) => l.severity === 'error').length})`} value="error" />
      </Tabs>

      {/* LOGS TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Event</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Actor</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>IP / Source</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Details</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Severity</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Timestamp</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No audit log events matching the selected filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800 }}>{log.event}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{log.actor}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 13, color: 'text.secondary' }}>{log.ip}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>{log.details}</TableCell>
                    <TableCell>
                      <Chip
                        label={(log.severity || 'info').toUpperCase()}
                        color={log.severity === 'error' ? 'error' : log.severity === 'warning' ? 'warning' : 'default'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary', fontSize: 12 }}>
                      {fRelativeOrDate(log.timestamp)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </DashboardContent>
  );
}
