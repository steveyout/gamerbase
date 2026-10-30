'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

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
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { paths } from 'src/routes/paths';
import { api } from 'src/utils/api';

// ----------------------------------------------------------------------

export default function UserBenchmarksPage() {
  const [benchmarks, setBenchmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/user/benchmarks')
      .then((res) => {
        setBenchmarks(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        setBenchmarks([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardContent maxWidth="lg">
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            My Telemetry Benchmarks
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Real-world FPS telemetry submitted from your gaming rig. Certified runs award +25 Contributor Rep.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          component={Link}
          href={paths.benchmarks}
          startIcon={<Iconify icon="solar:add-circle-bold" />}
          sx={{ fontWeight: 800 }}
        >
          Submit Telemetry
        </Button>
      </Stack>

      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>GPU & CPU Config</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Resolution</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Average FPS</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>1% Low FPS</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>0.1% Low FPS</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : benchmarks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <Iconify icon="solar:chart-square-bold-duotone" sx={{ width: 48, height: 48, color: 'text.disabled', mb: 1.5 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      No benchmarks submitted yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                      Run your games and submit FPS logs to climb the Rig Rank ladder.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                benchmarks.map((row) => (
                  <TableRow key={row.id} hover>
                    <TableCell sx={{ fontWeight: 800 }}>{row.game?.title || 'Game Run'}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: 13 }}>
                      {row.gpu?.model || 'GPU'} • {row.cpu?.model || 'CPU'}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{row.resolution}</TableCell>
                    <TableCell sx={{ fontWeight: 900, color: 'success.main', fontSize: 16 }}>
                      {row.avgFps} FPS
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>{row.minFps1Percent} FPS</TableCell>
                    <TableCell sx={{ color: 'text.disabled' }}>{row.minFps01Percent || '-'} FPS</TableCell>
                    <TableCell>
                      <Chip
                        icon={<Iconify icon={row.isVerified ? 'solar:check-circle-bold' : 'solar:clock-circle-bold'} />}
                        label={row.isVerified ? 'VERIFIED (+25 Rep)' : 'PENDING AUDIT'}
                        color={row.isVerified ? 'success' : 'warning'}
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10 }}
                      />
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
