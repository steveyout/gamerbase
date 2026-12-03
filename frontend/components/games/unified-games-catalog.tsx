'use client'

import { GameWatchlistButton } from 'src/components/imdb/game-watchlist-button'
import { RecommendedGamesSection } from 'src/components/games/recommended-games-section'
import { getGamePlatformInfo, formatCrackBadge } from 'src/utils/game-platform'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import ButtonGroup from '@mui/material/ButtonGroup'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Rating from '@mui/material/Rating'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Skeleton from '@mui/material/Skeleton'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Tooltip from '@mui/material/Tooltip'
import ViewModuleIcon from '@mui/icons-material/ViewModule'
import ViewListIcon from '@mui/icons-material/ViewList'
import SpeedIcon from '@mui/icons-material/Speed'
import SecurityIcon from '@mui/icons-material/Security'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import LockIcon from '@mui/icons-material/Lock'
import AddIcon from '@mui/icons-material/Add'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import MemoryIcon from '@mui/icons-material/Memory'
import BoltIcon from '@mui/icons-material/Bolt'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

import { io } from 'socket.io-client'
import { api } from 'src/utils/api'
import { getSafeGameCover } from 'src/utils/game-image'
import { playNotificationSound } from 'src/utils/notification-sound'
import { useAuthContext } from 'src/auth/hooks'
import { useHardwareProbe } from 'src/hooks/use-hardware-probe'
import { estimateGameForRig } from 'src/utils/rig-compatibility'
import { GameLookupAutocomplete } from 'src/components/games/game-lookup-autocomplete'
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar'
import { AnimatedCounter } from 'src/components/animate/animated-counter'

export type CatalogStatusFilter =
  | 'all'
  | 'cracked'
  | 'uncracked'
  | 'drm_free'
  | 'deck_verified'
  | 'stutter_free'
  | 'vram_safe'
  | 'steamos_ready'
  | 'anticheat_blocked'

interface UnifiedGamesCatalogProps {
  initialGames?: any[]
  initialMeta?: any
  initialStatus?: CatalogStatusFilter
  initialView?: 'grid' | 'table'
  trackerMode?: boolean
  initialPlatformStats?: {
    totalGames?: number
    crackedCount?: number
    uncrackedCount?: number
    drmFreeCount?: number
  }
}

const PAGE_SIZE = 24

