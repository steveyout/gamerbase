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
import Button from '@mui/material/Button'
import RefreshIcon from '@mui/icons-material/Refresh'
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
  upgradePaths?: {
    limitingFactor: 'GPU' | 'CPU' | 'RAM' | 'VRAM' | 'BALANCED'
    summary: string
    tiers: {
      tier: 'Budget' | 'Sweet Spot' | 'Enthusiast'
      component: 'GPU' | 'CPU' | 'RAM'
      currentModel: string
      suggestedModel: string
      vramGb?: number
      projectedFps: number
      estimatedFpsGain: number
      priceTier: string
      reason: string
      affiliateUrl: string
    }[]
  }
}

export function InteractiveCompatibilityCard({ gameSlug, gameTitle }: { gameSlug: string; gameTitle: string }) {
  const { hardware, isProbing } = useHardwareProbe()
  const [verdict, setVerdict] = useState<CompatibilityVerdict | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [retryNonce, setRetryNonce] = useState(0)

  useEffect(() => {
    if (isProbing) return

    let isMounted = true
    setLoading(true)
    setError(null)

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
          setError(null)
          setLoading(false)
        }
      })
      .catch((err) => {
        console.error('Compatibility calculation failed:', err)
        if (isMounted) {
          setError(err?.response?.data?.error || err?.response?.data?.message || 'Could not analyze system compatibility for this title.')
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [gameSlug, hardware, isProbing, retryNonce])

  if (loading || isProbing) {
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

  if (error || !verdict) {
    return (
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: 'center', my: 2, bgcolor: 'background.paper' }}>
        <WarningAmberIcon sx={{ color: 'warning.main', fontSize: 36, mb: 1 }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          Compatibility Analysis Unavailable
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
          {error || 'Hardware spec comparison could not be calculated for this title at the moment.'}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={() => setRetryNonce((c) => c + 1)}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Retry Analysis
        </Button>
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
                label={`Estimated: ${verdict.estimatedFps} FPS`}
                size="small"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
            </Stack>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.paper' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }}>
                Bottleneck Analysis: {verdict.bottleneck.primaryBottleneck === 'BALANCED' ? 'None Detected' : `${verdict.bottleneck.percentage}% ${verdict.bottleneck.primaryBottleneck} Bottleneck`}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1.5 }}>
                {verdict.bottleneck.explanation}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={Math.max(10, 100 - verdict.bottleneck.percentage)}
                color={verdict.bottleneck.percentage < 15 ? 'success' : verdict.bottleneck.percentage < 30 ? 'warning' : 'error'}
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Paper>
          </Grid>
        </Grid>
      </Paper>

      {/* Component Breakdown */}
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
        Component Breakdown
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

      {/* Cheapest Upgrade Path Advisor (Budget / Sweet Spot / Enthusiast) */}
      {verdict.upgradePaths && verdict.upgradePaths.tiers?.length > 0 ? (
        <Box sx={{ mt: 3.5 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ sm: 'center' }}
            spacing={1}
            sx={{ mb: 1.5 }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 900 }}>
                Upgrade Path Advisor
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {verdict.upgradePaths.summary}
              </Typography>
            </Box>
            <Chip
              label={`Bottleneck: ${verdict.upgradePaths.limitingFactor}`}
              size="small"
              color={verdict.upgradePaths.limitingFactor === 'BALANCED' ? 'success' : 'warning'}
              sx={{ fontWeight: 800, alignSelf: 'flex-start' }}
            />
          </Stack>

          <Grid container spacing={2}>
            {verdict.upgradePaths.tiers.map((tierItem, idx) => (
              <Grid item xs={12} md={4} key={`${tierItem.tier}-${idx}`}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.25,
                    borderRadius: 2.5,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderColor: tierItem.tier === 'Sweet Spot' ? 'primary.main' : 'divider',
                    bgcolor: tierItem.tier === 'Sweet Spot' ? 'rgba(0, 167, 111, 0.05)' : 'background.paper',
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Chip
                      label={tierItem.tier}
                      size="small"
                      color={
                        tierItem.tier === 'Sweet Spot'
                          ? 'primary'
                          : tierItem.tier === 'Budget'
                            ? 'info'
                            : 'secondary'
                      }
                      sx={{ fontWeight: 800, fontSize: 11 }}
                    />
                    <Chip
                      label={`+${tierItem.estimatedFpsGain} FPS`}
                      size="small"
                      color="success"
                      variant="outlined"
                      sx={{ fontWeight: 800, fontSize: 11 }}
                    />
                  </Stack>

                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                    Upgrade {tierItem.component} from {tierItem.currentModel}
                  </Typography>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900, my: 0.5 }}>
                    {tierItem.suggestedModel}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12.5, mb: 1.5 }}>
                    {tierItem.reason}
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mt: 'auto', mb: 1.5 }}>
                    <Chip
                      label={`Est. ${tierItem.projectedFps} FPS`}
                      size="small"
                      sx={{ fontWeight: 800, bgcolor: 'background.neutral' }}
                    />
                    {tierItem.vramGb ? (
                      <Chip label={`${tierItem.vramGb}GB VRAM`} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                    ) : null}
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, ml: 'auto' }}>
                      {tierItem.priceTier}
                    </Typography>
                  </Stack>

                  <Button
                    fullWidth
                    size="small"
                    variant={tierItem.tier === 'Sweet Spot' ? 'contained' : 'outlined'}
                    color="warning"
                    href={tierItem.affiliateUrl}
                    target="_blank"
                    rel="noopener sponsored"
                    sx={{ fontWeight: 800, textTransform: 'none', minHeight: 36 }}
                  >
                    Check {tierItem.component} Deals
                  </Button>
                </Paper>
              </Grid>
            ))}
          </Grid>
          <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled', mt: 1 }}>
            Affiliate links • Supports GamerBase at zero extra cost
          </Typography>
        </Box>
      ) : verdict.upgradeRecommendations.length > 0 ? (
        <Box sx={{ mt: 3 }}>
          {verdict.upgradeRecommendations.map((rec, index) => (
            <AffiliateUpgradeCard
              key={index}
              recommendation={rec}
              targetGameTitle={gameTitle}
            />
          ))}
        </Box>
      ) : null}
    </Box>
  )
}
