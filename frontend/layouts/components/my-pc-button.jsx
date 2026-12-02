'use client';

import { useState, useEffect, useRef, useId } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Autocomplete from '@mui/material/Autocomplete';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import MemoryIcon from '@mui/icons-material/Memory';
import BoltIcon from '@mui/icons-material/Bolt';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';

import { api } from 'src/utils/api';
import { useHardwareProbe } from 'src/hooks/use-hardware-probe';

const FALLBACK_GPUS = [
  'GeForce RTX 4090',
  'GeForce RTX 4080 SUPER',
  'GeForce RTX 4070 Ti SUPER',
  'GeForce RTX 4070 SUPER',
  'GeForce RTX 4070',
  'GeForce RTX 4060 Ti',
  'GeForce RTX 4060',
  'GeForce RTX 3080',
  'GeForce RTX 3070',
  'GeForce RTX 3060',
  'Radeon RX 7900 XTX',
  'Radeon RX 7800 XT',
  'Radeon RX 7700 XT',
  'Radeon RX 6700 XT',
  'Arc A770 16GB',
];

const FALLBACK_CPUS = [
  'Ryzen 7 9800X3D',
  'Ryzen 7 7800X3D',
  'Core i9-14900K',
  'Core i7-14700K',
  'Ryzen 5 7600X',
  'Core i5-13600K',
  'Ryzen 7 5800X3D',
  'Core i5-12400F',
  'Ryzen 5 5600X',
  'Core i5-10400F',
];

function formatCompactGpuName(model) {
  if (!model) return '';
  return String(model)
    .replace(/^NVIDIA\s+/i, '')
    .replace(/^GeForce\s+/i, '')
    .replace(/^AMD\s+/i, '')
    .replace(/^Intel\s+/i, '')
    .trim();
}

