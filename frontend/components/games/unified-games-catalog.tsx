'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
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

import { io } from 'socket.io-client'
import { api } from 'src/utils/api'
import { playNotificationSound } from 'src/utils/notification-sound'
import { useAuthContext } from 'src/auth/hooks'
import { GameLookupAutocomplete } from 'src/components/games/game-lookup-autocomplete'
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar'

export type CatalogStatusFilter =
  | 'all'
  | 'cracked'
  | 'uncracked'
  | 'drm_free'
  | 'deck_verified'
  | 'stutter_free'
  | 'vram_safe'

interface UnifiedGamesCatalogProps {
  initialGames?: any[]
  initialStatus?: CatalogStatusFilter
  initialView?: 'grid' | 'table'
}

export function UnifiedGamesCatalog({
  initialGames = [],
  initialStatus = 'all',
  initialView = 'grid',
}: UnifiedGamesCatalogProps) {
  const searchParams = useSearchParams()
  const urlStatus = (searchParams.get('status') as any) || initialStatus
  const urlView = (searchParams.get('view') as any) || initialView

  const [games, setGames] = useState<any[]>(initialGames)
  const [totalCatalogCount, setTotalCatalogCount] = useState<number>(initialGames.length)
  const [loading, setLoading] = useState(initialGames.length === 0)
  const [statusFilter, setStatusFilter] = useState<CatalogStatusFilter>(urlStatus)
  const [viewMode, setViewMode] = useState<'grid' | 'table'>(urlView)
  const [genreFilter, setGenreFilter] = useState<string>('All')
  const initialGameParam = searchParams.get('game') || searchParams.get('q') || ''
  const [searchQuery, setSearchQuery] = useState<string>(initialGameParam.replace(/-/g, ' '))
  const [visibleCount, setVisibleCount] = useState<number>(12)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const [sortBy, setSortBy] = useState<string>('rating')
  const [liveNotice, setLiveNotice] = useState<string>('')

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

  // Load games with crack data from backend
  const fetchGames = async () => {
    try {
      setLoading(true)
      const [res, statsRes] = await Promise.allSettled([
        api.get('/games?limit=250'),
        api.get('/platform-stats'),
      ])
      if (res.status === 'fulfilled') {
        const data = res.value.data?.data || res.value.data || []
        setGames(data)
        if (res.value.data?.meta?.total) {
          setTotalCatalogCount(res.value.data.meta.total)
        }
      }
      if (statsRes.status === 'fulfilled' && statsRes.value.data?.totalGames) {
        setTotalCatalogCount((prev) => Math.max(prev, statsRes.value.data.totalGames))
      }
    } catch (err) {
      console.error('Failed to load games catalog:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialGames.length === 0) {
      fetchGames()
    } else {
      // Synchronize exact total games count from live platform stats
      api
        .get('/platform-stats')
        .then((res) => {
          if (res.data?.totalGames) {
            setTotalCatalogCount((prev) => Math.max(prev, res.data.totalGames))
          }
        })
        .catch(() => {})
    }
  }, [initialGames.length])

  // Live hybrid search against local PostgreSQL database & IGDB live API
  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (trimmed.length < 2) return

    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/games?q=${encodeURIComponent(trimmed)}&limit=30`)
        const data = res.data?.data || res.data || []
        if (Array.isArray(data) && data.length > 0) {
          setGames((prev) => {
            const seen = new Set(prev.map((g) => (g.slug || '').toLowerCase()))
            const newItems = data.filter((item) => !seen.has((item.slug || '').toLowerCase()))
            if (newItems.length > 0) {
              return [...newItems, ...prev]
            }
            return prev
          })
        }
      } catch (err) {
        console.warn('Live hybrid search query failed:', err)
      }
    }, 350)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Real-time WebSockets synchronization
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
      playNotificationSound('crack')
      setLiveNotice(`🔔 Live DRM Update: "${updatedCrack.gameTitle}" status changed to ${updatedCrack.status?.toUpperCase()}!`)
      setTimeout(() => setLiveNotice(''), 5000)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  // Metrics calculations
  const metrics = useMemo(() => {
    const total = Math.max(games.length, totalCatalogCount)
    const cracked = games.filter((g) => g.crack?.status === 'cracked').length
    const uncracked = games.filter((g) => g.crack?.status === 'uncracked').length
    const drmFree = games.filter((g) => g.crack?.status === 'drm_free').length
    const deckVerified = games.filter((g) => g.intel?.handheldIndex?.steamDeckStatus === 'Verified').length
    const stutterFree = games.filter((g) => g.intel?.shaderRadar?.status === 'Pre-cached (Smooth)').length
    const vramSafe = games.filter((g) => g.intel?.vramIndex?.safety8gb === 'Safe').length
    return { total, cracked, uncracked, drmFree, deckVerified, stutterFree, vramSafe }
  }, [games, totalCatalogCount])

  // Filtered & sorted games
  const filteredGames = useMemo(() => {
    return games
      .filter((game) => {
        // Status & Intel filter
        if (statusFilter !== 'all') {
          if (statusFilter === 'cracked' || statusFilter === 'uncracked' || statusFilter === 'drm_free') {
            if (game.crack?.status !== statusFilter) return false
          } else if (statusFilter === 'deck_verified') {
            if (game.intel?.handheldIndex?.steamDeckStatus !== 'Verified') return false
          } else if (statusFilter === 'stutter_free') {
            if (game.intel?.shaderRadar?.status !== 'Pre-cached (Smooth)') return false
          } else if (statusFilter === 'vram_safe') {
            if (game.intel?.vramIndex?.safety8gb !== 'Safe') return false
          }
        }
        // Genre filter
        if (genreFilter !== 'All') {
          if (!game.genre?.toLowerCase().includes(genreFilter.toLowerCase())) return false
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          const titleMatch = game.title?.toLowerCase().includes(q) || game.slug?.toLowerCase().includes(q.replace(/\s+/g, '-'))
          const drmMatch = game.crack?.drmProtection?.toLowerCase().includes(q)
          const devMatch = game.developer?.toLowerCase().includes(q)
          const groupMatch = game.crack?.sceneGroup?.toLowerCase().includes(q)
          const engineMatch = game.intel?.shaderRadar?.engine?.toLowerCase().includes(q)
          if (!titleMatch && !drmMatch && !devMatch && !groupMatch && !engineMatch) return false
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'rating') {
          return (Number(b.userRating) || 0) - (Number(a.userRating) || 0)
        }
        if (sortBy === 'releaseDate') {
          const dateA = a.releaseDate ? new Date(a.releaseDate).getTime() : 0
          const dateB = b.releaseDate ? new Date(b.releaseDate).getTime() : 0
          return dateB - dateA
        }
        if (sortBy === 'title') {
          return (a.title || '').localeCompare(b.title || '')
        }
        return 0
      })
  }, [games, statusFilter, genreFilter, searchQuery, sortBy])

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < filteredGames.length) {
          setVisibleCount((prev) => Math.min(prev + 12, filteredGames.length))
        }
      },
      { threshold: 0.1, rootMargin: '200px' }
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
  }, [visibleCount, filteredGames.length])

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(12)
  }, [statusFilter, genreFilter, searchQuery, sortBy])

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
        drmProtection: 'Denuvo v18',
        sceneGroup: '',
        crackDate: '',
        proofUrl: '',
        notes: '',
      })
      setLiveNotice('🎉 Crack status submission received! Community peer-review pending.')
      setTimeout(() => setLiveNotice(''), 6000)
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          err.message ||
          'Failed to submit crack report'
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
          background: 'radial-gradient(ellipse at top, rgba(0, 240, 255, 0.12) 0%, rgba(59, 130, 246, 0.05) 50%, rgba(0,0,0,0) 80%)',
        }}
      >
        <Container maxWidth="xl">
          <Stack spacing={2} sx={{ mb: 4, textAlign: 'center' }}>
            <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
              <SportsEsportsIcon color="primary" />
              <Typography variant="overline" sx={{ fontWeight: 800, letterSpacing: 1.5, color: 'primary.main' }}>
                Game Database & DRM Protection Radar
              </Typography>
            </Stack>

            <Typography variant="h3" component="h1" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
              PC Game Catalog & Anti-Tamper Tracker
            </Typography>

            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 780, mx: 'auto' }}>
              Check system requirements, verify Denuvo crack status, monitor PSO shader compilation stutters, and check Steam Deck & 8GB VRAM safety.
            </Typography>

            {/* Quick action buttons */}
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ pt: 1 }} flexWrap="wrap">
              <Button
                variant="contained"
                startIcon={<SpeedIcon />}
                component={Link}
                href="/can-i-run-it"
                sx={{ fontWeight: 800 }}
              >
                Scan Hardware Clearance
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
                sx={{ fontWeight: 800 }}
              >
                Submit Crack Status (+50 Rep)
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
                bgcolor: 'rgba(0, 240, 255, 0.15)',
                border: '1px solid #00F0FF',
                color: 'text.primary',
                fontWeight: 700,
              }}
            >
              {liveNotice}
            </Alert>
          )}

          {/* 2. Platform Telemetry Metrics Cards */}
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
                <Typography variant="h4" sx={{ fontWeight: 900, color: 'text.primary' }}>
                  {metrics.total}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
                  🎮 Total Games Catalog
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
                  borderColor: 'rgba(16, 185, 129, 0.4)',
                  boxShadow: '0 0 16px rgba(16, 185, 129, 0.08)',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 900, color: '#10B981' }}>
                  {metrics.cracked}
                </Typography>
                <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 800, textTransform: 'uppercase' }}>
                  🟢 Cracked Releases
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
                  borderColor: 'rgba(239, 68, 68, 0.4)',
                  boxShadow: '0 0 16px rgba(239, 68, 68, 0.08)',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 900, color: '#EF4444' }}>
                  {metrics.uncracked}
                </Typography>
                <Typography variant="caption" sx={{ color: '#EF4444', fontWeight: 800, textTransform: 'uppercase' }}>
                  🔴 Denuvo Protected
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
                  borderColor: 'rgba(59, 130, 246, 0.4)',
                  boxShadow: '0 0 16px rgba(59, 130, 246, 0.08)',
                }}
              >
                <Typography variant="h4" sx={{ fontWeight: 900, color: '#3B82F6' }}>
                  {metrics.drmFree}
                </Typography>
                <Typography variant="caption" sx={{ color: '#3B82F6', fontWeight: 800, textTransform: 'uppercase' }}>
                  🔵 DRM-Free Builds
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          {/* Secondary Intelligence Badges Row */}
          <Stack
            direction="row"
            spacing={1.5}
            justifyContent="center"
            flexWrap="wrap"
            sx={{ mt: 2.5 }}
          >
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
                placeholder="Search games, DRM protection, or release groups..."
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
                label="Status & Anti-Cheat"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as CatalogStatusFilter)}
              >
                <MenuItem value="all">All Releases & Catalogs</MenuItem>
                <MenuItem value="cracked">🟢 Cracked Only</MenuItem>
                <MenuItem value="uncracked">🔴 Denuvo / Uncracked Only</MenuItem>
                <MenuItem value="drm_free">🔵 DRM-Free Releases</MenuItem>
                <MenuItem value="deck_verified">🎮 Steam Deck Verified</MenuItem>
                <MenuItem value="stutter_free">⚡ Pre-Cached Shaders Only</MenuItem>
                <MenuItem value="vram_safe">🛡️ 8GB VRAM Safe</MenuItem>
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
          Showing <strong>{filteredGames.slice(0, visibleCount).length}</strong> of{' '}
          <strong>{filteredGames.length}</strong> filtered games (Platform Total: <strong>{metrics.total}</strong>)
        </Typography>

        {/* 4. Games Display: Grid vs Table */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : filteredGames.length === 0 ? (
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
              Try searching for a different game, clearing your DRM filter, or search via IGDB live sync.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setStatusFilter('all')
                setGenreFilter('All')
                setSearchQuery('')
              }}
            >
              Reset All Filters
            </Button>
          </Paper>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <Grid container spacing={3}>
            {filteredGames.slice(0, visibleCount).map((game) => {
              const crack = game.crack
              const intel = game.intel || {}
              const isCracked = crack?.status === 'cracked'
              const isUncracked = crack?.status === 'uncracked'
              const isDrmFree = crack?.status === 'drm_free'

              return (
                <Grid item xs={12} sm={6} md={4} lg={3} key={game.slug}>
                  <Card
                    variant="outlined"
                    sx={{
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
                          height="220"
                          image={game.coverUrl || 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2m37.jpg'}
                          alt={game.title}
                          sx={{
                            objectFit: 'cover',
                            cursor: 'pointer',
                            transition: 'opacity 0.2s',
                            '&:hover': { opacity: 0.9 },
                          }}
                        />
                      </Link>

                      {/* Crack Status Chip overlay */}
                      <Chip
                        size="small"
                        icon={isCracked ? <LockOpenIcon /> : isUncracked ? <LockIcon /> : <CheckCircleIcon />}
                        label={
                          isCracked
                            ? `Cracked${crack?.sceneGroup ? ` (${crack.sceneGroup})` : ''}`
                            : isUncracked
                              ? 'Uncracked (Denuvo)'
                              : 'DRM-Free'
                        }
                        color={isCracked ? 'success' : isUncracked ? 'error' : 'info'}
                        sx={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          fontWeight: 800,
                          fontSize: 11,
                          backdropFilter: 'blur(8px)',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                        }}
                      />

                      {/* IGDB Live Sync Tag */}
                      {game.isIgdbLive && (
                        <Chip
                          size="small"
                          label="IGDB Live"
                          sx={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            fontWeight: 800,
                            fontSize: 10,
                            bgcolor: 'rgba(0, 240, 255, 0.2)',
                            color: '#00F0FF',
                            border: '1px solid #00F0FF',
                            backdropFilter: 'blur(8px)',
                          }}
                        />
                      )}
                    </Box>

                    <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', p: 2 }}>
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', fontWeight: 600, fontSize: 11 }}
                      >
                        {game.genre || 'PC Action / RPG'}
                      </Typography>

                      <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 800,
                            lineHeight: 1.3,
                            my: 0.5,
                            cursor: 'pointer',
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {game.title}
                        </Typography>
                      </Link>

                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <Rating
                          value={(Number(game.userRating) || 8) / 2}
                          precision={0.5}
                          size="small"
                          readOnly
                        />
                        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                          {Number(game.userRating || 8).toFixed(1)}
                        </Typography>
                      </Stack>

                      {/* Technical Intelligence Chips */}
                      <Stack spacing={0.75} sx={{ mt: 'auto', pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Protection:</span>
                          <strong style={{ color: isUncracked ? '#EF4444' : '#10B981' }}>
                            {crack?.drmProtection || 'Steam DRM'}
                          </strong>
                        </Typography>

                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Deck Status:</span>
                          <strong>{intel.handheldIndex?.steamDeckStatus || 'Verified'}</strong>
                        </Typography>

                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Shader Status:</span>
                          <span style={{ color: intel.shaderRadar?.status === 'PSO Stutter Heavy' ? '#EF4444' : '#10B981', fontWeight: 700 }}>
                            {intel.shaderRadar?.status || 'Pre-cached'}
                          </span>
                        </Typography>
                      </Stack>

                      {/* Buttons */}
                      <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                        <Button
                          fullWidth
                          size="small"
                          variant="contained"
                          component={Link}
                          href={`/games/${game.slug}`}
                          sx={{ fontWeight: 800 }}
                        >
                          View Specs
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          component={Link}
                          href={`/can-i-run-it?game=${game.slug}`}
                          sx={{ minWidth: 44, px: 1 }}
                        >
                          <SpeedIcon fontSize="small" />
                        </Button>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>
        ) : (
          /* Table View */
          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{ borderRadius: 2.5, borderColor: 'divider', overflowX: 'auto' }}
          >
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'background.neutral' }}>
                  <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>DRM / Protection</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Scene Group</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Crack Date</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Steam Deck</TableCell>
                  <TableCell sx={{ fontWeight: 800 }}>Shader Radar</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredGames.slice(0, visibleCount).map((game) => {
                  const crack = game.crack
                  const intel = game.intel || {}
                  const isCracked = crack?.status === 'cracked'
                  const isUncracked = crack?.status === 'uncracked'

                  return (
                    <TableRow key={game.slug} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none' }}>
                            <Box
                              component="img"
                              src={game.coverUrl || 'https://images.igdb.com/igdb/image/upload/t_cover_big/co2m37.jpg'}
                              alt={game.title}
                              sx={{ width: 36, height: 48, objectFit: 'cover', borderRadius: 1 }}
                            />
                          </Link>
                          <Box>
                            <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 800, '&:hover': { color: 'primary.main' } }}>
                                {game.title}
                              </Typography>
                            </Link>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {game.genre}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={isCracked ? 'Cracked' : isUncracked ? 'Uncracked' : 'DRM-Free'}
                          color={isCracked ? 'success' : isUncracked ? 'error' : 'info'}
                          sx={{ fontWeight: 800, fontSize: 11 }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: isUncracked ? 800 : 500, color: isUncracked ? '#EF4444' : 'text.primary' }}>
                          {crack?.drmProtection || 'Steam DRM'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                          {crack?.sceneGroup || 'None'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {crack?.crackDate || 'Pending'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          variant="outlined"
                          label={intel.handheldIndex?.steamDeckStatus || 'Verified'}
                          color="primary"
                          sx={{ fontWeight: 700 }}
                        />
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: intel.shaderRadar?.status === 'PSO Stutter Heavy' ? '#EF4444' : '#10B981',
                          }}
                        >
                          {intel.shaderRadar?.status || 'Pre-cached'}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            variant="outlined"
                            component={Link}
                            href={`/games/${game.slug}`}
                            sx={{ fontWeight: 700 }}
                          >
                            Details
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            component={Link}
                            href={`/can-i-run-it?game=${game.slug}`}
                            sx={{ fontWeight: 800 }}
                          >
                            Run Test
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Load More sentinel */}
        <Box ref={loadMoreRef} sx={{ height: 40, mt: 4 }} />
      </Container>

      {/* 5. Submit Crack Modal */}
      <Dialog
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 900 }}>Submit Crack Status</DialogTitle>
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
                  label="Status"
                  value={crackForm.proposedStatus}
                  onChange={(e) => setCrackForm({ ...crackForm, proposedStatus: e.target.value })}
                >
                  <MenuItem value="cracked">🟢 Cracked (Verified Scene Release)</MenuItem>
                  <MenuItem value="uncracked">🔴 Uncracked (Active Denuvo Protection)</MenuItem>
                  <MenuItem value="drm_free">🔵 DRM-Free (GOG / Native Build)</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="DRM Protection"
                  value={crackForm.drmProtection}
                  onChange={(e) => setCrackForm({ ...crackForm, drmProtection: e.target.value })}
                  placeholder="e.g. Denuvo v18, VMProtect"
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Scene Group"
                  value={crackForm.sceneGroup}
                  onChange={(e) => setCrackForm({ ...crackForm, sceneGroup: e.target.value })}
                  placeholder="e.g. RUNE, FLT, EMPRESS"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="date"
                  label="Crack Date"
                  value={crackForm.crackDate}
                  onChange={(e) => setCrackForm({ ...crackForm, crackDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              label="Proof URL / Source Link"
              value={crackForm.proofUrl}
              onChange={(e) => setCrackForm({ ...crackForm, proofUrl: e.target.value })}
              placeholder="https://store.steampowered.com/news/... or patch release URL"
            />

            <TextField
              fullWidth
              multiline
              rows={2}
              label="Technical Notes & Performance Impact"
              value={crackForm.notes}
              onChange={(e) => setCrackForm({ ...crackForm, notes: e.target.value })}
              placeholder="Details on frametime improvements, Denuvo removal patch notes, or bypass observations..."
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
