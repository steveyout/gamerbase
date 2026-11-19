'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';
import Alert from '@mui/material/Alert';

import BoltIcon from '@mui/icons-material/Bolt';
import MemoryIcon from '@mui/icons-material/Memory';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import SecurityIcon from '@mui/icons-material/Security';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AspectRatioIcon from '@mui/icons-material/AspectRatio';
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull';
import SpeedIcon from '@mui/icons-material/Speed';

interface Props {
  intel?: any;
  gameTitle: string;
}

export function GameIntelHub({ intel, gameTitle }: Props) {
  const [activeTab, setActiveTab] = useState(0);

  if (
    !intel ||
    intel.isPc === false ||
    (!intel.shaderRadar && !intel.vramIndex && !intel.handheldIndex && !intel.antiCheat && !intel.pcFeatures)
  ) {
    return null;
  }

  const { shaderRadar, vramIndex, handheldIndex, antiCheat, pcFeatures } = intel;

  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        mb: 4,
      }}
    >
      {/* Header Banner */}
      <Box
        sx={{
          p: 3,
          bgcolor: 'background.neutral',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Chip
                label="PC PORT REPORT"
                color="primary"
                size="small"
                sx={{ fontWeight: 600, fontSize: 11, letterSpacing: 0.4 }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Verified PC Technical Notes
              </Typography>
            </Stack>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {gameTitle} PC Performance &amp; Compatibility
            </Typography>
          </Box>

          {shaderRadar?.score != null && (
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ textAlign: 'right' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontWeight: 800 }}>
                  Stability Score
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 900, color: shaderRadar.score >= 85 ? 'success.main' : 'warning.main' }}>
                  {shaderRadar.score} / 100
                </Typography>
              </Box>
            </Stack>
          )}
        </Stack>

        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mt: 2,
            minHeight: 44,
            '& .MuiTab-root': {
              fontWeight: 800,
              fontSize: 13,
              textTransform: 'none',
              minHeight: 44,
              py: 1,
            },
          }}
        >
          <Tab icon={<BoltIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Shader Stutter" />
          <Tab icon={<MemoryIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="VRAM Usage" />
          <Tab icon={<SportsEsportsIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Handheld PC" />
          <Tab icon={<SecurityIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Anti-Cheat & Proton" />
          <Tab icon={<AspectRatioIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="PC Features" />
        </Tabs>
      </Box>

      {/* Tab 0: Shader Stutter Radar */}
      {activeTab === 0 && shaderRadar && (
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
                Pipeline Shader Compilation & Traversal Stability
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.7 }}>
                {shaderRadar.details}
              </Typography>

              <Alert
                severity="info"
                icon={<SpeedIcon />}
                sx={{
                  bgcolor: 'background.neutral',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', color: 'primary.main', mb: 0.5 }}>
                  RECOMMENDED ENGINE OPTIMIZATION:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {shaderRadar.fixAdvice}
                </Typography>
              </Alert>
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                  Engine Technology
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main', mb: 2 }}>
                  {shaderRadar.engine}
                </Typography>

                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                  Compilation Strategy
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                  <CheckCircleIcon sx={{ color: 'success.main', fontSize: 18 }} />
                  <Typography variant="body2" sx={{ fontWeight: 800 }}>
                    {shaderRadar.status}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Tab 1: VRAM & 8GB Safety */}
      {activeTab === 1 && vramIndex && (
        <Box sx={{ p: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 0.5 }}>
            Real-World VRAM Memory Footprint & 8GB Safety Evaluation
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            Tested at ultra settings with full texture streaming pools.
          </Typography>

          <Grid container spacing={3}>
            {/* 1080p */}
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>1080p Ultra</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main' }}>
                    {(vramIndex.vram1080pMb / 1024).toFixed(1)} GB VRAM
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (vramIndex.vram1080pMb / 8192) * 100)}
                  color={vramIndex.vram1080pMb > 8000 ? 'error' : 'success'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
                  {vramIndex.vram1080pMb <= 8000 ? 'Fits comfortably in 8GB VRAM' : 'May exceed 8GB VRAM'}
                </Typography>
              </Paper>
            </Grid>

            {/* 1440p */}
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>1440p Ultra</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main' }}>
                    {(vramIndex.vram1440pMb / 1024).toFixed(1)} GB VRAM
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (vramIndex.vram1440pMb / 12288) * 100)}
                  color={vramIndex.vram1440pMb > 8192 ? 'warning' : 'success'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
                  {vramIndex.vram1440pMb > 8192 ? '12GB+ VRAM recommended' : 'Fits in 8GB VRAM'}
                </Typography>
              </Paper>
            </Grid>

            {/* 4K */}
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>4K Extreme</Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main' }}>
                    {(vramIndex.vram4kMb / 1024).toFixed(1)} GB VRAM
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, (vramIndex.vram4kMb / 16384) * 100)}
                  color={vramIndex.vram4kMb > 12000 ? 'error' : 'warning'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
                  16GB VRAM required for native buffers
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, p: 2, borderRadius: 2, bgcolor: 'background.neutral', border: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <MemoryIcon color="primary" />
              <Typography variant="body2" sx={{ fontWeight: 800 }}>
                PCIe Bandwidth & Bus Lane Verdict: {vramIndex.pcieImpact}
              </Typography>
            </Stack>
          </Box>
        </Box>
      )}

      {/* Tab 2: Handheld PC (Steam Deck / ROG Ally / Legion Go) */}
      {activeTab === 2 && handheldIndex && (
        <Box sx={{ p: 3 }}>
          <Grid container spacing={2.5}>
            {/* Steam Deck */}
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral', height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>Steam Deck</Typography>
                  <Chip
                    label={handheldIndex.steamDeckStatus}
                    color={handheldIndex.steamDeckStatus === 'Verified' ? 'success' : 'warning'}
                    size="small"
                    sx={{ fontWeight: 900 }}
                  />
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}>
                  {handheldIndex.deckPreset}
                </Typography>
                <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Power Draw</Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>{handheldIndex.deckTdpWatts}W TDP</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Battery Runtime</Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <BatteryChargingFullIcon sx={{ fontSize: 16, color: 'success.main' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>{handheldIndex.deckBatteryHours} Hours</Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Paper>
            </Grid>

            {/* ROG Ally */}
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral', height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>ASUS ROG Ally</Typography>
                  <Chip label="Z1 Extreme" color="primary" size="small" sx={{ fontWeight: 900 }} />
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 800, color: 'secondary.main', mb: 1 }}>
                  {handheldIndex.rogAllyPreset}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 2 }}>
                  Supports AFMF (AMD Fluid Motion Frames) &amp; VRR smooth frame pacing at 900p/1080p.
                </Typography>
              </Paper>
            </Grid>

            {/* Lenovo Legion Go */}
            <Grid item xs={12} md={4}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral', height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>Lenovo Legion Go</Typography>
                  <Chip label="8.8&quot; QHD+ / 800p Int" color="info" size="small" sx={{ fontWeight: 900 }} />
                </Stack>
                <Typography variant="body2" sx={{ fontWeight: 800, color: 'info.main', mb: 1 }}>
                  {handheldIndex.legionGoPreset || handheldIndex.rogAllyPreset}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 2 }}>
                  {handheldIndex.handheldNotes || '800p Integer Scaling gives crisp sharpness across the 1600p panel.'}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Tab 3: Anti-Cheat & Linux Proton */}
      {activeTab === 3 && antiCheat && (
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                  Anti-Tamper &amp; Security Engine
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
                  {antiCheat.type}
                </Typography>
                <Chip
                  label={antiCheat.ringLevel}
                  color={antiCheat.ringLevel.includes('Ring 0') ? 'error' : 'success'}
                  size="small"
                  sx={{ fontWeight: 800 }}
                />
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800, textTransform: 'uppercase' }}>
                    SteamOS / Linux Proton Verdict
                  </Typography>
                  {antiCheat.linuxVerdict && (
                    <Chip
                      label={antiCheat.linuxVerdict}
                      size="small"
                      color={
                        antiCheat.linuxVerdict === 'Blocked by Kernel Anti-Cheat'
                          ? 'error'
                          : antiCheat.linuxVerdict === 'SteamOS Supported'
                            ? 'success'
                            : 'info'
                      }
                      sx={{ fontWeight: 800 }}
                    />
                  )}
                </Stack>
                <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
                  {antiCheat.linuxProtonStatus}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Evaluated with Proton Experimental and Proton-GE custom runners.
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Tab 4: PC Features */}
      {activeTab === 4 && pcFeatures && (
        <Box sx={{ p: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>Ultrawide Support</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'primary.main', mt: 0.5 }}>
                  {pcFeatures.ultrawide}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>FOV Slider</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, mt: 0.5 }}>
                  {pcFeatures.fovSlider ? 'Available in Menu' : 'Fixed (Mod Required)'}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>Frame Generation</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'secondary.main', mt: 0.5 }}>
                  {pcFeatures.frameGen}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>Ray Tracing Tech</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, mt: 0.5 }}>
                  {pcFeatures.rayTracing}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} sm={6} md={4}>
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.neutral' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>HDR Support</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'success.main', mt: 0.5 }}>
                  {pcFeatures.hdrSupport ? 'Native 10-bit HDR10' : 'SDR Only'}
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      )}
    </Paper>
  );
}
