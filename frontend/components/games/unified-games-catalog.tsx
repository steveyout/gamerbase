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
      const res = await api.get('/games?limit=50')
      const data = res.data.data || res.data || []
      setGames(data)
    } catch (err) {
      console.error('Failed to load games catalog:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (initialGames.length === 0) {
      fetchGames()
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
    const total = games.length
    const cracked = games.filter((g) => g.crack?.status === 'cracked').length
    const uncracked = games.filter((g) => g.crack?.status === 'uncracked').length
    const drmFree = games.filter((g) => g.crack?.status === 'drm_free').length
    const deckVerified = games.filter((g) => g.intel?.handheldIndex?.steamDeckStatus === 'Verified').length
    const stutterFree = games.filter((g) => g.intel?.shaderRadar?.status === 'Pre-cached (Smooth)').length
    const vramSafe = games.filter((g) => g.intel?.vramIndex?.safety8gb === 'Safe').length
    return { total, cracked, uncracked, drmFree, deckVerified, stutterFree, vramSafe }
  }, [games])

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
          return Number(b.userRating || b.metacriticScore || 0) - Number(a.userRating || a.metacriticScore || 0)
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title)
        }
        if (sortBy === 'releaseDate') {
          return new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime()
        }
        return 0
      })
  }, [games, statusFilter, genreFilter, searchQuery, sortBy])

  const visibleGames = useMemo(() => filteredGames.slice(0, visibleCount), [filteredGames, visibleCount])

  useEffect(() => {
    setVisibleCount(12)
  }, [statusFilter, genreFilter, searchQuery, sortBy])

  useEffect(() => {
    const node = loadMoreRef.current
    if (!node || visibleCount >= filteredGames.length) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(filteredGames.length, prev + 12))
        }
      },
      { rootMargin: '240px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visibleCount, filteredGames.length])

  // Handle crack submission
  const handleSubmitCrack = async () => {
    if (!crackForm.gameTitle.trim()) {
      setSubmitError('Please select or enter a game title')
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
      setLiveNotice(`Thank you! Crack status update for "${crackForm.gameTitle}" submitted for community consensus.`)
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
      setTimeout(() => setLiveNotice(''), 5000)
    } catch (err: any) {
      setSubmitError(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.error ||
          err.response?.data?.message ||
          'Failed to submit status update.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const getDrmBadge = (crack: any) => {
    if (!crack) {
      return (
        <Chip
          label="DRM Pending"
          size="small"
          sx={{
            fontWeight: 800,
            fontSize: 10.5,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            color: 'text.secondary',
          }}
        />
      )
    }

    if (crack.status === 'cracked') {
      return (
        <Chip
          icon={<LockOpenIcon sx={{ fontSize: '13px !important' }} />}
          label={`Cracked ${crack.sceneGroup ? `• ${crack.sceneGroup}` : ''}`}
          size="small"
          color="success"
          sx={{
            fontWeight: 850,
            fontSize: 10.5,
            boxShadow: '0 0 10px rgba(16, 185, 129, 0.35)',
            border: '1px solid rgba(16, 185, 129, 0.6)',
          }}
        />
      )
    }

    if (crack.status === 'drm_free') {
      return (
        <Chip
          icon={<CheckCircleIcon sx={{ fontSize: '13px !important' }} />}
          label="DRM-Free Build"
          size="small"
          color="info"
          sx={{
            fontWeight: 850,
            fontSize: 10.5,
            boxShadow: '0 0 10px rgba(59, 130, 246, 0.35)',
            border: '1px solid rgba(59, 130, 246, 0.6)',
          }}
        />
      )
    }

    return (
      <Chip
        icon={<LockIcon sx={{ fontSize: '13px !important' }} />}
        label="Denuvo Protected"
        size="small"
        color="error"
        sx={{
          fontWeight: 850,
          fontSize: 10.5,
          boxShadow: '0 0 10px rgba(239, 68, 68, 0.35)',
          border: '1px solid rgba(239, 68, 68, 0.6)',
        }}
      />
    )
  }

  return (
    <>
      {/* Header Hero Section */}
      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 5.5 } }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={2.5}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 1, letterSpacing: -0.5 }}>
                PC Game Catalog & DRM Watch
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 720 }}>
                Official developer specs, real-time hardware compatibility clearance, shader stutter indexes, VRAM 8GB safety margins, and crowdsourced anti-tamper crack tracking.
              </Typography>
            </Box>

            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => {
                if (!authenticated) {
                  setLiveNotice('Please sign in to report DRM crack status updates.')
                  setTimeout(() => setLiveNotice(''), 4500)
                  return
                }
                setSubmitModalOpen(true)
              }}
              sx={{ fontWeight: 800, px: 2.5, py: 1.25, whiteSpace: 'nowrap' }}
            >
              Submit Crack Status
            </Button>
          </Stack>

          {/* Active Hardware Probe Bar */}
          <HardwareProbeBar />

          {/* Live Telemetry Metric Badges */}
          <Grid container spacing={2} sx={{ mt: 1 }}>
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
            flexWrap="wrap"
            alignItems="center"
            sx={{
              mt: 2,
              p: 1.5,
              borderRadius: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              gap: 1,
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              ⚡ Intelligence Signals:
            </Typography>
            <Chip
              icon={<SportsEsportsIcon sx={{ fontSize: '14px !important' }} />}
              label={`Steam Deck Verified: ${metrics.deckVerified}`}
              size="small"
              variant="outlined"
              color={statusFilter === 'deck_verified' ? 'primary' : 'default'}
              clickable
              onClick={() => setStatusFilter(statusFilter === 'deck_verified' ? 'all' : 'deck_verified')}
              sx={{ fontWeight: 800, fontSize: 11.5 }}
            />
            <Chip
              icon={<BoltIcon sx={{ fontSize: '14px !important' }} />}
              label={`Shader Pre-Cached: ${metrics.stutterFree}`}
              size="small"
              variant="outlined"
              color={statusFilter === 'stutter_free' ? 'primary' : 'default'}
              clickable
              onClick={() => setStatusFilter(statusFilter === 'stutter_free' ? 'all' : 'stutter_free')}
              sx={{ fontWeight: 800, fontSize: 11.5 }}
            />
            <Chip
              icon={<MemoryIcon sx={{ fontSize: '14px !important' }} />}
              label={`8GB VRAM Safe: ${metrics.vramSafe}`}
              size="small"
              variant="outlined"
              color={statusFilter === 'vram_safe' ? 'primary' : 'default'}
              clickable
              onClick={() => setStatusFilter(statusFilter === 'vram_safe' ? 'all' : 'vram_safe')}
              sx={{ fontWeight: 800, fontSize: 11.5 }}
            />
          </Stack>
        </Container>
      </Box>

      {/* Main Catalog & Ledger Section */}
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {liveNotice && (
          <Alert severity="info" sx={{ mb: 3, fontWeight: 700 }}>
            {liveNotice}
          </Alert>
        )}

        {/* Filter Controls Row */}
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            mb: 3.5,
            borderRadius: 2,
            bgcolor: 'background.paper',
            borderColor: 'divider',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            {/* DRM & Intelligence Status Filter Pills */}
            <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 0.5 }}>
              {[
                { id: 'all', label: 'All Titles' },
                { id: 'cracked', label: '🟢 Cracked' },
                { id: 'uncracked', label: '🔴 Denuvo Active' },
                { id: 'drm_free', label: '🔵 DRM-Free' },
                { id: 'deck_verified', label: '🎮 Steam Deck Verified' },
                { id: 'stutter_free', label: '⚡ Shader Pre-Cached' },
                { id: 'vram_safe', label: '🛡️ 8GB VRAM Safe' },
              ].map((pill) => (
                <Chip
                  key={pill.id}
                  label={pill.label}
                  clickable
                  color={statusFilter === pill.id ? 'primary' : 'default'}
                  variant={statusFilter === pill.id ? 'filled' : 'outlined'}
                  onClick={() => setStatusFilter(pill.id as any)}
                  sx={{
                    fontWeight: 800,
                    fontSize: 12,
                    px: 0.5,
                  }}
                />
              ))}
            </Stack>

            {/* View Mode & Secondary Filters */}
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
              {/* Search Field */}
              <TextField
                size="small"
                placeholder="Search games, DRM, engine, group..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ minWidth: { xs: '100%', sm: 220 } }}
              />

              {/* Sort By Select */}
              <TextField
                select
                size="small"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="rating">Highest Rated</MenuItem>
                <MenuItem value="releaseDate">Newest Releases</MenuItem>
                <MenuItem value="title">Alphabetical (A-Z)</MenuItem>
              </TextField>

              {/* Genre Filter */}
              <TextField
                select
                size="small"
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
                sx={{ minWidth: 130 }}
              >
                {['All', 'Action', 'RPG', 'Shooter', 'Open World', 'Adventure', 'Strategy', 'Horror', 'Cyberpunk'].map(
                  (genre) => (
                    <MenuItem key={genre} value={genre}>
                      {genre}
                    </MenuItem>
                  )
                )}
              </TextField>

              {/* View Mode Switcher */}
              <ButtonGroup size="small" variant="outlined" sx={{ bgcolor: 'background.paper' }}>
                <Button
                  variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                >
                  <ViewModuleIcon fontSize="small" />
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'contained' : 'outlined'}
                  onClick={() => setViewMode('table')}
                  aria-label="Table view"
                >
                  <ViewListIcon fontSize="small" />
                </Button>
              </ButtonGroup>
            </Stack>
          </Stack>
        </Paper>

        {/* Catalog Body */}
        {loading ? (
          <Box sx={{ py: 12, textAlign: 'center' }}>
            <CircularProgress color="primary" />
            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary', fontWeight: 600 }}>
              Querying game database and real-time DRM protection consensus...
            </Typography>
          </Box>
        ) : filteredGames.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 6, textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
              No Games Match Your Filters
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Try adjusting your DRM status filter, genre selection, or search query.
            </Typography>
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setStatusFilter('all')
                setGenreFilter('All')
                setSearchQuery('')
              }}
            >
              Reset Filters
            </Button>
          </Paper>
        ) : viewMode === 'grid' ? (
          /* Card Grid View */
          <Grid container spacing={3}>
            {visibleGames.map((game) => {
              const numericRating = Number(game.userRating || 0)
              const crack = game.crack
              const intel = game.intel

              return (
                <Grid item xs={12} sm={6} md={4} lg={3} key={game.id || game.slug}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 2,
                      bgcolor: 'background.paper',
                      borderColor: 'divider',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.25s, box-shadow 0.25s, border-color 0.25s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: (theme) => `0 12px 28px rgba(0, 0, 0, 0.4), 0 0 20px ${theme.palette.primary.main}1a`,
                        borderColor: 'primary.main',
                      },
                    }}
                  >
                    {/* Cover Media with DRM Status Overlay Badge */}
                    <Box sx={{ position: 'relative' }}>
                      <Link href={`/games/${game.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
                        <CardMedia
                          component="img"
                          height="270"
                          image={game.coverUrl || '/assets/placeholder-cover.jpg'}
                          alt={game.title}
                          loading="lazy"
                          sx={{ objectFit: 'cover', transition: 'transform 0.3s', '&:hover': { opacity: 0.95 } }}
                        />
                      </Link>
                      {/* Floating DRM & IGDB Status Pills */}
                      <Box sx={{ position: 'absolute', top: 12, left: 12, zIndex: 2, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {getDrmBadge(crack)}
                        {game.source === 'igdb' && (
                          <Chip
                            size="small"
                            label="IGDB Live"
                            sx={{
                              fontWeight: 800,
                              fontSize: 10,
                              height: 22,
                              bgcolor: 'rgba(145, 70, 255, 0.9)',
                              color: '#fff',
                            }}
                          />
                        )}
                      </Box>
                    </Box>

                    <CardContent sx={{ flexGrow: 1, p: 2, display: 'flex', flexDirection: 'column' }}>
                      {/* Genre & Metacritic */}
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Chip
                          label={game.genre || 'Action RPG'}
                          size="small"
                          sx={{ fontSize: 10, height: 20, fontWeight: 700 }}
                        />
                        {game.metacriticScore && (
                          <Chip
                            label={`Meta ${Math.round(Number(game.metacriticScore) * 10)}`}
                            size="small"
                            color={Number(game.metacriticScore) >= 8 ? 'success' : 'warning'}
                            sx={{ fontSize: 10, height: 20, fontWeight: 800 }}
                          />
                        )}
                      </Stack>

                      {/* Title */}
                      <Typography
                        component={Link}
                        href={`/games/${game.slug}`}
                        variant="subtitle1"
                        sx={{
                          fontWeight: 800,
                          mb: 0.5,
                          lineHeight: 1.3,
                          textDecoration: 'none',
                          color: 'text.primary',
                          display: 'block',
                          '&:hover': { color: 'primary.main' },
                        }}
                        noWrap
                        title={game.title}
                      >
                        {game.title}
                      </Typography>

                      {/* User Rating */}
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <Rating
                          value={numericRating > 5 ? numericRating / 2 : numericRating}
                          precision={0.1}
                          size="small"
                          readOnly
                          sx={{ color: '#FBBF24' }}
                        />
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                          {numericRating > 5 ? (numericRating / 2).toFixed(1) : numericRating.toFixed(1)}
                        </Typography>
                      </Stack>

                      {/* DRM & Protection Subtext */}
                      {crack && (
                        <Box sx={{ mb: 1.5, p: 1, borderRadius: 1.5, bgcolor: 'background.neutral' }}>
                          <Typography variant="caption" sx={{ display: 'block', fontWeight: 800, color: 'text.primary', fontSize: 11 }}>
                            🛡️ {crack.drmProtection}
                          </Typography>
                          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontSize: 10.5 }}>
                            {crack.performanceImpact || 'Zero anti-tamper overhead'}
                          </Typography>
                        </Box>
                      )}

                      {/* Technical Radar Badges (Steam Deck, Shader Stutter, 8GB VRAM) */}
                      {intel && (
                        <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ mb: 2, gap: 0.5 }}>
                          {intel.handheldIndex?.steamDeckStatus === 'Verified' && (
                            <Tooltip title={`Steam Deck Verified: ${intel.handheldIndex.deckPreset || '40-60 FPS Smooth'}`}>
                              <Chip
                                icon={<SportsEsportsIcon sx={{ fontSize: '13px !important' }} />}
                                label="Deck Verified"
                                size="small"
                                color="info"
                                variant="outlined"
                                sx={{ height: 20, fontSize: 10, fontWeight: 800 }}
                              />
                            </Tooltip>
                          )}
                          {intel.shaderRadar && (
                            <Tooltip title={`${intel.shaderRadar.engine} • ${intel.shaderRadar.details}`}>
                              <Chip
                                label={intel.shaderRadar.status === 'Pre-cached (Smooth)' ? '⚡ No Stutter' : '⚠️ JIT Shader'}
                                size="small"
                                color={intel.shaderRadar.status === 'Pre-cached (Smooth)' ? 'success' : 'warning'}
                                variant="outlined"
                                sx={{ height: 20, fontSize: 10, fontWeight: 800 }}
                              />
                            </Tooltip>
                          )}
                          {intel.vramIndex && (
                            <Tooltip title={`1080p: ${(intel.vramIndex.vram1080pMb / 1024).toFixed(1)}GB • 1440p: ${(intel.vramIndex.vram1440pMb / 1024).toFixed(1)}GB • 4K: ${(intel.vramIndex.vram4kMb / 1024).toFixed(1)}GB`}>
                              <Chip
                                label={intel.vramIndex.safety8gb === 'Safe' ? '🛡️ 8GB Safe' : '⚠️ 8GB Spill'}
                                size="small"
                                color={intel.vramIndex.safety8gb === 'Safe' ? 'default' : 'error'}
                                variant="outlined"
                                sx={{ height: 20, fontSize: 10, fontWeight: 800 }}
                              />
                            </Tooltip>
                          )}
                        </Stack>
                      )}

                      {/* Action Buttons: Can I Run It & Intel */}
                      <Box sx={{ mt: 'auto', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 1 }}>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          startIcon={<SpeedIcon sx={{ fontSize: 16 }} />}
                          component={Link}
                          href={`/games/${game.slug}/can-i-run-it`}
                          sx={{
                            fontWeight: 800,
                            fontSize: 12,
                            textTransform: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Can I Run It?
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          component={Link}
                          href={`/games/${game.slug}`}
                          sx={{
                            fontWeight: 700,
                            fontSize: 12,
                            textTransform: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Specs & Intel
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )
            })}
          </Grid>
        ) : (
          /* Table / Scene Ledger View */
          <Card variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <TableContainer>
              <Table sx={{ minWidth: 780 }}>
                <TableHead sx={{ bgcolor: 'background.neutral' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Game Title</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Protection Engine</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Handheld & Shader Intel</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Scene Group</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Time to Crack</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>Compatibility</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visibleGames.map((game) => {
                    const crack = game.crack
                    const intel = game.intel

                    return (
                      <TableRow key={game.id || game.slug} hover>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box
                              component="img"
                              src={game.coverUrl || '/assets/placeholder-cover.jpg'}
                              alt={game.title}
                              sx={{ width: 44, height: 56, objectFit: 'cover', borderRadius: 1 }}
                            />
                            <Box>
                              <Stack direction="row" spacing={0.8} alignItems="center">
                                <Typography
                                  component={Link}
                                  href={`/games/${game.slug}`}
                                  variant="subtitle2"
                                  sx={{
                                    fontWeight: 800,
                                    textDecoration: 'none',
                                    color: 'text.primary',
                                    '&:hover': { color: 'primary.main' },
                                  }}
                                >
                                  {game.title}
                                </Typography>
                                {game.source === 'igdb' && (
                                  <Chip
                                    size="small"
                                    label="IGDB"
                                    sx={{
                                      fontWeight: 800,
                                      fontSize: 9,
                                      height: 18,
                                      bgcolor: 'rgba(145, 70, 255, 0.9)',
                                      color: '#fff',
                                    }}
                                  />
                                )}
                              </Stack>
                              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                                {game.genre || 'Action RPG'}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700, fontSize: 13 }}>
                          {crack?.drmProtection || 'Standard Platform DRM'}
                        </TableCell>

                        <TableCell>
                          {getDrmBadge(crack)}
                        </TableCell>

                        <TableCell>
                          <Stack spacing={0.5}>
                            <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                              <Chip
                                size="small"
                                label={intel?.handheldIndex?.steamDeckStatus === 'Verified' ? '🎮 Deck Verified' : intel?.handheldIndex?.steamDeckStatus || 'Deck Playable'}
                                color={intel?.handheldIndex?.steamDeckStatus === 'Verified' ? 'info' : 'default'}
                                sx={{ fontSize: 10, height: 19, fontWeight: 800 }}
                              />
                              <Chip
                                size="small"
                                label={intel?.shaderRadar?.status === 'Pre-cached (Smooth)' ? '⚡ No Stutter' : '⚠️ JIT Shaders'}
                                color={intel?.shaderRadar?.status === 'Pre-cached (Smooth)' ? 'success' : 'warning'}
                                sx={{ fontSize: 10, height: 19, fontWeight: 800 }}
                              />
                            </Stack>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 10.5 }}>
                              VRAM: {intel?.vramIndex ? `${(intel.vramIndex.vram1080pMb / 1024).toFixed(1)}GB @ 1080p` : '8GB Target'}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {crack?.sceneGroup || 'None'}
                        </TableCell>

                        <TableCell sx={{ fontWeight: 600 }}>
                          {crack?.daysUntilCrack || (crack?.status === 'uncracked' ? 'Uncracked (Active)' : 'Day 0')}
                        </TableCell>

                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={<SpeedIcon sx={{ fontSize: 14 }} />}
                            component={Link}
                            href={`/games/${game.slug}/can-i-run-it`}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 800,
                              fontSize: 12,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Can I Run It?
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        )}

        {/* Lazy Load Sentinel & Load More Button */}
        {!loading && filteredGames.length > 0 && (
          <Box ref={loadMoreRef} sx={{ pt: 4, textAlign: 'center' }}>
            {visibleCount < filteredGames.length ? (
              <Button
                variant="outlined"
                color="primary"
                onClick={() => setVisibleCount((prev) => Math.min(filteredGames.length, prev + 12))}
                sx={{ fontWeight: 800, textTransform: 'none', px: 4 }}
              >
                Load More Games ({visibleGames.length} of {filteredGames.length})
              </Button>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700 }}>
                Showing all {filteredGames.length} games
              </Typography>
            )}
          </Box>
        )}
      </Container>

      {/* Submit Crack Status Dialog with Game Lookup Autocomplete */}
      <Dialog open={submitModalOpen} onClose={() => setSubmitModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Report DRM Crack Status</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            {submitError && <Alert severity="error" sx={{ fontWeight: 700 }}>{submitError}</Alert>}

            <GameLookupAutocomplete
              label="Game Title (Instant Auto-Lookup)"
              value={crackForm.gameTitle}
              onChange={(selected) => {
                if (!selected) {
                  setCrackForm((prev) => ({ ...prev, gameTitle: '' }))
                } else if (typeof selected === 'string') {
                  setCrackForm((prev) => ({ ...prev, gameTitle: selected }))
                } else {
                  setCrackForm((prev) => ({ ...prev, gameTitle: selected.title }))
                }
              }}
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  label="Status"
                  value={crackForm.proposedStatus}
                  onChange={(e) => setCrackForm({ ...crackForm, proposedStatus: e.target.value })}
                  fullWidth
                >
                  <MenuItem value="cracked">🟢 Cracked (Working scene release)</MenuItem>
                  <MenuItem value="uncracked">🔴 Uncracked (Active Denuvo)</MenuItem>
                  <MenuItem value="drm_free">🔵 DRM-Free (Native build)</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Protection Engine"
                  value={crackForm.drmProtection}
                  onChange={(e) => setCrackForm({ ...crackForm, drmProtection: e.target.value })}
                  placeholder="e.g. Denuvo v18, VMProtect"
                  fullWidth
                />
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Scene Group"
                  value={crackForm.sceneGroup}
                  onChange={(e) => setCrackForm({ ...crackForm, sceneGroup: e.target.value })}
                  placeholder="e.g. RUNE, EMPRESS, FLT"
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Release Date"
                  type="date"
                  value={crackForm.crackDate}
                  onChange={(e) => setCrackForm({ ...crackForm, crackDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
              </Grid>
            </Grid>

            <TextField
              label="Proof URL / Source"
              value={crackForm.proofUrl}
              onChange={(e) => setCrackForm({ ...crackForm, proofUrl: e.target.value })}
              placeholder="e.g. https://x.com/... or scene release NFO link"
              fullWidth
            />

            <TextField
              label="Technical Notes / Bypass Details"
              value={crackForm.notes}
              onChange={(e) => setCrackForm({ ...crackForm, notes: e.target.value })}
              placeholder="e.g. Denuvo removed in patch 1.12, offline EAC bypass included"
              multiline
              rows={3}
              fullWidth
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
            {submitting ? <CircularProgress size={20} /> : 'Submit for Peer Verification'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
