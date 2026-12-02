'use client'

import { useState, useMemo, useEffect, useId } from 'react'
import Link from 'next/link'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Alert from '@mui/material/Alert'
import TuneIcon from '@mui/icons-material/Tune'
import BoltIcon from '@mui/icons-material/Bolt'
import ForumIcon from '@mui/icons-material/Forum'
import MemoryIcon from '@mui/icons-material/Memory'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'

import { api } from 'src/utils/api'
import { getGamePlatformInfo } from 'src/utils/game-platform'
import { estimateGameForRig, inferFallbackGpuTier, inferFallbackVramGb } from 'src/utils/rig-compatibility'
import { useHardwareProbe } from 'src/hooks/use-hardware-probe'
import { useAuthContext } from 'src/auth/hooks'
import { toast } from 'src/components/snackbar'
import { AccessibleCopyButton } from 'src/components/common/accessible-copy-button'

interface Props {
  game: any
}

const GPU_PRESET_CHOICES = [
  'My Detected PC GPU',
  'GeForce RTX 4090',
  'GeForce RTX 4080 SUPER',
  'GeForce RTX 4070 SUPER',
  'GeForce RTX 4060',
  'GeForce RTX 3060',
  'Radeon RX 7800 XT',
  'Radeon RX 6700 XT',
  'Arc A770 16GB',
]

