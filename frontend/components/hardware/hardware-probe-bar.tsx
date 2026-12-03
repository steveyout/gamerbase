'use client'

import { useState } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import MemoryIcon from '@mui/icons-material/Memory'
import DeveloperBoardIcon from '@mui/icons-material/DeveloperBoard'
import StorageIcon from '@mui/icons-material/Storage'
import SettingsIcon from '@mui/icons-material/Settings'
import RefreshIcon from '@mui/icons-material/Refresh'
import SpeedIcon from '@mui/icons-material/Speed'
import BoltIcon from '@mui/icons-material/Bolt'
import MonitorIcon from '@mui/icons-material/Monitor'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useHardwareProbe } from 'src/hooks/use-hardware-probe'

const POPULAR_GPUS = [
  'GeForce RTX 4090',
  'GeForce RTX 4080 SUPER',
  'GeForce RTX 4070 SUPER',
  'GeForce RTX 4060',
  'GeForce RTX 3060',
  'Radeon RX 7800 XT',
  'Radeon RX 6700 XT',
  'Arc A770 16GB',
]

const POPULAR_CPUS = [
  'Ryzen 7 7800X3D',
  'Core i7-14700K',
  'Ryzen 5 7600X',
  'Core i5-12400F',
  'Ryzen 7 5800X3D',
  'Core i5-13600K',
]