export function MyPcButton() {
  const titleId = useId();
  const dialogRef = useRef(null);
  const {
    hardware,
    updateHardware,
    resetToAutoDetect,
    isProbing,
    rigModalOpen,
    openRigModal,
    closeRigModal,
  } = useHardwareProbe();

  const [gpuOptions, setGpuOptions] = useState(FALLBACK_GPUS);
  const [cpuOptions, setCpuOptions] = useState(FALLBACK_CPUS);
  const [gpuModel, setGpuModel] = useState(hardware.selectedGpuModel || '');
  const [cpuModel, setCpuModel] = useState(hardware.selectedCpuModel || '');
  const [ramGb, setRamGb] = useState(Number(hardware.ramGb || 16));
  const [targetRes, setTargetRes] = useState(hardware.targetResolution || '1080p');

  // Sync local draft fields when modal opens
  useEffect(() => {
    if (!rigModalOpen) return;
    setGpuModel(hardware.selectedGpuModel || '');
    setCpuModel(hardware.selectedCpuModel || '');
    setRamGb(Number(hardware.ramGb || 16));
    setTargetRes(hardware.targetResolution || '1080p');

    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      try {
        dialog.showModal();
      } catch {
        // ignore if already open
      }
    }

    // Load real hardware list from backend catalog
    api
      .get('/hardware/search?type=all')
      .then((res) => {
        if (Array.isArray(res.data?.gpus) && res.data.gpus.length > 0) {
          setGpuOptions(res.data.gpus.map((g) => g.model));
        }
        if (Array.isArray(res.data?.cpus) && res.data.cpus.length > 0) {
          setCpuOptions(res.data.cpus.map((c) => c.model));
        }
      })
      .catch(() => {});
  }, [rigModalOpen, hardware.selectedGpuModel, hardware.selectedCpuModel, hardware.ramGb, hardware.targetResolution]);

  // Progressive light-dismiss fallback ONLY when native closedBy is unsupported (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = outside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && outside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }
    return undefined;
  }, []);

  const handleDialogClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    closeRigModal();
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateHardware({
      selectedGpuModel: gpuModel.trim() || hardware.selectedGpuModel || 'GeForce RTX 3060',
      selectedCpuModel: cpuModel.trim() || hardware.selectedCpuModel || 'Ryzen 5 7600X',
      ramGb: Number(ramGb) || 16,
      targetResolution: targetRes,
    });
    if (dialogRef.current?.open) {
      dialogRef.current.close('save');
    } else {
      closeRigModal();
    }
  };

  const compactGpu = formatCompactGpuName(hardware.selectedGpuModel);
  const resUpper = (hardware.targetResolution || '1080p').toUpperCase();
  const pillLabel = isProbing
    ? 'Scanning PC...'
    : compactGpu
      ? `${compactGpu} • ${resUpper}`
      : 'Set My PC';

  return (
    <>
      <Button
        type="button"
        variant="outlined"
        size="small"
        aria-label={pillLabel}
        onClick={openRigModal}
        startIcon={
          isProbing ? (
            <CircularProgress size={14} color="inherit" />
          ) : (
            <MemoryIcon sx={{ fontSize: 16 }} />
          )
        }
        sx={{
          minHeight: 36,
          width: { xs: 36, sm: 'auto' },
          minWidth: 36,
          minInlineSize: 0,
          px: { xs: 0, sm: 1.5 },
          borderRadius: 1.5,
          borderColor: hardware.selectedGpuModel ? 'primary.main' : 'divider',
          bgcolor: hardware.selectedGpuModel ? 'rgba(0, 167, 111, 0.08)' : 'transparent',
          color: 'text.primary',
          fontWeight: 700,
          fontSize: { xs: 11.5, sm: 12.5 },
          textTransform: 'none',
          whiteSpace: 'nowrap',
          maxWidth: { xs: 36, sm: 190, md: 245 },
          '& .MuiButton-startIcon': {
            mx: { xs: 0, sm: 0 },
            mr: { xs: 0, sm: 0.75 },
            ml: { xs: 0, sm: -0.5 },
          },
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'rgba(0, 167, 111, 0.14)',
          },
        }}
      >
        <Box
          component="span"
          sx={{
            position: { xs: 'absolute', sm: 'static' },
            inlineSize: { xs: '1px', sm: 'auto' },
            blockSize: { xs: '1px', sm: 'auto' },
            clipPath: { xs: 'inset(50%)', sm: 'none' },
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
            display: 'inline-block',
          }}
        >
          {pillLabel}
        </Box>
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleDialogClose}
        {...{ closedby: 'any' }}
        style={{
          padding: 0,
          border: 'none',
          borderRadius: 16,
          maxWidth: 520,
          width: 'calc(100% - 32px)',
          background: 'transparent',
          color: 'inherit',
          margin: 'auto',
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        }}
      >
        <Box
          component="form"
          onSubmit={handleSave}
          sx={{
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              px: 3,
              py: 2,
              bgcolor: 'background.neutral',
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Stack direction="row" spacing={1.25} alignItems="center">
              <MemoryIcon color="primary" />
              <Box>
                <Typography id={titleId} variant="h6" component="h2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                  My PC Hardware Profile
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Personalizes FPS estimates &amp; filters across GamerBase
                </Typography>
              </Box>
            </Stack>

            <IconButton
              type="button"
              aria-label="Close PC profile dialog"
              onClick={() => dialogRef.current?.close('cancel')}
              sx={{ minWidth: 36, minHeight: 36 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>

          {/* Body */}
          <Stack spacing={2.25} sx={{ p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Chip
                icon={<BoltIcon sx={{ fontSize: 15 }} />}
                label={hardware.probeMethod || 'Browser Hardware Probe'}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
              {hardware.estimatedVramGb ? (
                <Chip
                  label={`${hardware.estimatedVramGb} GB VRAM`}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              ) : null}
              <Button
                type="button"
                size="small"
                variant="text"
                startIcon={isProbing ? <CircularProgress size={14} /> : <RefreshIcon fontSize="small" />}
                onClick={resetToAutoDetect}
                sx={{ ml: 'auto', fontWeight: 700, textTransform: 'none', minHeight: 32 }}
              >
                Auto-Detect GPU
              </Button>
            </Stack>

            <Autocomplete
              freeSolo
              options={gpuOptions}
              value={gpuModel}
              onInputChange={(_, val) => setGpuModel(val || '')}
              onChange={(_, val) => setGpuModel(val || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  autoFocus
                  fullWidth
                  size="small"
                  label="Graphics Card (GPU)"
                  placeholder="e.g. GeForce RTX 4070 SUPER or Radeon RX 7800 XT"
                />
              )}
            />

            <Autocomplete
              freeSolo
              options={cpuOptions}
              value={cpuModel}
              onInputChange={(_, val) => setCpuModel(val || '')}
              onChange={(_, val) => setCpuModel(val || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  size="small"
                  label="Processor (CPU)"
                  placeholder="e.g. Ryzen 7 7800X3D or Core i5-13600K"
                />
              )}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="System Memory (RAM)"
                value={ramGb}
                onChange={(e) => setRamGb(Number(e.target.value))}
              >
                {[8, 16, 24, 32, 48, 64, 128].map((r) => (
                  <MenuItem key={r} value={r}>
                    {r} GB RAM
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="Target Resolution"
                value={targetRes}
                onChange={(e) => setTargetRes(e.target.value)}
              >
                <MenuItem value="1080p">1080p (Full HD)</MenuItem>
                <MenuItem value="1440p">1440p (QHD / 2K)</MenuItem>
                <MenuItem value="4k">4K (2160p Ultra HD)</MenuItem>
              </TextField>
            </Stack>
          </Stack>

          {/* Footer */}
          <Stack
            direction="row"
            justifyContent="flex-end"
            spacing={1.5}
            sx={{
              px: 3,
              py: 2,
              bgcolor: 'background.neutral',
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Button
              type="button"
              variant="outlined"
              color="inherit"
              onClick={() => dialogRef.current?.close('cancel')}
              sx={{ fontWeight: 700, textTransform: 'none', minHeight: 36 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ fontWeight: 800, textTransform: 'none', minHeight: 36 }}
            >
              Save My PC
            </Button>
          </Stack>
        </Box>
      </dialog>
    </>
  );
}