export function OptimalSettingsBuilder({ game }: Props) {
  const presetBlockId = useId()
  const { hardware } = useHardwareProbe()
  const { authenticated } = useAuthContext() as { authenticated: boolean }

  const [resolution, setResolution] = useState<'1080p' | '1440p' | '4k'>(
    (hardware.targetResolution as any) || '1440p'
  )
  const [goal, setGoal] = useState<'competitive_120' | 'balanced_60' | 'max_visuals'>('balanced_60')
  const [gpuChoice, setGpuChoice] = useState<string>('My Detected PC GPU')
  const [sharing, setSharing] = useState(false)
  const [sharedLink, setSharedLink] = useState<string | null>(null)

  useEffect(() => {
    if (hardware.targetResolution) {
      setResolution(hardware.targetResolution)
    }
  }, [hardware.targetResolution])

  const platformInfo = getGamePlatformInfo(game)
  if (!platformInfo.isPc) return null

  const activeGpuModel =
    gpuChoice === 'My Detected PC GPU'
      ? hardware.selectedGpuModel || 'GeForce RTX 4060'
      : gpuChoice

  const effectiveVramGb =
    gpuChoice === 'My Detected PC GPU'
      ? inferFallbackVramGb(activeGpuModel, hardware.estimatedVramGb)
      : inferFallbackVramGb(activeGpuModel)

  const effectiveGpuTier =
    gpuChoice === 'My Detected PC GPU'
      ? hardware.gpuTier ?? inferFallbackGpuTier(activeGpuModel)
      : inferFallbackGpuTier(activeGpuModel)

  const estimate = useMemo(() => {
    return estimateGameForRig(game, {
      ...hardware,
      isProbing: false,
      selectedGpuModel: activeGpuModel,
      gpuTier: effectiveGpuTier,
      estimatedVramGb: effectiveVramGb,
      targetResolution: resolution,
    })
  }, [game, hardware, activeGpuModel, effectiveGpuTier, effectiveVramGb, resolution])

  const config = useMemo(() => {
    const gStr = activeGpuModel.toLowerCase()
    const isNvidiaRtx = /rtx/i.test(gStr)
    const isRtx40Plus = /rtx\s*(40|50)/i.test(gStr)
    const isAmd = /radeon|rx/i.test(gStr)
    const isIntelArc = /arc/i.test(gStr)
    const pcFeat = game?.intel?.pcFeatures
    const vramIdx = game?.intel?.vramIndex
    const shaderRadar = game?.intel?.shaderRadar

    const neededVramGb =
      resolution === '4k' && vramIdx?.vram4kMb
        ? vramIdx.vram4kMb / 1024
        : resolution === '1440p' && vramIdx?.vram1440pMb
          ? vramIdx.vram1440pMb / 1024
          : vramIdx?.vram1080pMb
            ? vramIdx.vram1080pMb / 1024
            : 6

    const textureQuality =
      effectiveVramGb >= neededVramGb + 2 && effectiveVramGb >= 12
        ? 'Ultra / Maximum Pool'
        : effectiveVramGb >= neededVramGb
          ? `High (${effectiveVramGb}GB Safe)`
          : effectiveVramGb >= 6
            ? 'Medium (Prevents PCIe Spillover)'
            : 'Low (4–6GB VRAM Lock)'

    let upscaler = 'AMD FSR Quality'
    if (isNvidiaRtx) {
      upscaler =
        goal === 'competitive_120' || resolution === '4k'
          ? 'NVIDIA DLSS Balanced'
          : goal === 'max_visuals' && resolution === '1080p'
            ? 'DLAA / DLSS Quality'
            : 'NVIDIA DLSS Quality'
    } else if (isAmd) {
      upscaler =
        goal === 'competitive_120' || resolution === '4k'
          ? 'AMD FSR 3 Balanced'
          : 'AMD FSR 3 Quality'
    } else if (isIntelArc) {
      upscaler = goal === 'competitive_120' ? 'Intel XeSS Balanced' : 'Intel XeSS Quality'
    } else if (goal === 'competitive_120') {
      upscaler = 'AMD FSR Balanced'
    }

    const supportsFrameGen = pcFeat?.frameGen && pcFeat.frameGen !== 'None'
    let frameGen = 'Off'
    if (goal !== 'competitive_120' && supportsFrameGen) {
      if (isRtx40Plus && String(pcFeat.frameGen).includes('DLSS')) {
        frameGen = 'DLSS Frame Gen ON (+Reflex)'
      } else if (String(pcFeat.frameGen).includes('FSR')) {
        frameGen = 'FSR 3 Frame Generation ON'
      }
    } else if (goal === 'competitive_120') {
      frameGen = 'Off (Minimize Input Latency)'
    }

    const rayTracing =
      goal === 'max_visuals' && pcFeat?.rayTracing && pcFeat.rayTracing !== 'None' && effectiveGpuTier >= 75 && effectiveVramGb >= 12
        ? `${pcFeat.rayTracing} (Medium)`
        : 'Off (Maximizes 1% Lows)'

    const shadowsVolumetrics =
      goal === 'competitive_120'
        ? 'Low / Medium (+18% FPS headroom)'
        : goal === 'balanced_60'
          ? 'Medium-High Optimized'
          : 'High / Ultra'

    const baseFps = estimate?.estimatedFps || 65
    const upscalerMultiplier = upscaler.includes('Balanced') ? 1.32 : upscaler.includes('Quality') ? 1.22 : 1.0
    const frameGenBoost = frameGen.includes('ON') ? 1.38 : 1.0
    const shadowsBoost = goal === 'competitive_120' ? 1.15 : 1.0
    const projectedFps = Math.round(baseFps * upscalerMultiplier * frameGenBoost * shadowsBoost)

    const apiMode = shaderRadar?.engine?.toLowerCase().includes('vulkan') ? 'Vulkan (Recommended)' : 'DirectX 12'
    const stutterTip =
      shaderRadar?.fixAdvice ||
      'Enable Windows HAGS, set driver Shader Cache size to 10GB+, and let initial startup shader compilation finish completely.'

    const presetText = [
      `${game.title} — Optimal PC Settings (${activeGpuModel} @ ${resolution.toUpperCase()})`,
      `Target Goal: ${goal === 'competitive_120' ? 'Competitive 120+ FPS' : goal === 'balanced_60' ? 'Balanced 60 FPS' : 'Max Visuals'}`,
      `Projected Output: ~${projectedFps} FPS (Native baseline ~${baseFps} FPS)`,
      `• Textures: ${textureQuality}`,
      `• Upscaler: ${upscaler}`,
      `• Frame Generation: ${frameGen}`,
      `• Ray Tracing: ${rayTracing}`,
      `• Shadows & Volumetrics: ${shadowsVolumetrics}`,
      `• Graphics API: ${apiMode}`,
      `• Stutter Tip: ${stutterTip}`,
    ].join('\n')

    return {
      textureQuality,
      upscaler,
      frameGen,
      rayTracing,
      shadowsVolumetrics,
      apiMode,
      stutterTip,
      baseFps,
      projectedFps,
      presetText,
    }
  }, [activeGpuModel, effectiveGpuTier, effectiveVramGb, resolution, goal, game, estimate])

  const handleSharePreset = async () => {
    try {
      setSharing(true)
      const goalLabel =
        goal === 'competitive_120'
          ? '120+ FPS Competitive'
          : goal === 'balanced_60'
            ? '60 FPS Balanced'
            : 'Max Visuals'
      const res = await api.post(`/community/games/${game.slug}/discussions`, {
        title: `${game.title} ${resolution.toUpperCase()} ${goalLabel} Preset (${activeGpuModel})`,
        content: `${config.presetText}\n\nGenerated via GamerBase Optimal Settings Builder.`,
        category: 'performance',
        boardSlug: 'game-optimizations',
      })
      const postSlug = res.data?.slug || res.data?.post?.slug
      const boardSlug = res.data?.board?.slug || res.data?.post?.board?.slug || 'game-optimizations'
      if (postSlug) {
        setSharedLink(`/community/${boardSlug}/${postSlug}`)
      }
      toast.success('Optimized settings preset shared to Community!')
    } catch (err: any) {
      toast.error(
        err?.response?.data?.error ||
          (authenticated ? 'Could not share preset right now.' : 'Sign in to publish community presets.')
      )
    } finally {
      setSharing(false)
    }
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: 3,
        bgcolor: 'background.paper',
        borderColor: 'divider',
        mb: 4,
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <Box sx={{ minWidth: 0, width: '100%' }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
            sx={{ mb: 0.75, minWidth: 0 }}
          >
            <Chip
              icon={<TuneIcon sx={{ fontSize: '15px !important' }} />}
              label="OPTIMAL SETTINGS & UPSCALER BUILDER"
              color="primary"
              size="small"
              sx={{
                fontWeight: 800,
                fontSize: 11,
                maxWidth: '100%',
                height: 'auto',
                '& .MuiChip-label': {
                  whiteSpace: 'normal',
                  overflowWrap: 'anywhere',
                  py: 0.35,
                },
              }}
            />
            <Chip
              icon={<BoltIcon sx={{ fontSize: '15px !important' }} />}
              label={`Est. ~${config.projectedFps} FPS (was ~${config.baseFps} native)`}
              color="success"
              variant="outlined"
              size="small"
              sx={{
                fontWeight: 800,
                maxWidth: '100%',
                height: 'auto',
                '& .MuiChip-label': {
                  whiteSpace: 'normal',
                  overflowWrap: 'anywhere',
                  py: 0.35,
                },
              }}
            />
          </Stack>
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            Recommended {game.title} Graphics Settings
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            VRAM-matched texture tier, upscaling mode, and stutter checklist tailored for {activeGpuModel} ({effectiveVramGb}GB VRAM).
          </Typography>
        </Box>
      </Stack>

      {/* Builder Controls */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <TextField
            select
            fullWidth
            size="small"
            label="GPU Target"
            value={gpuChoice}
            onChange={(e) => setGpuChoice(e.target.value)}
          >
            {GPU_PRESET_CHOICES.map((g) => (
              <MenuItem key={g} value={g}>
                {g === 'My Detected PC GPU' && hardware.selectedGpuModel
                  ? `My PC (${hardware.selectedGpuModel})`
                  : g}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={6} md={4}>
          <TextField
            select
            fullWidth
            size="small"
            label="Display Resolution"
            value={resolution}
            onChange={(e) => setResolution(e.target.value as any)}
          >
            <MenuItem value="1080p">1080p (Full HD)</MenuItem>
            <MenuItem value="1440p">1440p (QHD)</MenuItem>
            <MenuItem value="4k">4K (Ultra HD)</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={6} md={4}>
          <TextField
            select
            fullWidth
            size="small"
            label="Performance Goal"
            value={goal}
            onChange={(e) => setGoal(e.target.value as any)}
          >
            <MenuItem value="competitive_120">Competitive (120+ FPS)</MenuItem>
            <MenuItem value="balanced_60">Balanced (60+ FPS Smooth)</MenuItem>
            <MenuItem value="max_visuals">Max Visual Fidelity</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      {/* Output Grid */}
      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        {[
          { label: 'Texture Quality', value: config.textureQuality, highlight: 'primary.main' },
          { label: 'Upscaler Mode', value: config.upscaler, highlight: 'info.main' },
          { label: 'Frame Generation', value: config.frameGen, highlight: 'secondary.main' },
          { label: 'Shadows & Volumetrics', value: config.shadowsVolumetrics, highlight: 'text.primary' },
          { label: 'Ray Tracing', value: config.rayTracing, highlight: 'warning.main' },
          { label: 'Graphics API', value: config.apiMode, highlight: 'success.main' },
        ].map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item.label}>
            <Paper
              variant="outlined"
              sx={{ p: 1.75, borderRadius: 2, bgcolor: 'background.neutral', height: '100%' }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, display: 'block' }}>
                {item.label}
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: item.highlight, mt: 0.25 }}>
                {item.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Engine / Stutter Guidance */}
      <Alert
        severity="info"
        icon={<MemoryIcon />}
        sx={{ mb: 2.5, borderRadius: 2, bgcolor: 'background.neutral', border: '1px solid', borderColor: 'divider' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', color: 'primary.main' }}>
          STUTTER &amp; FRAME-PACING TIP
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {config.stutterTip}
        </Typography>
      </Alert>

      {/* Copyable Preset Text (targets AccessibleCopyButton via commandfor) */}
      <Box
        component="pre"
        id={presetBlockId}
        tabIndex={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 2,
          bgcolor: 'background.neutral',
          border: '1px solid',
          borderColor: 'divider',
          fontSize: 12,
          fontFamily: 'monospace',
          overflowX: 'auto',
          whiteSpace: 'pre-wrap',
          m: 0,
        }}
      >
        {config.presetText}
      </Box>

      {/* Action Buttons */}
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
        <AccessibleCopyButton targetId={presetBlockId} label="Copy Preset" variant="outlined" />

        <Button
          type="button"
          size="small"
          variant="contained"
          color="primary"
          startIcon={<ForumIcon />}
          onClick={handleSharePreset}
          disabled={sharing}
          sx={{ fontWeight: 800, textTransform: 'none', minHeight: 36 }}
        >
          {sharing ? 'Publishing...' : 'Share Preset to Community'}
        </Button>

        {sharedLink && (
          <Chip
            component={Link}
            href={sharedLink}
            clickable
            icon={<CheckCircleIcon />}
            label="View Published Preset Thread →"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        )}
      </Stack>
    </Paper>
  )
}
