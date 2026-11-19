'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import HistoryIcon from '@mui/icons-material/History'

import { api } from 'src/utils/api'
import { useAuthContext } from 'src/auth/hooks'
import { getGamePlatformInfo } from 'src/utils/game-platform'
import { toast } from 'src/components/snackbar'

interface Props {
  game: any
}

export function PortHealthTimeline({ game }: Props) {
  const { authenticated } = useAuthContext() as { authenticated: boolean }
  const [subscribed, setSubscribed] = useState(false)
  const [toggling, setToggling] = useState(false)

  const platformInfo = getGamePlatformInfo(game)
  const portHealth = game?.intel?.portHealth
  const slug = String(game?.slug || '').toLowerCase()

  useEffect(() => {
    if (!authenticated || !slug || !platformInfo.isPc) return
    api
      .get('/user/port-alerts')
      .then((res) => {
        const list = Array.isArray(res.data?.slugs) ? res.data.slugs : []
        setSubscribed(list.includes(slug))
      })
      .catch(() => {})
  }, [authenticated, slug, platformInfo.isPc])

  if (!platformInfo.isPc) return null

  const handleToggleAlert = async () => {
    if (!authenticated) {
      toast.info('Please sign in to enable PC patch & performance alerts.')
      return
    }
    try {
      setToggling(true)
      const res = await api.post(`/user/port-alerts/${encodeURIComponent(slug)}`)
      const next = Boolean(res.data?.subscribed)
      setSubscribed(next)
      toast.success(
        next
          ? `Alerts enabled for ${game.title} PC optimization patches.`
          : `Alerts disabled for ${game.title}.`
      )
    } catch {
      toast.error('Failed to update alert subscription.')
    } finally {
      setToggling(false)
    }
  }

  const verdictColor: 'success' | 'primary' | 'warning' | 'error' =
    portHealth?.verdict?.includes('Buy Now')
      ? 'success'
      : portHealth?.verdict?.includes('Patched')
        ? 'primary'
        : portHealth?.verdict?.includes('Mixed')
          ? 'warning'
          : 'error'

  const scoreDelta = portHealth ? portHealth.currentScore - portHealth.launchScore : 0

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
        alignItems={{ sm: 'flex-start' }}
        spacing={2}
        sx={{ mb: portHealth ? 3 : 1 }}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
            <Chip
              icon={<HistoryIcon sx={{ fontSize: '15px !important' }} />}
              label="PC PORT HEALTH & PATCH TIMELINE"
              color="info"
              size="small"
              sx={{ fontWeight: 800, fontSize: 11 }}
            />
            {portHealth && (
              <Chip
                label={portHealth.verdict}
                color={verdictColor}
                size="small"
                sx={{ fontWeight: 800 }}
              />
            )}
          </Stack>

          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            {portHealth
              ? `Launch State vs. Current Patched State`
              : `${game.title} PC Optimization Watch`}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 740, mt: 0.5 }}>
            {portHealth
              ? portHealth.summary
              : `No curated post-launch patch timeline has been logged for ${game.title} yet. Turn on alerts below to receive notifications when verified performance patches or publisher DRM updates ship.`}
          </Typography>
        </Box>

        <Box sx={{ flexShrink: 0 }}>
          {authenticated ? (
            <Button
              type="button"
              size="small"
              variant={subscribed ? 'contained' : 'outlined'}
              color={subscribed ? 'success' : 'primary'}
              disabled={toggling}
              onClick={handleToggleAlert}
              startIcon={subscribed ? <NotificationsActiveIcon /> : <NotificationsNoneIcon />}
              sx={{ fontWeight: 800, textTransform: 'none', minHeight: 38, whiteSpace: 'nowrap' }}
            >
              {subscribed ? 'Performance Alerts Active' : 'Alert me when PC performance improves'}
            </Button>
          ) : (
            <Button
              component={Link}
              href="/auth/sign-in"
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<NotificationsNoneIcon />}
              sx={{ fontWeight: 800, textTransform: 'none', minHeight: 38, whiteSpace: 'nowrap' }}
            >
              Sign in for PC Patch Alerts
            </Button>
          )}
        </Box>
      </Stack>

      {portHealth && (
        <>
          {/* Launch vs Current Score Progress */}
          <Paper
            variant="outlined"
            sx={{ p: 2.25, borderRadius: 2, bgcolor: 'background.neutral', mb: 3 }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'center' }}>
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                    Launch Day Score
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 800 }}>
                    {portHealth.launchScore} / 100
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={portHealth.launchScore}
                  color={portHealth.launchScore >= 80 ? 'success' : portHealth.launchScore >= 65 ? 'warning' : 'error'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Chip
                icon={<TrendingUpIcon />}
                label={scoreDelta >= 0 ? `+${scoreDelta} pts via patches` : `${scoreDelta} pts`}
                color={scoreDelta > 0 ? 'success' : 'default'}
                size="small"
                sx={{ fontWeight: 800 }}
              />

              <Box sx={{ flex: 1 }}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                    Current Patched Score
                  </Typography>
                  <Typography variant="caption" sx={{ fontWeight: 900, color: 'success.main' }}>
                    {portHealth.currentScore} / 100
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={portHealth.currentScore}
                  color={portHealth.currentScore >= 85 ? 'success' : portHealth.currentScore >= 70 ? 'primary' : 'warning'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </Stack>
          </Paper>

          {/* Patch Timeline Events */}
          <Stack spacing={1.5}>
            {portHealth.patches?.map((patch: any, idx: number) => (
              <Paper
                key={`${patch.version}-${idx}`}
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  borderLeft: '4px solid',
                  borderLeftColor:
                    patch.impact === 'improved'
                      ? 'success.main'
                      : patch.impact === 'drm_update'
                        ? 'info.main'
                        : patch.impact === 'mixed'
                          ? 'warning.main'
                          : 'primary.main',
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 0.5 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip label={patch.version} size="small" variant="outlined" sx={{ fontWeight: 800, fontSize: 11 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      {patch.headline}
                    </Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                    {patch.date}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {patch.details}
                </Typography>
              </Paper>
            ))}
          </Stack>
        </>
      )}
    </Paper>
  )
}