export function UnifiedGamesCatalog({
  initialGames = [],
  initialMeta = null,
  initialStatus = 'all',
  initialView = 'grid',
  trackerMode = false,
  initialPlatformStats,
}: UnifiedGamesCatalogProps) {
  const searchParams = useSearchParams()
  const urlStatus = (searchParams.get('status') as any) || initialStatus
  const urlView = (searchParams.get('view') as any) || initialView

  const [games, setGames] = useState<any[]>(initialGames)
  const [page, setPage] = useState<number>(1)
  const [hasMore, setHasMore] = useState<boolean>(
    initialMeta ? initialMeta.currentPage < initialMeta.lastPage : true
  )
  const [loading, setLoading] = useState<boolean>(initialGames.length === 0)
  const [loadingMore, setLoadingMore] = useState<boolean>(false)
  const [statusFilter, setStatusFilter] = useState<CatalogStatusFilter>(urlStatus)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>(urlView)
  const [genreFilter, setGenreFilter] = useState<string>('All')
  const initialGameParam = searchParams.get('game') || searchParams.get('q') || ''
  const [searchQuery, setSearchQuery] = useState<string>(initialGameParam.replace(/-/g, ' '))
  const [sortBy, setSortBy] = useState<string>('rating')
  const [canRun60Only, setCanRun60Only] = useState<boolean>(false)
  const [liveNotice, setLiveNotice] = useState<string>('')
  const { hardware, openRigModal } = useHardwareProbe()

  // Platform metrics counting
  const [queryTotal, setQueryTotal] = useState<number | null>(null)
  const [statsLoading, setStatsLoading] = useState<boolean>(!initialPlatformStats)
  const [platformStats, setPlatformStats] = useState({
    totalGames: initialPlatformStats?.totalGames || (initialStatus === 'all' && initialMeta?.total ? initialMeta.total : 0),
    crackedCount: initialPlatformStats?.crackedCount || 0,
    uncrackedCount: initialPlatformStats?.uncrackedCount || 0,
    drmFreeCount: initialPlatformStats?.drmFreeCount || 0,
  })

  // Submit crack modal state
  const { authenticated } = useAuthContext()
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [crackForm, setCrackForm] = useState({
    gameTitle: '',
    proposedStatus: 'cracked',
    drmProtection: 'Denuvo v18',
    sceneGroup: '',
    crackDate: '',
    proofUrl: '',
    notes: '',
  })

  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const tableContainerRef = useRef<HTMLDivElement | null>(null)
  const isFirstRender = useRef(true)

  // 1. Fetch exact platform-wide totals from /platform-stats
  const loadPlatformStats = useCallback(async () => {
    try {
      const res = await api.get('/platform-stats')
      if (res.data) {
        setPlatformStats({
          totalGames: Number(res.data.totalGames || 0),
          crackedCount: Number(res.data.crackedCount || res.data.totalCracks || 0),
          uncrackedCount: Number(res.data.uncrackedCount || 0),
          drmFreeCount: Number(res.data.drmFreeCount || 0),
        })
      }
    } catch {
      // keep fallback
    } finally {
      setStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPlatformStats()
  }, [loadPlatformStats])

  // 2. Server-side Query Function: pulls page by page with full query/filter/sort
  const fetchGamesPage = useCallback(
    async (targetPage: number, isAppend: boolean = false) => {
      try {
        if (isAppend) {
          setLoadingMore(true)
        } else {
          setLoading(true)
        }

        const params = new URLSearchParams()
        params.set('page', String(targetPage))
        params.set('limit', String(PAGE_SIZE))
        if (searchQuery.trim()) {
          params.set('q', searchQuery.trim())
        }
        if (statusFilter && statusFilter !== 'all') {
          params.set('status', statusFilter)
        }
        if (genreFilter && genreFilter !== 'All') {
          params.set('genre', genreFilter)
        }
        if (sortBy) {
          params.set('sortBy', sortBy)
        }

        const res = await api.get(`/games?${params.toString()}`)
        const items = res.data?.data || (Array.isArray(res.data) ? res.data : [])
        const meta = res.data?.meta || null

        if (isAppend) {
          setGames((prev) => {
            const seen = new Set(prev.map((g) => (g.slug || '').toLowerCase()))
            const fresh = items.filter((it: any) => !seen.has((it.slug || '').toLowerCase()))
            return [...prev, ...fresh]
          })
        } else {
          setGames(items)
        }

        if (meta) {
          setHasMore(targetPage < meta.lastPage)
          if (searchQuery.trim() || (statusFilter && statusFilter !== 'all') || genreFilter !== 'All') {
            setQueryTotal(meta.total)
          } else {
            setQueryTotal(null)
            setPlatformStats((prev) => ({
              ...prev,
              totalGames: meta.total,
            }))
          }
        } else {
          setHasMore(items.length >= PAGE_SIZE)
        }
      } catch (err) {
        console.error('Failed to query games:', err)
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [searchQuery, statusFilter, genreFilter, sortBy]
  )

  // 3. Trigger server-side query when filters change (with debounced search)
  useEffect(() => {
    // If it's the very first render and we already have SSR initialGames, skip query 1
    if (
      isFirstRender.current &&
      initialGames.length > 0 &&
      !searchQuery.trim() &&
      statusFilter === initialStatus &&
      genreFilter === 'All' &&
      sortBy === 'rating'
    ) {
      isFirstRender.current = false
      return
    }
    isFirstRender.current = false

    const timer = setTimeout(() => {
      setPage(1)
      fetchGamesPage(1, false)
    }, 320)

    return () => clearTimeout(timer)
  }, [searchQuery, statusFilter, genreFilter, sortBy, fetchGamesPage])

  // 4. Lazy loading: IntersectionObserver triggers next page fetch as user scrolls
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading && !loadingMore) {
          setPage((prevPage) => {
            const nextPage = prevPage + 1
            fetchGamesPage(nextPage, true)
            return nextPage
          })
        }
      },
      { threshold: 0.1, rootMargin: '300px' }
    )

    const currentRef = loadMoreRef.current
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [hasMore, loading, loadingMore, fetchGamesPage])

  // 5. Real-time WebSockets synchronization
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333'
    const socket = io(socketUrl, { transports: ['websocket'] })

    socket.on('crack_status_updated', (updatedCrack) => {
      setGames((prev) =>
        prev.map((g) => {
          if (g.slug === updatedCrack.slug || g.title?.toLowerCase() === updatedCrack.gameTitle?.toLowerCase()) {
            return {
              ...g,
              crack: {
                ...(g.crack || {}),
                ...updatedCrack,
              },
            }
          }
          return g
        })
      )
      loadPlatformStats()
      playNotificationSound('crack')
      setLiveNotice(`🔔 Live DRM Update: "${updatedCrack.gameTitle}" status changed to ${updatedCrack.status?.toUpperCase()}!`)
      setTimeout(() => setLiveNotice(''), 5000)
    })

    return () => {
      socket.disconnect()
    }
  }, [loadPlatformStats])

  // Metrics calculations
  const metrics = useMemo(() => {
    const total = platformStats.totalGames || 0
    const cracked = platformStats.crackedCount || games.filter((g) => g.crack?.status === 'cracked').length
    const uncracked = platformStats.uncrackedCount || games.filter((g) => g.crack?.status === 'uncracked').length
    const drmFree = platformStats.drmFreeCount || games.filter((g) => g.crack?.status === 'drm_free').length
    const deckVerified = games.filter((g) => g.intel?.handheldIndex?.steamDeckStatus === 'Verified').length
    const stutterFree = games.filter((g) => g.intel?.shaderRadar?.status === 'Pre-cached (Smooth)').length
    const vramSafe = games.filter((g) => g.intel?.vramIndex?.safety8gb === 'Safe').length
    return { total, cracked, uncracked, drmFree, deckVerified, stutterFree, vramSafe }
  }, [games, platformStats])

  const displayedGames = useMemo(() => {
    if (!canRun60Only) return games
    return games.filter((g) => {
      const est = estimateGameForRig(g, hardware)
      return Boolean(est?.canRun60)
    })
  }, [games, canRun60Only, hardware])

  // Submit crack report handler
  const handleSubmitCrack = async () => {
    if (!crackForm.gameTitle.trim()) {
      setSubmitError('Game title is required')
      return
    }

    setSubmitting(true)
    setSubmitError('')

    try {
      await api.post('/user/crack-submissions', {
        gameTitle: crackForm.gameTitle.trim(),
        proposedStatus: crackForm.proposedStatus,
        drmProtection: crackForm.drmProtection.trim() || undefined,
        sceneGroup: crackForm.sceneGroup.trim() || undefined,
        crackDate: crackForm.crackDate || undefined,
        proofUrl: crackForm.proofUrl.trim() || undefined,
        notes: crackForm.notes.trim() || undefined,
      })

      setSubmitModalOpen(false)
      setCrackForm({
        gameTitle: '',
        proposedStatus: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: '',
        crackDate: '',
        proofUrl: '',
        notes: '',
      })
      setLiveNotice('Crack status report received! Community peer-review pending.')
      setTimeout(() => setLiveNotice(''), 6000)
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          err.message ||
          'Failed to submit DRM report'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const genres = useMemo(() => {
    const set = new Set<string>()
    games.forEach((g) => {
      if (g.genre) {
        g.genre.split(/[\/,]/).forEach((part: string) => {
          const trimmed = part.trim()
          if (trimmed.length > 0) set.add(trimmed)
        })
      }
    })
    return ['All', ...Array.from(set).sort()]
  }, [games])

  return (
    <Box sx={{ width: '100%', pb: 8 }}>
      {/* 1. Header Banner & Instant Hardware Probe */}
      <Box
        sx={{
          bgcolor: 'background.neutral',
          pt: { xs: 4, md: 6 },
          pb: { xs: 4, md: 5 },
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="xl">
          <Stack spacing={2} sx={{ mb: 4, textAlign: 'center' }}>
            <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
              <SportsEsportsIcon color="primary" />
              <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: 1.2, color: 'primary.main' }}>
                {trackerMode ? 'Live Scene & DRM Telemetry' : 'PC Game Catalog & Crack Tracker'}
              </Typography>
            </Stack>

            <Typography variant="h3" component="h1" sx={{ fontWeight: 700 }}>
              {trackerMode
                ? 'PC Game Crack Status & DRM Tracker'
                : 'PC Games, Crack Status & Performance Database'}
            </Typography>

            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 780, mx: 'auto' }}>
              {trackerMode
                ? 'Track verified scene release groups, bypass dates, days-to-crack protection windows, Denuvo active status, and SteamOS / handheld compatibility.'
                : 'Check crack status, scene release groups, DRM & anti-cheat layers, system requirements, and Steam Deck compatibility.'}
            </Typography>

            {/* Quick action buttons */}
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ pt: 1 }} flexWrap="wrap">
              <Button
                variant="contained"
                startIcon={<SpeedIcon />}
                component={Link}
                href="/can-i-run-it"
                sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                Can I Run It?
              </Button>

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => {
                  if (!authenticated) {
                    window.location.href = '/auth/sign-in'
                    return
                  }
                  setSubmitModalOpen(true)
                }}
                sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                Submit Crack / DRM Update (+50 Rep)
              </Button>
            </Stack>
          </Stack>

          {/* Instant Hardware Probe Bar */}
          <HardwareProbeBar />

          {/* Live Notification Alert */}
          {liveNotice && (
            <Alert
              severity="info"
              sx={{
                mt: 3,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'primary.main',
                color: 'text.primary',
                fontWeight: 600,
              }}
            >
              {liveNotice}
            </Alert>
          )}

          {/* 2. Platform Summary Metrics Cards */}
          <Grid container spacing={2} sx={{ mt: 3 }}>
            <Grid item xs={6} sm={3}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  textAlign: 'center',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', fontVariantNumeric: 'tabular-nums' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={68} height={42} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(metrics.total || 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Games
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={6} sm={3}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  textAlign: 'center',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main', fontVariantNumeric: 'tabular-nums' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={68} height={42} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(metrics.cracked || 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                  Cracked (Bypassed)
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={6} sm={3}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  textAlign: 'center',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'error.main', fontVariantNumeric: 'tabular-nums' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={68} height={42} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(metrics.uncracked || 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                  Uncracked (Active DRM)
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={6} sm={3}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 2,
                  textAlign: 'center',
                  bgcolor: 'background.paper',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main', fontVariantNumeric: 'tabular-nums' }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={68} height={42} sx={{ mx: 'auto' }} />
                  ) : (
                    <AnimatedCounter value={Number(metrics.drmFree || 0)} />
                  )}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'uppercase' }}>
                  DRM-Free Builds
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {trackerMode && (
            <Alert
              severity="info"
              sx={{
                mt: 2.5,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                color: 'text.secondary',
                fontSize: 13,
              }}
            >
              <strong>Informational Only:</strong> GamerBase does not host, distribute, or promote any download links, crack files, or copyrighted software. All DRM and release entries are strictly for informational tracking.
            </Alert>
          )}

          {/* Secondary Intelligence Badges Row */}
          <Stack
            direction="row"
            spacing={1.5}
            justifyContent="center"
            flexWrap="wrap"
            useFlexGap
            sx={{ mt: 2.5 }}
          >
            <Chip
              icon={<LockOpenIcon />}
              label={`Cracked (${metrics.cracked})`}
              variant={statusFilter === 'cracked' ? 'filled' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'cracked' ? 'all' : 'cracked')}
              color={statusFilter === 'cracked' ? 'success' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
            <Chip
              icon={<LockIcon />}
              label={`Uncracked (${metrics.uncracked})`}
              variant={statusFilter === 'uncracked' ? 'filled' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'uncracked' ? 'all' : 'uncracked')}
              color={statusFilter === 'uncracked' ? 'error' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
            <Chip
              icon={<CheckCircleIcon />}
              label={`DRM-Free (${metrics.drmFree})`}
              variant={statusFilter === 'drm_free' ? 'filled' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'drm_free' ? 'all' : 'drm_free')}
              color={statusFilter === 'drm_free' ? 'info' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
            <Chip
              icon={<SpeedIcon />}
              label={
                hardware.selectedGpuModel
                  ? `Only Games My PC Can Run (60+ FPS • ${hardware.targetResolution.toUpperCase()})`
                  : 'Only Games My PC Can Run (60+ FPS)'
              }
              variant={canRun60Only ? 'filled' : 'outlined'}
              size="small"
              onClick={() => {
                if (!hardware.selectedGpuModel && !canRun60Only) {
                  openRigModal()
                  return
                }
                setCanRun60Only((prev) => !prev)
              }}
              color={canRun60Only ? 'success' : 'default'}
              sx={{ fontWeight: 800, cursor: 'pointer' }}
            />
            <Chip
              icon={<MemoryIcon />}
              label={`Steam Deck Verified: ${metrics.deckVerified}`}
              variant="outlined"
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'deck_verified' ? 'all' : 'deck_verified')}
              color={statusFilter === 'deck_verified' ? 'primary' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
            <Chip
              icon={<SecurityIcon />}
              label="SteamOS / Linux Ready"
              variant={statusFilter === 'steamos_ready' ? 'filled' : 'outlined'}
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'steamos_ready' ? 'all' : 'steamos_ready')}
              color={statusFilter === 'steamos_ready' ? 'info' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
            <Chip
              icon={<BoltIcon />}
              label={`Shader Pre-Cached: ${metrics.stutterFree}`}
              variant="outlined"
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'stutter_free' ? 'all' : 'stutter_free')}
              color={statusFilter === 'stutter_free' ? 'primary' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
            <Chip
              icon={<CheckCircleIcon />}
              label={`8GB VRAM Safe: ${metrics.vramSafe}`}
              variant="outlined"
              size="small"
              onClick={() => setStatusFilter(statusFilter === 'vram_safe' ? 'all' : 'vram_safe')}
              color={statusFilter === 'vram_safe' ? 'primary' : 'default'}
              sx={{ fontWeight: 700, cursor: 'pointer' }}
            />
          </Stack>
        </Container>
      </Box>

      {/* 3. Controls & Filter Bar */}
      <Container maxWidth="xl" sx={{ mt: 4 }}>
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            borderRadius: 2.5,
            bgcolor: 'background.paper',
            borderColor: 'divider',
          }}
        >
          <Grid container spacing={2} alignItems="center">
            {/* Search Input */}
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search games, DRM layer, or scene group (RUNE, EMPRESS)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </Grid>

            {/* Status Filter */}
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                fullWidth
                size="small"
                label="Crack Status & Compatibility"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as CatalogStatusFilter)}
              >
                <MenuItem value="all">All Releases</MenuItem>
                <MenuItem value="cracked">Cracked (Scene Bypassed)</MenuItem>
                <MenuItem value="uncracked">Uncracked (Active Denuvo / DRM)</MenuItem>
                <MenuItem value="drm_free">DRM-Free (GOG / Native)</MenuItem>
                <MenuItem value="deck_verified">Steam Deck Verified</MenuItem>
                <MenuItem value="steamos_ready">SteamOS / Linux Ready</MenuItem>
                <MenuItem value="anticheat_blocked">Blocked by Kernel Anti-Cheat</MenuItem>
                <MenuItem value="stutter_free">Low Shader Stutter</MenuItem>
                <MenuItem value="vram_safe">8GB VRAM Safe</MenuItem>
              </TextField>
            </Grid>

            {/* Genre Filter */}
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Genre"
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
              >
                {genres.map((g) => (
                  <MenuItem key={g} value={g}>
                    {g}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Sort Order */}
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                size="small"
                label="Sort By"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="rating">Top Rated</MenuItem>
                <MenuItem value="crackDate">Recent Cracks</MenuItem>
                <MenuItem value="releaseDate">Release Date</MenuItem>
                <MenuItem value="title">Title (A-Z)</MenuItem>
              </TextField>
            </Grid>

            {/* View Mode Toggle */}
            <Grid item xs={12} sm={12} md={1} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <ButtonGroup size="small" variant="outlined">
                <Button
                  variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                  onClick={() => setViewMode('grid')}
                >
                  <ViewModuleIcon fontSize="small" />
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'contained' : 'outlined'}
                  onClick={() => setViewMode('table')}
                >
                  <ViewListIcon fontSize="small" />
                </Button>
              </ButtonGroup>
            </Grid>
          </Grid>
        </Paper>

        {/* Results Count */}
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2, mb: 3 }}>
          Showing <strong>{displayedGames.length}</strong> of <strong>{games.length}</strong> loaded items • Platform Total: <strong>{queryTotal ?? metrics.total}</strong>
        </Typography>

        {!trackerMode && !searchQuery.trim() && statusFilter === 'all' && genreFilter === 'All' && (
          <RecommendedGamesSection compact />
        )}

        {/* 4. Games Display: Grid vs Table with Skeleton Loading States */}
        {loading ? (
          /* Initial Skeleton Loading Screen */
          viewMode === 'grid' ? (
            <Grid container spacing={{ xs: 1.5, sm: 2.5, md: 3 }}>
              {Array.from({ length: 8 }).map((_, idx) => (
                <Grid item xs={6} sm={6} md={4} lg={3} key={`skel-card-${idx}`}>
                  <Card variant="outlined" sx={{ borderRadius: 2.5, borderColor: 'divider', overflow: 'hidden' }}>
                    <Skeleton variant="rectangular" sx={{ width: '100%', height: 'auto', aspectRatio: { xs: '4 / 3', sm: '16 / 10' } }} animation="wave" />
                    <CardContent sx={{ p: { xs: 1.25, sm: 2 }, '&:last-child': { pb: { xs: 1.25, sm: 2 } } }}>
                      <Skeleton variant="text" width="40%" height={16} />
                      <Skeleton variant="text" width="80%" height={26} sx={{ my: 1 }} />
                      <Skeleton variant="text" width="60%" height={20} />
                      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                        <Skeleton variant="rounded" width="75%" height={32} />
                        <Skeleton variant="rounded" width="25%" height={32} />
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : (
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2.5, borderColor: 'divider' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'background.neutral' }}>
                    <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Crack Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>DRM / Protection</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Scene Group</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Crack Date &amp; Window</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>SteamOS / Deck</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <TableRow key={`skel-row-${idx}`}>
                      <TableCell><Skeleton variant="text" width={180} height={28} /></TableCell>
                      <TableCell><Skeleton variant="rounded" width={85} height={24} /></TableCell>
                      <TableCell><Skeleton variant="text" width={110} height={24} /></TableCell>
                      <TableCell><Skeleton variant="text" width={75} height={24} /></TableCell>
                      <TableCell><Skeleton variant="text" width={105} height={24} /></TableCell>
                      <TableCell><Skeleton variant="rounded" width={105} height={24} /></TableCell>
                      <TableCell align="right"><Skeleton variant="rounded" width={150} height={30} sx={{ ml: 'auto' }} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )
        ) : displayedGames.length === 0 ? (
          <Paper
            variant="outlined"
            sx={{
              p: 6,
              textAlign: 'center',
              borderRadius: 3,
              borderColor: 'divider',
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              No games found matching your filters
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
              {canRun60Only
                ? 'None of the currently loaded titles meet 60+ FPS for your configured PC profile. Clear the 60+ FPS filter, adjust your My PC profile, or load more games.'
                : 'Try searching for a different game, clearing your DRM filter, or search via IGDB live sync.'}
            </Typography>
            <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap" useFlexGap>
              <Button
                variant="outlined"
                onClick={() => {
                  setStatusFilter('all')
                  setGenreFilter('All')
                  setSearchQuery('')
                  setCanRun60Only(false)
                }}
              >
                Reset All Filters
              </Button>
              {canRun60Only && hasMore && (
                <Button
                  variant="contained"
                  onClick={() => {
                    const nextPage = page + 1
                    setPage(nextPage)
                    fetchGamesPage(nextPage, true)
                  }}
                >
                  Load More Games
                </Button>
              )}
            </Stack>
          </Paper>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <>
            <Grid container spacing={{ xs: 1.5, sm: 2.5, md: 3 }}>
              {displayedGames.map((game) => {
                const crack = game.crack
                const intel = game.intel || {}
                const platformInfo = getGamePlatformInfo(game)
                const crackBadge = formatCrackBadge(crack, game.releaseDate)
                const isCrackedOrFree = crackBadge.status === 'cracked' || crackBadge.status === 'drm_free'
                const isProtected = crackBadge.status === 'uncracked' || crackBadge.status === 'unreleased'
                const rigEst = estimateGameForRig(game, hardware)

                return (
                  <Grid item xs={6} sm={6} md={4} lg={3} key={game.slug}>
                    <Card
                      component="article"
                      variant="outlined"
                      sx={{
                        containerType: 'inline-size',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRadius: 2.5,
                        borderColor: 'divider',
                        transition: 'all 0.25s',
                        bgcolor: 'background.paper',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
                          borderColor: 'primary.main',
                        },
                      }}
                    >
                      <Box sx={{ position: 'relative' }}>
                        <Link href={`/games/${game.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
                          <CardMedia
                            component="img"
                            image={getSafeGameCover(game.coverUrl, game.slug || game.title)}
                            alt={game.title}
                            sx={{
                              width: '100%',
                              aspectRatio: { xs: '4 / 3', sm: '16 / 10' },
                              objectFit: 'cover',
                              display: 'block',
                              cursor: 'pointer',
                              transition: 'opacity 0.2s',
                              '&:hover': { opacity: 0.9 },
                            }}
                          />
                        </Link>

                        {/* Gamerbase Ribbon Watchlist Bookmark */}
                        <GameWatchlistButton
                          gameSlug={game.slug}
                          gameTitle={game.title}
                          variant="ribbon"
                        />

                        {/* Crack / Platform Status Chip overlay on Top Right */}
                        <Chip
                          size="small"
                          icon={
                            !platformInfo.isPc ? (
                              <SportsEsportsIcon />
                            ) : crackBadge.status === 'cracked' ? (
                              <LockOpenIcon />
                            ) : isProtected ? (
                              <LockIcon />
                            ) : (
                              <CheckCircleIcon />
                            )
                          }
                          label={platformInfo.isPc ? crackBadge.shortLabel : platformInfo.platformLabel}
                          color={platformInfo.isPc ? crackBadge.color : 'default'}
                          sx={{
                            position: 'absolute',
                            top: { xs: 8, sm: 10 },
                            right: { xs: 8, sm: 10 },
                            zIndex: 2,
                            fontWeight: 800,
                            fontSize: { xs: 10, sm: 11 },
                            height: { xs: 22, sm: 24 },
                            backdropFilter: 'blur(8px)',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                          }}
                        />

                        {/* IGDB Live Sync Tag */}
                        {game.isIgdbLive && (
                          <Chip
                            size="small"
                            label="IGDB Synced"
                            sx={{
                              position: 'absolute',
                              bottom: 10,
                              left: 10,
                              fontWeight: 600,
                              fontSize: 11,
                              bgcolor: 'rgba(20, 26, 33, 0.85)',
                              color: '#5BE49B',
                              border: '1px solid rgba(0, 167, 111, 0.6)',
                              backdropFilter: 'blur(8px)',
                            }}
                          />
                        )}
                      </Box>

                      <CardContent
                        sx={{
                          flexGrow: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          p: { xs: 1.25, sm: 2 },
                          '&:last-child': { pb: { xs: 1.25, sm: 2 } },
                        }}
                      >
                        <Typography
                          variant="caption"
                          noWrap
                          sx={{ color: 'text.secondary', fontWeight: 600, fontSize: { xs: 10, sm: 11 } }}
                        >
                          {game.genre || 'PC Action / RPG'}
                        </Typography>

                        <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 800,
                              fontSize: { xs: 13.5, sm: 16 },
                              lineHeight: 1.3,
                              my: 0.5,
                              cursor: 'pointer',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              minHeight: { xs: '2.6em', sm: 'auto' },
                              '&:hover': { color: 'primary.main' },
                            }}
                          >
                            {game.title}
                          </Typography>
                        </Link>

                        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: { xs: 1, sm: 1.5 } }}>
                          <Rating
                            value={(Number(game.userRating) || 8) / 2}
                            precision={0.5}
                            size="small"
                            readOnly
                            sx={{ '& .MuiRating-icon': { fontSize: { xs: 13, sm: 18 } } }}
                          />
                          <Typography variant="caption" sx={{ fontWeight: 700, fontSize: { xs: 10.5, sm: 12 }, color: 'text.secondary' }}>
                            {Number(game.userRating || 8).toFixed(1)}
                          </Typography>
                        </Stack>

                        {/* Technical Intelligence Chips */}
                        {platformInfo.isPc ? (
                          <Stack spacing={0.5} sx={{ mt: 'auto', pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                            {rigEst && (
                              <Chip
                                size="small"
                                color={rigEst.badgeColor}
                                variant="outlined"
                                label={`Your PC: ${rigEst.badgeLabel}`}
                                sx={{ fontWeight: 800, fontSize: { xs: 10, sm: 11 }, height: { xs: 20, sm: 22 }, alignSelf: 'flex-start', mb: 0.25 }}
                              />
                            )}
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: { xs: 10.5, sm: 12 }, display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                              <span>Protection:</span>
                              <Box
                                component="strong"
                                noWrap
                                sx={{ color: isProtected ? '#FF5630' : '#10B981', textAlign: 'right', maxWidth: '62%' }}
                              >
                                {crackBadge.drmProtection}
                              </Box>
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.secondary',
                                fontSize: { xs: 10.5, sm: 12 },
                                display: { xs: trackerMode ? 'flex' : 'none', sm: 'flex' },
                                justifyContent: 'space-between',
                                gap: 1,
                              }}
                            >
                              <span>Scene Group:</span>
                              <Box
                                component="strong"
                                noWrap
                                sx={{ color: isCrackedOrFree ? '#5BE49B' : undefined, maxWidth: '58%' }}
                              >
                                {crackBadge.sceneGroup || (crackBadge.status === 'drm_free' ? 'GOG / Native' : 'None')}
                              </Box>
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.secondary',
                                fontSize: { xs: 10.5, sm: 12 },
                                display: { xs: trackerMode ? 'flex' : 'none', sm: 'flex' },
                                justifyContent: 'space-between',
                                gap: 1,
                              }}
                            >
                              <span>Window:</span>
                              <Box component="strong" noWrap sx={{ maxWidth: '62%' }}>
                                {crackBadge.protectionWindowLabel}
                              </Box>
                            </Typography>

                            {intel.handheldIndex?.steamDeckStatus && (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: 'text.secondary',
                                  fontSize: { xs: 10.5, sm: 12 },
                                  display: { xs: 'none', sm: 'flex' },
                                  justifyContent: 'space-between',
                                }}
                              >
                                <span>Deck Status:</span>
                                <strong>{intel.handheldIndex.steamDeckStatus}</strong>
                              </Typography>
                            )}
                          </Stack>
                        ) : (
                          <Stack spacing={0.5} sx={{ mt: 'auto', pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: { xs: 10.5, sm: 12 }, display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                              <span>Platform:</span>
                              <Box component="strong" noWrap sx={{ maxWidth: '62%' }}>{platformInfo.primaryPlatform}</Box>
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: { xs: 10.5, sm: 12 }, display: { xs: 'none', sm: 'flex' }, justifyContent: 'space-between' }}>
                              <span>PC Status:</span>
                              <strong>Console Exclusive</strong>
                            </Typography>
                          </Stack>
                        )}

                        {/* Action Buttons */}
                        <Stack direction="row" spacing={{ xs: 0.5, sm: 1 }} sx={{ mt: { xs: 1.25, sm: 2 } }}>
                          <Tooltip title={platformInfo.isPc ? 'View Game Specifications & Requirements' : 'View Game Overview & Platform Info'} arrow>
                            <Button
                              fullWidth
                              size="small"
                              variant="contained"
                              component={Link}
                              href={`/games/${game.slug}`}
                              sx={{ fontWeight: 800, fontSize: { xs: 11, sm: 13 }, px: { xs: 1, sm: 1.5 }, whiteSpace: 'nowrap' }}
                            >
                              {platformInfo.isPc ? 'View Specs' : 'View Game'}
                            </Button>
                          </Tooltip>

                          {platformInfo.isPc && (
                            <Tooltip title="View Detailed Crack Status & Scene Report" arrow>
                              <Button
                                size="small"
                                variant="outlined"
                                color="info"
                                component={Link}
                                href={`/games/${game.slug}/crack-status`}
                                sx={{ minWidth: { xs: 32, sm: 42 }, px: { xs: 0.5, sm: 1 } }}
                              >
                                <SecurityIcon fontSize="small" />
                              </Button>
                            </Tooltip>
                          )}

                          {platformInfo.isPc && (
                            <Tooltip title="Check PC Compatibility (Can I Run It?)" arrow>
                              <Button
                                size="small"
                                variant="outlined"
                                component={Link}
                                href={`/games/${game.slug}/can-i-run-it`}
                                sx={{ minWidth: { xs: 32, sm: 42 }, px: { xs: 0.5, sm: 1 } }}
                              >
                                <SpeedIcon fontSize="small" />
                              </Button>
                            </Tooltip>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}

              {/* Lazy Loading Skeleton Cards */}
              {loadingMore &&
                Array.from({ length: 4 }).map((_, idx) => (
                  <Grid item xs={6} sm={6} md={4} lg={3} key={`skel-more-${idx}`}>
                    <Card variant="outlined" sx={{ borderRadius: 2.5, borderColor: 'divider', overflow: 'hidden' }}>
                      <Skeleton variant="rectangular" sx={{ width: '100%', height: 'auto', aspectRatio: { xs: '4 / 3', sm: '16 / 10' } }} animation="wave" />
                      <CardContent sx={{ p: { xs: 1.25, sm: 2 }, '&:last-child': { pb: { xs: 1.25, sm: 2 } } }}>
                        <Skeleton variant="text" width="40%" height={16} />
                        <Skeleton variant="text" width="80%" height={26} sx={{ my: 1 }} />
                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                          <Skeleton variant="rounded" width="75%" height={32} />
                          <Skeleton variant="rounded" width="25%" height={32} />
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
            </Grid>
          </>
        ) : (
          /* Table View */
          <Paper variant="outlined" sx={{ borderRadius: 2.5, borderColor: 'divider', overflow: 'hidden' }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              flexWrap="wrap"
              gap={1}
              sx={{
                px: 2,
                py: 1,
                bgcolor: 'background.neutral',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Tip: Shift + Mouse Wheel or click arrows to scroll horizontally
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  onClick={() => tableContainerRef.current?.scrollBy({ left: -300, behavior: 'smooth' })}
                  sx={{ fontWeight: 700, fontSize: 11.5, py: 0.25, px: 1.25, minWidth: 'auto', borderColor: 'divider' }}
                >
                  ← Scroll
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  onClick={() => tableContainerRef.current?.scrollBy({ left: 300, behavior: 'smooth' })}
                  sx={{ fontWeight: 700, fontSize: 11.5, py: 0.25, px: 1.25, minWidth: 'auto', borderColor: 'divider' }}
                >
                  Scroll →
                </Button>
              </Stack>
            </Stack>

            <TableContainer
              ref={tableContainerRef}
              role="region"
              aria-label="PC Game Crack Status and DRM Tracker Table"
              tabIndex={0}
              sx={{ overflowX: 'auto' }}
            >
              <Table
                size="small"
                sx={{
                  minWidth: { xs: 900, lg: '100%' },
                  '& .MuiTableCell-root': { px: 1.25 },
                }}
              >
                <TableHead>
                  <TableRow sx={{ bgcolor: 'background.neutral' }}>
                    <TableCell sx={{ fontWeight: 800, minWidth: 210, maxWidth: 260 }}>Game Title</TableCell>
                    <TableCell sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>Crack Status</TableCell>
                    <TableCell sx={{ fontWeight: 800, maxWidth: 175 }}>DRM / Protection</TableCell>
                    <TableCell sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>Scene Group</TableCell>
                    <TableCell sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>Crack Date &amp; Window</TableCell>
                    <TableCell sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>SteamOS / Deck</TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        fontWeight: 800,
                        pr: 2,
                        position: { xs: 'static', md: 'sticky' },
                        right: 0,
                        bgcolor: 'background.neutral',
                        zIndex: 3,
                        borderLeft: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {displayedGames.map((game) => {
                    const crack = game.crack
                    const intel = game.intel || {}
                    const platformInfo = getGamePlatformInfo(game)
                    const crackBadge = formatCrackBadge(crack, game.releaseDate)
                    const isProtected = crackBadge.status === 'uncracked' || crackBadge.status === 'unreleased'
                    const isCrackedOrFree = crackBadge.status === 'cracked' || crackBadge.status === 'drm_free'
                    const rigEst = estimateGameForRig(game, hardware)
                    const linuxVerdict = intel.antiCheat?.linuxVerdict || (crackBadge.status === 'drm_free' ? 'SteamOS Supported' : null)
                    const formattedCrackDate =
                      isCrackedOrFree && crack?.crackDate
                        ? new Date(crack.crackDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : null

                    return (
                      <TableRow key={game.slug} hover>
                        <TableCell sx={{ minWidth: 210, maxWidth: 260, py: 1.25 }}>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Link
                              href={`/games/${game.slug}`}
                              style={{ textDecoration: 'none', flexShrink: 0, display: 'block' }}
                            >
                              <Box
                                component="img"
                                src={getSafeGameCover(game.coverUrl || game.game?.coverUrl, game.slug || game.title)}
                                alt={game.title}
                                onError={(e: any) => {
                                  e.currentTarget.onerror = null
                                  e.currentTarget.src = getSafeGameCover(null, game.slug || game.title)
                                }}
                                sx={{
                                  width: 44,
                                  minWidth: 44,
                                  height: 58,
                                  aspectRatio: '3 / 4',
                                  objectFit: 'cover',
                                  display: 'block',
                                  borderRadius: 1.25,
                                  bgcolor: 'background.neutral',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  flexShrink: 0,
                                }}
                              />
                            </Link>
                            <Box sx={{ minWidth: 0 }}>
                              <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <Typography
                                  variant="subtitle2"
                                  noWrap
                                  sx={{ fontWeight: 800, maxWidth: 190, '&:hover': { color: 'primary.main' } }}
                                >
                                  {game.title}
                                </Typography>
                              </Link>
                              <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap">
                                <Typography variant="caption" noWrap sx={{ color: 'text.secondary', maxWidth: 170 }}>
                                  {game.genre} • {platformInfo.primaryPlatform}
                                </Typography>
                                {rigEst && (
                                  <Chip
                                    size="small"
                                    color={rigEst.badgeColor}
                                    variant="outlined"
                                    label={`~${rigEst.estimatedFps} FPS`}
                                    sx={{ height: 18, fontSize: 10, fontWeight: 800 }}
                                  />
                                )}
                              </Stack>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            icon={
                              !platformInfo.isPc ? (
                                <SportsEsportsIcon />
                              ) : crackBadge.status === 'cracked' ? (
                                <LockOpenIcon />
                              ) : isProtected ? (
                                <LockIcon />
                              ) : (
                                <CheckCircleIcon />
                              )
                            }
                            label={platformInfo.isPc ? crackBadge.shortLabel : platformInfo.platformLabel}
                            color={platformInfo.isPc ? crackBadge.color : 'default'}
                            sx={{ fontWeight: 800, fontSize: 11 }}
                          />
                        </TableCell>

                        <TableCell sx={{ maxWidth: 175 }}>
                          <Typography
                            variant="body2"
                            noWrap
                            title={platformInfo.isPc ? crackBadge.drmProtection : 'Console Only'}
                            sx={{
                              fontWeight: platformInfo.isPc && isProtected ? 800 : 500,
                              color: platformInfo.isPc && isProtected ? 'error.main' : 'text.primary',
                              fontSize: 12.5,
                            }}
                          >
                            {platformInfo.isPc ? crackBadge.drmProtection : 'Console Only'}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              color: isCrackedOrFree ? 'success.main' : 'text.secondary',
                              fontWeight: isCrackedOrFree ? 800 : 600,
                              fontSize: 12.5,
                            }}
                          >
                            {platformInfo.isPc
                              ? crackBadge.sceneGroup || (crackBadge.status === 'drm_free' ? 'GOG / Native' : '—')
                              : '—'}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          {platformInfo.isPc ? (
                            <Stack spacing={0.25}>
                              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 12.5 }}>
                                {formattedCrackDate ||
                                  (crackBadge.status === 'drm_free'
                                    ? 'Day 0 Release'
                                    : isProtected
                                      ? 'Unbroken'
                                      : 'Pending')}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                                {crackBadge.protectionWindowLabel}
                              </Typography>
                            </Stack>
                          ) : (
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              N/A
                            </Typography>
                          )}
                        </TableCell>

                        <TableCell>
                          {platformInfo.isPc ? (
                            <Stack spacing={0.5} alignItems="flex-start">
                              {linuxVerdict && (
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={linuxVerdict}
                                  color={
                                    linuxVerdict === 'Blocked by Kernel Anti-Cheat'
                                      ? 'error'
                                      : linuxVerdict === 'SteamOS Supported'
                                        ? 'success'
                                        : linuxVerdict === 'Single-Player Only'
                                          ? 'info'
                                          : 'default'
                                  }
                                  sx={{ fontWeight: 700, fontSize: 10.5, height: 20 }}
                                />
                              )}
                              {intel.handheldIndex?.steamDeckStatus && (
                                <Tooltip
                                  title={`${intel.handheldIndex.deckPreset || ''} • ROG Ally: ${intel.handheldIndex.rogAllyPreset || 'N/A'}`}
                                  arrow
                                >
                                  <Chip
                                    size="small"
                                    variant="outlined"
                                    label={`Deck: ${intel.handheldIndex.steamDeckStatus}${intel.handheldIndex.deckTdpWatts ? ` (${intel.handheldIndex.deckTdpWatts}W)` : ''}`}
                                    color="primary"
                                    sx={{ fontWeight: 700, fontSize: 10.5, height: 20 }}
                                  />
                                </Tooltip>
                              )}
                              {!linuxVerdict && !intel.handheldIndex?.steamDeckStatus && (
                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                  Pending
                                </Typography>
                              )}
                            </Stack>
                          ) : (
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              N/A
                            </Typography>
                          )}
                        </TableCell>

                        {/* Sticky Right Actions Column */}
                        <TableCell
                          align="right"
                          sx={{
                            whiteSpace: 'nowrap',
                            py: 1.25,
                            pr: 2,
                            position: { xs: 'static', md: 'sticky' },
                            right: 0,
                            bgcolor: 'background.paper',
                            zIndex: 2,
                            borderLeft: '1px solid',
                            borderColor: 'divider',
                          }}
                        >
                          <Stack direction="row" spacing={0.75} justifyContent="flex-end" alignItems="center">
                            <GameWatchlistButton
                              gameSlug={game.slug}
                              gameTitle={game.title}
                              variant="icon"
                              size="small"
                            />
                            <Tooltip
                              title={
                                platformInfo.isPc
                                  ? 'View Full Crack Status, Scene Group & DRM Report'
                                  : 'View Game Details & Platform Availability'
                              }
                              arrow
                            >
                              <Button
                                size="small"
                                variant={platformInfo.isPc ? 'outlined' : 'contained'}
                                color={platformInfo.isPc ? 'info' : 'primary'}
                                component={Link}
                                href={platformInfo.isPc ? `/games/${game.slug}/crack-status` : `/games/${game.slug}`}
                                sx={{
                                  fontWeight: 700,
                                  whiteSpace: 'nowrap',
                                  minWidth: 'auto',
                                  px: 1.25,
                                  py: 0.45,
                                  fontSize: 11.5,
                                  textTransform: 'none',
                                }}
                              >
                                {platformInfo.isPc ? 'Crack Report' : 'Details'}
                              </Button>
                            </Tooltip>

                            {platformInfo.isPc && (
                              <Tooltip title="Run 'Can I Run It' Hardware Compatibility Test" arrow>
                                <Button
                                  size="small"
                                  variant="contained"
                                  component={Link}
                                  href={`/games/${game.slug}/can-i-run-it`}
                                  startIcon={<SpeedIcon sx={{ fontSize: '14px !important' }} />}
                                  sx={{
                                    fontWeight: 800,
                                    whiteSpace: 'nowrap',
                                    minWidth: 'auto',
                                    px: 1.25,
                                    py: 0.45,
                                    fontSize: 11.5,
                                    textTransform: 'none',
                                  }}
                                >
                                  Run Test
                                </Button>
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    )
                  })}

                  {/* Lazy Loading Skeleton Table Rows */}
                  {loadingMore &&
                    Array.from({ length: 3 }).map((_, idx) => (
                      <TableRow key={`skel-row-more-${idx}`}>
                        <TableCell><Skeleton variant="text" width={160} height={24} /></TableCell>
                        <TableCell><Skeleton variant="rounded" width={80} height={22} /></TableCell>
                        <TableCell><Skeleton variant="text" width={100} height={22} /></TableCell>
                        <TableCell><Skeleton variant="text" width={65} height={22} /></TableCell>
                        <TableCell><Skeleton variant="text" width={90} height={22} /></TableCell>
                        <TableCell><Skeleton variant="rounded" width={100} height={22} /></TableCell>
                        <TableCell align="right"><Skeleton variant="rounded" width={150} height={28} sx={{ ml: 'auto' }} /></TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        {/* Lazy Loading Sentinel Element */}
        <Box
          ref={loadMoreRef}
          sx={{
            py: 3,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {loadingMore && (
            <Stack direction="row" spacing={1.5} alignItems="center">
              <CircularProgress size={22} />
              <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Loading more games...
              </Typography>
            </Stack>
          )}
          {!hasMore && games.length > 0 && !loading && (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              ✓ All {metrics.total} platform games loaded
            </Typography>
          )}
        </Box>
      </Container>

      {/* 5. Submit Crack Status Modal */}
      <Dialog
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 900 }}>Submit Crack Status &amp; DRM Update</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            {submitError && (
              <Alert severity="error" sx={{ fontWeight: 700 }}>
                {submitError}
              </Alert>
            )}

            <GameLookupAutocomplete
              label="Select Game Title"
              value={crackForm.gameTitle}
              onChange={(selected) => {
                if (!selected) {
                  setCrackForm((prev) => ({ ...prev, gameTitle: '' }))
                } else if (typeof selected === 'string') {
                  setCrackForm((prev) => ({ ...prev, gameTitle: selected }))
                } else {
                  setCrackForm((prev) => ({
                    ...prev,
                    gameTitle: selected.title,
                  }))
                }
              }}
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Crack Status"
                  value={crackForm.proposedStatus}
                  onChange={(e) => setCrackForm({ ...crackForm, proposedStatus: e.target.value })}
                >
                  <MenuItem value="cracked">Cracked (Verified Scene Release)</MenuItem>
                  <MenuItem value="uncracked">Uncracked (Active Denuvo / DRM)</MenuItem>
                  <MenuItem value="drm_free">DRM-Free (GOG / Native Build)</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="DRM Protection / Anti-Cheat"
                  value={crackForm.drmProtection}
                  onChange={(e) => setCrackForm({ ...crackForm, drmProtection: e.target.value })}
                  placeholder="e.g. Steam DRM, Denuvo v18, EAC"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Scene Release Group (If Cracked)"
                  value={crackForm.sceneGroup}
                  onChange={(e) => setCrackForm({ ...crackForm, sceneGroup: e.target.value })}
                  placeholder="e.g. RUNE, EMPRESS, FLT, CODEX, TENOKE"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  type="date"
                  fullWidth
                  label="Crack / Bypass Date"
                  value={crackForm.crackDate}
                  onChange={(e) => setCrackForm({ ...crackForm, crackDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              label="Official Source / Store Link"
              value={crackForm.proofUrl}
              onChange={(e) => setCrackForm({ ...crackForm, proofUrl: e.target.value })}
              placeholder="https://store.steampowered.com/news/... or SteamDB link"
            />

            <TextField
              fullWidth
              multiline
              rows={2}
              label="Technical Notes & Performance Impact"
              value={crackForm.notes}
              onChange={(e) => setCrackForm({ ...crackForm, notes: e.target.value })}
              placeholder="Details on official Denuvo removal patches, offline mode, or frame-pacing improvements..."
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setSubmitModalOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitCrack}
            disabled={submitting}
            sx={{ fontWeight: 800 }}
          >
            {submitting ? <CircularProgress size={20} /> : 'Submit Report'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
