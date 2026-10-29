'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import ShieldCheckIcon from '@mui/icons-material/Security';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import SpeedIcon from '@mui/icons-material/Speed';
import AddIcon from '@mui/icons-material/Add';
import Link from 'next/link';

import { io } from 'socket.io-client';
import { api } from 'src/utils/api';
import { paths } from 'src/routes/paths';
import { playNotificationSound } from 'src/utils/notification-sound';

const FALLBACK_CRACKS = [
  {
    gameTitle: 'Cyberpunk 2077: Phantom Liberty',
    drmProtection: 'DRM-Free / GOG',
    status: 'drm_free',
    sceneGroup: 'GOG',
    crackDate: '2023-09-26',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'Zero overhead (Clean native binaries)',
  },
  {
    gameTitle: 'Elden Ring: Shadow of the Erdtree',
    drmProtection: 'Steamworks + EAC',
    status: 'cracked',
    sceneGroup: 'RUNE',
    crackDate: '2024-06-21',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'EAC offline bypass included',
  },
  {
    gameTitle: 'Black Myth: Wukong',
    drmProtection: 'Denuvo v18 + VMProtect',
    status: 'uncracked',
    sceneGroup: 'None',
    crackDate: null,
    daysUntilCrack: 'Uncracked (Active)',
    performanceImpact: 'Heavy CPU virtualization instruction overhead',
  },
  {
    gameTitle: 'Resident Evil 4 Remake',
    drmProtection: 'Denuvo v17 (Removed)',
    status: 'cracked',
    sceneGroup: 'EMPRESS',
    crackDate: '2023-05-14',
    daysUntilCrack: '51 Days',
    performanceImpact: 'Denuvo removed in patch 1.12 (+8% 1% low FPS)',
  },
  {
    gameTitle: "Baldur's Gate 3",
    drmProtection: 'DRM-Free / Steamworks',
    status: 'drm_free',
    sceneGroup: 'RUNE',
    crackDate: '2023-08-03',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'Zero overhead',
  },
  {
    gameTitle: "Dragon's Dogma 2",
    drmProtection: 'Denuvo v18 + VMProtect',
    status: 'uncracked',
    sceneGroup: 'None',
    crackDate: null,
    daysUntilCrack: 'Uncracked (Active)',
    performanceImpact: 'Severe CPU stutters in NPC settlements',
  },
  {
    gameTitle: "Ghost of Tsushima: Director's Cut",
    drmProtection: 'PlayStation PC SDK',
    status: 'cracked',
    sceneGroup: 'RUNE',
    crackDate: '2024-05-16',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'PSN requirement bypassed for offline play',
  },
  {
    gameTitle: 'Hogwarts Legacy',
    drmProtection: 'Denuvo v17',
    status: 'cracked',
    sceneGroup: 'EMPRESS',
    crackDate: '2023-02-23',
    daysUntilCrack: '13 Days',
    performanceImpact: 'CPU hook overhead removed in crack',
  },
];

export default function CracksPage() {
  const [cracks, setCracks] = useState(FALLBACK_CRACKS);
  const [loading, setLoading] = useState(false);
  const [liveNotice, setLiveNotice] = useState('');

  const fetchCracks = () => {
    setLoading(true);
    api
      .get('/cracks')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setCracks(res.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCracks();
  }, []);

  // WebSockets live updates
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333';
    const socket = io(socketUrl, { transports: ['websocket'] });

    socket.on('crack_status_updated', (updatedCrack) => {
      setCracks((prev) => {
        const index = prev.findIndex((c) => c.slug === updatedCrack.slug);
        if (index >= 0) {
          const next = [...prev];
          next[index] = { ...next[index], ...updatedCrack };
          return next;
        }
        return [updatedCrack, ...prev];
      });
      playNotificationSound('crack');
      setLiveNotice(`🔔 Live Crack Status Updated: ${updatedCrack.gameTitle} is now ${updatedCrack.status?.toUpperCase()}!`);
      setTimeout(() => setLiveNotice(''), 5000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {liveNotice && (
        <Alert severity="success" sx={{ mb: 3, fontWeight: 700 }}>
          {liveNotice}
        </Alert>
      )}

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ md: 'center' }}
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Chip
            label="DRM Preservation & Anti-Tamper Tracker • LIVE WEBSOCKETS"
            color="primary"
            variant="outlined"
            sx={{
              fontWeight: 800,
              textTransform: 'uppercase',
              fontSize: 11,
              bgcolor: 'background.paper',
              borderColor: 'primary.main',
              mb: 1.5,
            }}
          />
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900 }}>
            PC Game Crack Status & DRM Tracker
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 800, mt: 0.5 }}>
            Track anti-tamper systems (Denuvo, VMProtect, Steam DRM, GOG DRM-Free) across major PC gaming releases. Measure how anti-tamper verification hooks impact CPU cache hit rates, 1% low frame time stability, and game preservation.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          size="large"
          component={Link}
          href={paths.dashboard.root}
          startIcon={<AddIcon />}
          sx={{ fontWeight: 800, whiteSpace: 'nowrap', px: 3 }}
        >
          Update Crack Status
        </Button>
      </Stack>

      <Card variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden', bgcolor: 'background.paper', borderColor: 'divider' }}>
        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.paper' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Protection / DRM</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Crack Status</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Release Group</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Days To Crack</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Performance Impact</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Can I Run It?</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : (
                cracks.map((row) => {
                  const normalizedStatus = row.status?.toLowerCase() || 'uncracked';
                  const isCracked = normalizedStatus === 'cracked';
                  const isDrmFree = normalizedStatus === 'drm_free' || normalizedStatus === 'drm-free';
                  const statusLabel = isCracked ? 'Cracked' : isDrmFree ? 'DRM-Free' : 'Uncracked';
                  const statusColor = isCracked ? 'success' : isDrmFree ? 'info' : 'error';

                  return (
                    <TableRow key={row.gameTitle || row.title} hover>
                      <TableCell sx={{ fontWeight: 700 }}>{row.gameTitle || row.title}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.drmProtection || row.drm || 'Denuvo'}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 700, fontSize: 11, borderColor: 'divider', bgcolor: 'background.neutral' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={isCracked ? <LockOpenIcon /> : isDrmFree ? <ShieldCheckIcon /> : <LockIcon />}
                          label={statusLabel}
                          color={statusColor}
                          size="small"
                          sx={{ fontWeight: 800, fontSize: 11, border: '1px solid rgba(255,255,255,0.3)' }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>{row.sceneGroup || 'None'}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{row.daysUntilCrack || (row.crackDate ? 'Confirmed' : 'Uncracked (Active)')}</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>{row.performanceImpact || row.notes || 'Community verified'}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<SpeedIcon />}
                          component={Link}
                          href="/can-i-run-it"
                          sx={{ textTransform: 'none', fontWeight: 800, fontSize: 12, whiteSpace: 'nowrap' }}
                        >
                          Test Rig
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Container>
  );
}
