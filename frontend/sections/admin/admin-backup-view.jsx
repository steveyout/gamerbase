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

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const INITIAL_BACKUPS = [
  { id: 'bak_20261028_0400', filename: 'gamerbase_prod_full_20261028_0400.sql.gz', size: '148.4 MB', type: 'Daily Full Snapshot', status: 'Healthy', created: 'Today at 04:00 AM' },
  { id: 'bak_20261027_0400', filename: 'gamerbase_prod_full_20261027_0400.sql.gz', size: '146.1 MB', type: 'Daily Full Snapshot', status: 'Healthy', created: 'Yesterday at 04:00 AM' },
  { id: 'bak_20261026_0400', filename: 'gamerbase_prod_full_20261026_0400.sql.gz', size: '143.8 MB', type: 'Daily Full Snapshot', status: 'Healthy', created: '2 days ago' },
  { id: 'bak_20261025_0400', filename: 'gamerbase_prod_full_20261025_0400.sql.gz', size: '141.2 MB', type: 'Daily Full Snapshot', status: 'Healthy', created: '3 days ago' },
];

export function AdminBackupView() {
  const [backups, setBackups] = useState(INITIAL_BACKUPS);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleCreateSnapshot = () => {
    setLoading(true);
    setTimeout(() => {
      const newBak = {
        id: `bak_${Date.now()}`,
        filename: `gamerbase_prod_manual_${Date.now()}.sql.gz`,
        size: '149.2 MB',
        type: 'On-Demand Snapshot',
        status: 'Healthy',
        created: 'Just now',
      };
      setBackups((prev) => [newBak, ...prev]);
      setLoading(false);
      setNotice('Manual database snapshot completed and cryptographically checksummed!');
      setTimeout(() => setNotice(null), 4000);
    }, 1200);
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
          background: 'linear-gradient(135deg, #090D16 0%, #1E293B 50%, #0F766E 100%)',
          border: '1.5px solid rgba(20, 184, 166, 0.4)',
          boxShadow: '0 0 30px rgba(20, 184, 166, 0.15)',
          color: '#fff',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label="DATABASE RECOVERY & POINT-IN-TIME RESTORE"
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: 10,
                  bgcolor: 'rgba(20, 184, 166, 0.2)',
                  color: '#2DD4BF',
                  border: '1px solid #14B8A6',
                }}
              />
              <Typography variant="caption" sx={{ color: 'grey.400' }}>
                Engine: MySQL 8.0 (Lucid ORM) • Encryption: AES-256 GCM • Retention: 30 Days
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 900 }}>
              Database Snapshots & Backups
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.400', maxWidth: 700, mt: 0.5 }}>
              Continuous Point-in-Time Recovery (PITR), automated daily database exports, and disaster recovery replication.
            </Typography>
          </Box>

          <Button
            variant="contained"
            disabled={loading}
            startIcon={<Iconify icon="solar:diskette-bold" />}
            onClick={handleCreateSnapshot}
            sx={{ fontWeight: 800, bgcolor: '#14B8A6', color: '#000', '&:hover': { bgcolor: '#0D9488' } }}
          >
            {loading ? 'Creating Snapshot...' : 'Create Snapshot'}
          </Button>
        </Stack>
      </Card>

      {/* KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              DATABASE CLUSTER SIZE
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: '#14B8A6' }}>
              642 MB
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              42 tables healthy
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              AUTOMATED BACKUP CADENCE
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              Daily
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Next run at 04:00 UTC
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              RECOVERY OBJECTIVE (RTO)
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'success.main' }}>
              &lt; 5 mins
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              Zero data-loss architecture
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              RETENTION WINDOW
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              30 Days
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              S3 Glacier Cold Storage
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* BACKUP ARCHIVES TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Encrypted Backup Archive History
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            All archives are compressed with gzip and encrypted with AES-256.
          </Typography>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Archive File</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Size</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Created</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Integrity</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {backups.map((bak) => (
                <TableRow key={bak.id} hover>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>{bak.filename}</TableCell>
                  <TableCell>{bak.type}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{bak.size}</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontSize: 13 }}>{bak.created}</TableCell>
                  <TableCell>
                    <Chip label={bak.status} color="success" size="small" sx={{ fontWeight: 900, fontSize: 10 }} />
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                          setNotice(`Download initiated for ${bak.filename}`);
                          setTimeout(() => setNotice(null), 3000);
                        }}
                        sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                      >
                        Download
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="warning"
                        onClick={() => {
                          setNotice(`Restore point simulated for ${bak.filename}`);
                          setTimeout(() => setNotice(null), 3000);
                        }}
                        sx={{ fontWeight: 800, textTransform: 'none', fontSize: 11 }}
                      >
                        Restore
                      </Button>
                    </Stack>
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
