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
import { useHardwareProbe } from 'src/hooks/use-hardware-probe'

export function HardwareProbeBar() {
  const { hardware, updateHardware, resetToAutoDetect, isProbing } = useHardwareProbe()
  const [openModal, setOpenModal] = useState(false)

  // Local form state for manual selection
  const [gpuModel, setGpuModel] = useState(hardware.selectedGpuModel || '')
  const [cpuModel, setCpuModel] = useState(hardware.selectedCpuModel || '')
  const [ramGb, setRamGb] = useState(hardware.ramGb)
  const [targetRes, setTargetRes] = useState(hardware.targetResolution)

  const handleOpen = () => {
    setGpuModel(hardware.selectedGpuModel || '')
    setCpuModel(hardware.selectedCpuModel || '')
    setRamGb(hardware.ramGb)
    setTargetRes(hardware.targetResolution)
    setOpenModal(true)
  }

  const handleSave = () => {
    updateHardware({
      selectedGpuModel: gpuModel,
      selectedCpuModel: cpuModel,
      ramGb: Number(ramGb),
      targetResolution: targetRes,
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
          bgcolor: 'background.neutral',
          borderColor: 'divider',
          my: 2.5,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ md: 'center' }}
          justifyContent="space-between"
          spacing={2}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            {isProbing ? (
              <CircularProgress size={24} color="primary" />
            ) : (
              <Box
                sx={{
                  p: 1,
                  borderRadius: 1.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                }}
              >
                <MemoryIcon />
              </Box>
            )}

            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  Active Hardware Profile
                </Typography>
                {hardware.isManualOverride ? (
                  <Chip
                    label="Custom Rig"
                    size="small"
                    color="secondary"
                    sx={{
                      height: 20,
                      fontSize: 10,
                      fontWeight: 800,
                      border: '1px solid rgba(139, 92, 246, 0.4)',
                    }}
                  />
                ) : (
                  <Chip
                    label="WebGL Probed"
                    size="small"
                    color="success"
                    sx={{
                      height: 20,
                      fontSize: 10,
                      fontWeight: 800,
                      border: '1px solid rgba(16, 185, 129, 0.4)',
                    }}
                  />
                )}
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13 }}>
                Probing canvas & specs for instantaneous compatibility & bottleneck analytics.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" alignItems="center">
            <Chip
              icon={<DeveloperBoardIcon />}
              label={`GPU: ${hardware.selectedGpuModel || 'Detecting...'}`}
              variant="outlined"
              sx={{
                fontWeight: 700,
                maxWidth: { xs: 160, sm: 220, md: 260 },
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
                '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
              }}
            />
            <Chip
              icon={<MemoryIcon />}
              label={`CPU: ${hardware.selectedCpuModel || `${hardware.cpuCores} Cores`}`}
              variant="outlined"
              sx={{
                fontWeight: 700,
                maxWidth: { xs: 140, sm: 180, md: 220 },
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
                '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
              }}
            />
            <Chip
              icon={<StorageIcon />}
              label={`RAM: ${hardware.ramGb} GB`}
              variant="outlined"
              sx={{
                fontWeight: 700,
                borderColor: 'divider',
                bgcolor: 'background.paper',
                color: 'text.primary',
              }}
            />
            <Chip
              label={`Target: ${hardware.targetResolution.toUpperCase()}`}
              color="primary"
              variant="filled"
              sx={{
                fontWeight: 800,
                letterSpacing: 0.5,
              }}
            />

            <Button
              size="small"
              variant="outlined"
              startIcon={<SettingsIcon />}
              onClick={handleOpen}
              sx={{
                textTransform: 'none',
                fontWeight: 800,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                borderColor: 'divider',
                '&:hover': { borderColor: 'primary.main' },
              }}
            >
              Change Rig
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Manual Hardware Override Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Configure Your Hardware Rig</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Customize your CPU, GPU, or RAM specifications to test compatibility against games on different hardware configurations.
          </Typography>

          <Stack spacing={2.5}>
            <TextField
              label="Graphics Card (GPU)"
              value={gpuModel}
              onChange={(e) => setGpuModel(e.target.value)}
              placeholder="e.g. GeForce RTX 4070 SUPER, Radeon RX 7800 XT"
              fullWidth
            />

            <TextField
              label="Processor (CPU)"
              value={cpuModel}
              onChange={(e) => setCpuModel(e.target.value)}
              placeholder="e.g. Ryzen 7 7800X3D, Core i7-14700K"
              fullWidth
            />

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
              label="Target Display Resolution"
              value={targetRes}
              onChange={(e) => setTargetRes(e.target.value as '1080p' | '1440p' | '4k')}
              fullWidth
            >
              <MenuItem value="1080p">1080p Full HD (1920 × 1080)</MenuItem>
              <MenuItem value="1440p">1440p Quad HD (2560 × 1440)</MenuItem>
              <MenuItem value="4k">4K Ultra HD (3840 × 2160)</MenuItem>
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
            Reset to WebGL Probe
          </Button>
          <Stack direction="row" spacing={1}>
            <Button onClick={() => setOpenModal(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSave}>
              Save Specifications
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  )
}
