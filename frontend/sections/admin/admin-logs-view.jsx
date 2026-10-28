'use client';

import { useState } from 'react';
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

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const INITIAL_LOGS = [
  { id: 'log_1092', event: 'ADMIN_SIGN_IN', actor: 'admin@gamerbase.gg', ip: '127.0.0.1', severity: 'info', details: 'Successful authenticated login via OAT Token', time: '2 mins ago' },
  { id: 'log_1091', event: 'BENCHMARK_CERTIFIED', actor: 'Nexus Chief Architect', ip: '192.168.1.104', severity: 'info', details: 'Certified Cyberpunk 2077 RTX 4090 benchmark (+25 rep)', time: '14 mins ago' },
  { id: 'log_1090', event: 'ROLE_MODIFIED', actor: 'admin@gamerbase.gg', ip: '127.0.0.1', severity: 'warning', details: 'Promoted user mod@gamerbase.gg to Moderator (Bouncer ACL)', time: '1 hour ago' },
  { id: 'log_1089', event: 'RATE_LIMIT_TRIGGERED', actor: 'Anonymous (Probe)', ip: '45.132.18.22', severity: 'error', details: 'Blocked excessive POST /api/v1/community/vote requests', time: '3 hours ago' },
  { id: 'log_1088', event: 'IGDB_SYNC_EXECUTED', actor: 'System Scheduler', ip: 'internal', severity: 'info', details: 'Sync completed for 24 popular titles; 18 covers updated', time: '5 hours ago' },
  { id: 'log_1087', event: 'DENUVO_STATUS_UPDATE', actor: 'Apex Moderator', ip: '192.168.1.112', severity: 'info', details: 'Updated Resident Evil 4 Remake to status: CRACKED (Patch 1.12)', time: '8 hours ago' },
];

export function AdminLogsView() {
  const [logs] = useState(INITIAL_LOGS);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [notice, setNotice] = useState(null);

  const filteredLogs = filterSeverity === 'all'
    ? logs
    : logs.filter((l) => l.severity === filterSeverity);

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
              Monitor system access control violations, administrative overrides, IGDB synchronization hooks, and moderation actions.
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="inherit"
            startIcon={<Iconify icon="solar:download-bold" />}
            onClick={() => {
              setNotice('Exporting security audit logs in NDJSON format...');
              setTimeout(() => setNotice(null), 3000);
            }}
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
              EVENTS RECORDED TODAY
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              1,842
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              All nodes transmitting
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              RATE-LIMIT INTERCEPTIONS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'warning.main' }}>
              18
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              DDoS throttling working
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              ACL ROLE MODIFICATIONS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'info.main' }}>
              3
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Authorized by Super Admin
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              FAILED AUTH ATTEMPTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'error.main' }}>
              0
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Zero brute-force breaches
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
        <Tab label="All Events (6)" value="all" />
        <Tab label="Informational (4)" value="info" />
        <Tab label="Security Warnings (1)" value="warning" />
        <Tab label="Critical Interceptions (1)" value="error" />
      </Tabs>

      {/* LOGS TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Event</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Actor</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>IP Address</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Details</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Severity</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Timestamp</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id} hover>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800 }}>{log.event}</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{log.actor}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: 13, color: 'text.secondary' }}>{log.ip}</TableCell>
                  <TableCell sx={{ fontSize: 13 }}>{log.details}</TableCell>
                  <TableCell>
                    <Chip
                      label={log.severity.toUpperCase()}
                      color={log.severity === 'error' ? 'error' : log.severity === 'warning' ? 'warning' : 'default'}
                      size="small"
                      sx={{ fontWeight: 900, fontSize: 10 }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary', fontSize: 12 }}>
                    {log.time}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </DashboardContent>
  );
}
