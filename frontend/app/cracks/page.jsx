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
import ShieldCheckIcon from '@mui/icons-material/Security';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import LockIcon from '@mui/icons-material/Lock';
import SpeedIcon from '@mui/icons-material/Speed';
import Link from 'next/link';

export const metadata = {
  title: 'PC Game Crack Status & DRM Tracker - GamerBase',
  description: 'Authoritative PC Game Crack Status, DRM preservation database, and anti-tamper performance impact tracking (Denuvo, VMProtect, Steam DRM, DRM-Free).',
};

const CRACK_DATA = [
  {
    title: 'Cyberpunk 2077: Phantom Liberty',
    drm: 'DRM-Free / GOG',
    status: 'DRM-Free',
    sceneGroup: 'GOG',
    crackDate: '2023-09-26',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'Zero overhead (Clean native binaries)',
    statusColor: 'info',
  },
  {
    title: 'Elden Ring: Shadow of the Erdtree',
    drm: 'Steamworks + EAC',
    status: 'Cracked',
    sceneGroup: 'RUNE',
    crackDate: '2024-06-21',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'EAC offline bypass included',
    statusColor: 'success',
  },
  {
    title: 'Black Myth: Wukong',
    drm: 'Denuvo v18 + VMProtect',
    status: 'Uncracked',
    sceneGroup: 'None',
    crackDate: 'Pending',
    daysUntilCrack: 'Uncracked (Active)',
    performanceImpact: 'Heavy CPU virtualization instruction overhead',
    statusColor: 'error',
  },
  {
    title: 'Resident Evil 4 Remake',
    drm: 'Denuvo v17 (Removed)',
    status: 'Cracked',
    sceneGroup: 'EMPRESS',
    crackDate: '2023-05-14',
    daysUntilCrack: '51 Days',
    performanceImpact: 'Denuvo removed in patch 1.12 (+8% 1% low FPS)',
    statusColor: 'success',
  },
  {
    title: "Baldur's Gate 3",
    drm: 'DRM-Free / Steamworks',
    status: 'DRM-Free',
    sceneGroup: 'RUNE',
    crackDate: '2023-08-03',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'Zero overhead',
    statusColor: 'info',
  },
  {
    title: "Dragon's Dogma 2",
    drm: 'Denuvo v18 + VMProtect',
    status: 'Uncracked',
    sceneGroup: 'None',
    crackDate: 'Pending',
    daysUntilCrack: 'Uncracked (Active)',
    performanceImpact: 'Severe CPU stutters in NPC settlements',
    statusColor: 'error',
  },
  {
    title: "Ghost of Tsushima: Director's Cut",
    drm: 'PlayStation PC SDK',
    status: 'Cracked',
    sceneGroup: 'RUNE',
    crackDate: '2024-05-16',
    daysUntilCrack: 'Day 0',
    performanceImpact: 'PSN requirement bypassed for offline play',
    statusColor: 'success',
  },
  {
    title: 'Hogwarts Legacy',
    drm: 'Denuvo v17',
    status: 'Cracked',
    sceneGroup: 'EMPRESS',
    crackDate: '2023-02-23',
    daysUntilCrack: '13 Days',
    performanceImpact: 'CPU hook overhead removed in crack',
    statusColor: 'success',
  },
];

export default function CracksPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Stack spacing={2} sx={{ mb: 4 }}>
        <Chip
          label="DRM Preservation & Anti-Tamper Tracker"
          color="primary"
          variant="outlined"
          sx={{
            alignSelf: 'flex-start',
            fontWeight: 800,
            textTransform: 'uppercase',
            fontSize: 11,
            bgcolor: 'background.paper',
            borderColor: 'primary.main',
          }}
        />
        <Typography variant="h3" component="h1" sx={{ fontWeight: 900 }}>
          PC Game Crack Status & DRM Tracker
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 800 }}>
          Track anti-tamper systems (Denuvo, VMProtect, Steam DRM, GOG DRM-Free) across major PC gaming releases. Measure how anti-tamper verification hooks impact CPU cache hit rates, 1% low frame time stability, and game preservation.
        </Typography>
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
              {CRACK_DATA.map((row) => (
                <TableRow key={row.title} hover>
                  <TableCell sx={{ fontWeight: 700 }}>{row.title}</TableCell>
                  <TableCell>
                    <Chip
                      label={row.drm}
                      size="small"
                      variant="outlined"
                      sx={{ fontWeight: 700, fontSize: 11, borderColor: 'divider', bgcolor: 'background.neutral' }}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={row.status === 'Cracked' ? <LockOpenIcon /> : row.status === 'DRM-Free' ? <ShieldCheckIcon /> : <LockIcon />}
                      label={row.status}
                      color={row.statusColor}
                      size="small"
                      sx={{ fontWeight: 800, fontSize: 11, border: '1px solid rgba(255,255,255,0.3)' }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>{row.sceneGroup}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{row.daysUntilCrack}</TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>{row.performanceImpact}</TableCell>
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
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Container>
  );
}