export function HardwareProbeBar() {
  const { hardware, updateHardware, resetToAutoDetect, isProbing } = useHardwareProbe()
  const [openModal, setOpenModal] = useState(false)

  // Local form state for manual selection
  const [gpuModel, setGpuModel] = useState(hardware.selectedGpuModel || '')
  const [cpuModel, setCpuModel] = useState(hardware.selectedCpuModel || '')
  const [ramGb, setRamGb] = useState(hardware.ramGb)
  const [targetRes, setTargetRes] = useState(hardware.targetResolution)
  const [refreshRate, setRefreshRate] = useState(hardware.refreshRateHz || 60)

  const handleOpen = () => {
    setGpuModel(hardware.selectedGpuModel || '')
    setCpuModel(hardware.selectedCpuModel || '')
    setRamGb(hardware.ramGb)
    setTargetRes(hardware.targetResolution)
    setRefreshRate(hardware.refreshRateHz || 60)
    setOpenModal(true)
  }

  const handleSave = () => {
    updateHardware({
      selectedGpuModel: gpuModel,
      selectedCpuModel: cpuModel,
      ramGb: Number(ramGb),
      targetResolution: targetRes,
      refreshRateHz: Number(refreshRate),
    })
    setOpenModal(false)
  }

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          my: 2.5,
          transition: 'border-color 0.2s ease-in-out',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ md: 'center' }}
          justifyContent="space-between"
          spacing={2}
        >
          {/* PC Specs & Probe Status */}
          <Stack direction="row" spacing={1.5} alignItems="center">
            {isProbing ? (
              <CircularProgress size={24} color="primary" />
            ) : (
              <Box
                sx={{
                  p: 1,
                  borderRadius: 1.5,
                  bgcolor: (theme) => `${theme.palette.primary.main}1F`,
                  color: 'primary.main',
                  border: '1px solid',
                  borderColor: (theme) => `${theme.palette.primary.main}3D`,
                  display: 'flex',
                }}
              >
                <SpeedIcon />
              </Box>
            )}

            <Box>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="subtitle2" component="div" sx={{ fontWeight: 700 }}>
                  Your PC Specs
                </Typography>
                {hardware.isManualOverride ? (
                  <Chip
                    label="Custom Specs"
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  />
                ) : (
                  <Chip
                    icon={<BoltIcon sx={{ fontSize: 14 }} />}
                    label={hardware.probeMethod || 'Auto-Detected'}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  />
                )}

                {hardware.gamingTierBadge && (
                  <Chip
                    size="small"
                    label={
                      hardware.gamingTierBadge === 'ULTRA_4K'
                        ? '4K Ready'
                        : hardware.gamingTierBadge === 'HIGH_REFRESH_1440P'
                        ? '1440p Ready'
                        : hardware.gamingTierBadge === 'ESPORTS_1080P'
                        ? '1080p High-FPS'
                        : 'Mainstream'
                    }
                    sx={{
                      fontSize: 11,
                      fontWeight: 600,
                      bgcolor: 'background.neutral',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  />
                )}
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12.5, mt: 0.25 }}>
                {hardware.gamingTier ||
                  'Browser hardware detection active for game compatibility and bottleneck estimates.'}
              </Typography>
            </Box>
          </Stack>

          {/* Hardware Chips & Action */}
          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            {/* GPU Model */}
            <Chip
              icon={<DeveloperBoardIcon />}
              label={`GPU: ${hardware.selectedGpuModel || 'Detecting...'}`}
              variant="outlined"
              sx={{
                fontWeight: 600,
                maxWidth: { xs: 180, sm: 240, md: 280 },
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
                '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
              }}
            />

            {/* CPU Model */}
            <Chip
              icon={<MemoryIcon />}
              label={`CPU: ${hardware.selectedCpuModel || `${hardware.cpuCores} Cores`}`}
              variant="outlined"
              sx={{
                fontWeight: 600,
                maxWidth: { xs: 140, sm: 180, md: 220 },
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
                '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
              }}
            />

            {/* RAM */}
            <Chip
              icon={<StorageIcon />}
              label={`${hardware.ramGb} GB RAM`}
              variant="outlined"
              sx={{
                fontWeight: 600,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
              }}
            />

            {/* Refresh Rate & Display */}
            {hardware.refreshRateHz && (
              <Chip
                icon={<MonitorIcon />}
                label={`${hardware.refreshRateHz}Hz ${hardware.isHdr ? 'HDR' : ''}`}
                variant="outlined"
                sx={{
                  fontWeight: 600,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  color: 'text.primary',
                }}
              />
            )}

            {/* Target Resolution */}
            <Chip
              label={`Target: ${hardware.targetResolution.toUpperCase()}`}
              color="primary"
              variant="filled"
              sx={{
                fontWeight: 600,
              }}
            />

            {/* Edit Specs Button */}
            <Button
              size="small"
              variant="outlined"
              startIcon={<SettingsIcon />}
              onClick={handleOpen}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                borderColor: 'divider',
                '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
              }}
            >
              Edit Specs
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Manual Hardware Override Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
          <SpeedIcon color="primary" /> Configure Your PC Specs
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Customize your active GPU, CPU, and monitor specs to test compatibility, estimated framerates, and bottleneck diagnostics on different gaming setups.
          </Typography>

          <Stack spacing={2.5}>
            {/* GPU Input with Quick-Pick Chips */}
            <Box>
              <TextField
                label="Graphics Card (GPU)"
                value={gpuModel}
                onChange={(e) => setGpuModel(e.target.value)}
                placeholder="e.g. GeForce RTX 4070 SUPER, Radeon RX 7800 XT"
                fullWidth
              />
              <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.75, display: 'block' }}>
                Quick Select:
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ mt: 0.5, gap: 0.5 }}>
                {POPULAR_GPUS.map((gpu) => (
                  <Chip
                    key={gpu}
                    label={gpu}
                    size="small"
                    clickable
                    color={gpuModel === gpu ? 'primary' : 'default'}
                    onClick={() => setGpuModel(gpu)}
                    sx={{ fontSize: 11, fontWeight: 700 }}
                  />
                ))}
              </Stack>
            </Box>

            {/* CPU Input with Quick-Pick Chips */}
            <Box>
              <TextField
                label="Processor (CPU)"
                value={cpuModel}
                onChange={(e) => setCpuModel(e.target.value)}
                placeholder="e.g. Ryzen 7 7800X3D, Core i7-14700K"
                fullWidth
              />
              <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.75, display: 'block' }}>
                Quick Select:
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ mt: 0.5, gap: 0.5 }}>
                {POPULAR_CPUS.map((cpu) => (
                  <Chip
                    key={cpu}
                    label={cpu}
                    size="small"
                    clickable
                    color={cpuModel === cpu ? 'primary' : 'default'}
                    onClick={() => setCpuModel(cpu)}
                    sx={{ fontSize: 11, fontWeight: 700 }}
                  />
                ))}
              </Stack>
            </Box>

            {/* RAM & Refresh Rate */}
            <Stack direction="row" spacing={2}>
              <TextField
                select
                label="System Memory (RAM)"
                value={ramGb}
                onChange={(e) => setRamGb(Number(e.target.value))}
                fullWidth
              >
                {[8, 16, 24, 32, 48, 64, 128].map((size) => (
                  <MenuItem key={size} value={size}>
                    {size} GB RAM
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Display Refresh Rate"
                value={refreshRate}
                onChange={(e) => setRefreshRate(Number(e.target.value))}
                fullWidth
              >
                {[60, 75, 120, 144, 165, 240, 360].map((hz) => (
                  <MenuItem key={hz} value={hz}>
                    {hz} Hz Gaming Display
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            {/* Target Display Resolution */}
            <TextField
              select
              label="Target Display Resolution"
              value={targetRes}
              onChange={(e) => setTargetRes(e.target.value as '1080p' | '1440p' | '4k')}
              fullWidth
            >
              <MenuItem value="1080p">1080p Full HD (1920 × 1080) — Esports & Competitive</MenuItem>
              <MenuItem value="1440p">1440p Quad HD (2560 × 1440) — Sweet Spot Gaming</MenuItem>
              <MenuItem value="4k">4K Ultra HD (3840 × 2160) — Maximum Visual Fidelity</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
          <Button
            startIcon={<RefreshIcon />}
            color="inherit"
            onClick={() => {
              resetToAutoDetect()
              setOpenModal(false)
            }}
          >
            Auto-Detect Specs
          </Button>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => setOpenModal(false)}>Cancel</Button>
            <Button
              variant="contained"
              startIcon={<CheckCircleIcon />}
              onClick={handleSave}
              sx={{ fontWeight: 600 }}
            >
              Save Specs
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  )
}
