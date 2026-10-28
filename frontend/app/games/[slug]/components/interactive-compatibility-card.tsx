'use client'

import { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Chip from '@mui/material/Chip'
import LinearProgress from '@mui/material/LinearProgress'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import SpeedIcon from '@mui/icons-material/Speed'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'
import CircularProgress from '@mui/material/CircularProgress'
import { api } from 'src/utils/api'
import { useHardwareProbe } from 'src/hooks/use-hardware-probe'
import { AffiliateUpgradeCard } from 'src/components/monetization/affiliate-upgrade-card'

interface CompatibilityVerdict {
  tier: 'UNPLAYABLE' | 'MINIMUM_PLAYABLE' | 'RECOMMENDED_OPTIMAL' | 'ULTRA_ENTHUSIAST'
  overallScore: number
  canRunMinimum: boolean
  canRunRecommended: boolean
  estimatedFps: number
  targetResolution: string
  bottleneck: {
    percentage: number
    primaryBottleneck: 'CPU' | 'GPU' | 'BALANCED'
    explanation: string
  }
  clearance: {
    component: string
    userSpec: string
    requiredSpec: string
    status: 'PASS' | 'MARGINAL' | 'FAIL'
    headroomPercentage: number
  }[]
  upgradeRecommendations: {
    component: 'GPU' | 'CPU' | 'RAM'
    currentModel: string
    suggestedModel: string
    estimatedFpsGain: number
    priceTier: string
    affiliateUrl: string
  }[]
}

export function InteractiveCompatibilityCard({ gameSlug, gameTitle }: { gameSlug: string; gameTitle: string }) {
  const { hardware, isProbing } = useHardwareProbe()
  const [verdict, setVerdict] = useState<CompatibilityVerdict | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isProbing) return

    let isMounted = true
    setLoading(true)

    api
      .post(`/hardware/compatibility/${gameSlug}`, {
        cpuId: hardware.selectedCpuId,
        cpuModel: hardware.selectedCpuModel,
        cpuCores: hardware.cpuCores,
        gpuId: hardware.selectedGpuId,
        gpuModel: hardware.selectedGpuModel,
        ramGb: hardware.ramGb,
        targetResolution: hardware.targetResolution,
      })
      .then((res) => {
        if (isMounted) {
          setVerdict(res.data)
          setLoading(false)
        }
      })
      .catch((err) => {
        console.error('Compatibility calculation failed:', err)
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [gameSlug, hardware, isProbing])

  if (loading || !verdict) {
    return (
      <Paper variant="outlined" sx={{ p: 4, borderRadius: 2, textAlign: 'center', my: 2 }}>
        <CircularProgress size={36} sx={{ mb: 2 }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Analyzing System Compatibility & Bottlenecks...
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Comparing your {hardware.selectedGpuModel || 'GPU'} against {gameTitle} spec targets.
        </Typography>
      </Paper>
    )
  }

  const tierColors = {
    ULTRA_ENTHUSIAST: { label: 'Ultra 60+ FPS Ready', color: 'success.main', bg: 'rgba(34, 197, 94, 0.12)' },
    RECOMMENDED_OPTIMAL: { label: 'Optimal 60 FPS Ready', color: 'primary.main', bg: 'rgba(59, 130, 246, 0.12)' },
    MINIMUM_PLAYABLE: { label: 'Playable at Lower Settings', color: 'warning.main', bg: 'rgba(245, 158, 11, 0.12)' },
    UNPLAYABLE: { label: 'Below Minimum Requirements', color: 'error.main', bg: 'rgba(239, 68, 68, 0.12)' },
  }[verdict.tier]

  return (
    <Box sx={{ my: 3 }}>
      {/* Compatibility Verdict Banner */}
      <Paper
        variant="outlined"
        sx={{
          p: 3,
          borderRadius: 2.5,
          borderColor: tierColors.color,
          bgcolor: tierColors.bg,
          mb: 3,
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={7}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <SpeedIcon sx={{ color: tierColors.color, fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 900 }}>
                {tierColors.label}
              </Typography>
            </Stack>

            <Typography variant="body1" sx={{ color: 'text.primary', fontWeight: 500, mb: 1 }}>
              Your system scores <strong>{verdict.overallScore}/100</strong> for {gameTitle} at{' '}
              <strong>{verdict.targetResolution.toUpperCase()}</strong> resolution.
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Chip
                icon={verdict.canRunRecommended ? <CheckCircleIcon /> : <WarningAmberIcon />}
                label={verdict.canRunRecommended ? 'Meets Recommended' : 'Below Recommended'}
                color={verdict.canRunRecommended ? 'success' : 'warning'}
                size="small"
                sx={{ fontWeight: 700 }}
              />
              <Chip
                icon={verdict.canRunMinimum ? <CheckCircleIcon /> : <ErrorOutlineIcon />}
                label={verdict.canRunMinimum ? 'Meets Minimum' : 'Fails Minimum'}
                color={verdict.canRunMinimum ? 'success' : 'error'}
                size="small"
                sx={{ fontWeight: 700 }}
              />
              <Chip
                label={`~${verdict.estimatedFps} Projected FPS`}
                color="primary"
                size="small"
                sx={{ fontWeight: 800 }}
              />
            </Stack>
          </Grid>

          <Grid item xs={12} md={5}>
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                Bottleneck Engine
              </Typography>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ my: 0.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  {verdict.bottleneck.primaryBottleneck === 'BALANCED'
                    ? 'Balanced Match'
                    : `${verdict.bottleneck.primaryBottleneck} Bottleneck: ${verdict.bottleneck.percentage}%`}
                </Typography>
                <Chip
                  label={verdict.bottleneck.primaryBottleneck}
                  size="small"
                  color={verdict.bottleneck.percentage > 25 ? 'error' : verdict.bottleneck.percentage > 12 ? 'warning' : 'success'}
                  sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                />
              </Stack>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, verdict.bottleneck.percentage * 2)}
                color={verdict.bottleneck.percentage > 25 ? 'error' : 'warning'}
                sx={{ height: 6, borderRadius: 3, my: 1 }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.3 }}>
                {verdict.bottleneck.explanation}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Component Clearance Breakdown */}
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
        Hardware Clearance Meter
      </Typography>

      <Grid container spacing={2}>
        {verdict.clearance.map((c) => (
          <Grid item xs={12} sm={6} md={3} key={c.component}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, height: '100%' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  {c.component}
                </Typography>
                <Chip
                  label={c.status}
                  size="small"
                  color={c.status === 'PASS' ? 'success' : c.status === 'MARGINAL' ? 'warning' : 'error'}
                  sx={{ height: 20, fontSize: 10, fontWeight: 800 }}
                />
              </Stack>

              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.25 }} noWrap title={c.userSpec}>
                {c.userSpec}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                Target: {c.requiredSpec}
              </Typography>

              <LinearProgress
                variant="determinate"
                value={c.status === 'PASS' ? 100 : c.status === 'MARGINAL' ? 65 : 30}
                color={c.status === 'PASS' ? 'success' : c.status === 'MARGINAL' ? 'warning' : 'error'}
                sx={{ height: 6, borderRadius: 3 }}
              />
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Contextual Affiliate Upgrade Recommendations */}
      {verdict.upgradeRecommendations.length > 0 && (
        <Box sx={{ mt: 3 }}>
          {verdict.upgradeRecommendations.map((rec, index) => (
            <AffiliateUpgradeCard
              key={index}
              recommendation={rec}
              targetGameTitle={gameTitle}
            />
          ))}
        </Box>
      )}
    </Box>
  )
}
