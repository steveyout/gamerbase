'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Avatar from '@mui/material/Avatar'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import InputAdornment from '@mui/material/InputAdornment'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'

import SpeedIcon from '@mui/icons-material/Speed'
import BoltIcon from '@mui/icons-material/Bolt'
import BugReportIcon from '@mui/icons-material/BugReport'
import TuneIcon from '@mui/icons-material/Tune'
import ConstructionIcon from '@mui/icons-material/Construction'
import ForumIcon from '@mui/icons-material/Forum'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import WhatshotIcon from '@mui/icons-material/Whatshot'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import AddIcon from '@mui/icons-material/Add'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import VolumeUpIcon from '@mui/icons-material/VolumeUp'
import VolumeOffIcon from '@mui/icons-material/VolumeOff'
import AcUnitIcon from '@mui/icons-material/AcUnit'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'

import { io, Socket } from 'socket.io-client'
import { toast } from 'src/components/snackbar'
import { MainLayout } from 'src/layouts/main'
import { AdSlot } from 'src/components/monetization/ad-slot'
import { api } from 'src/utils/api'
import { PostFeedSkeleton } from 'src/components/community/community-skeleton'
import { GameLookupAutocomplete } from 'src/components/games/game-lookup-autocomplete'
import { CreateSquadDialog } from 'src/sections/squads/create-squad-dialog'
import { Iconify } from 'src/components/iconify'
import { alpha } from '@mui/material/styles'
import { paths } from 'src/routes/paths'
import { useAuthContext } from 'src/auth/hooks'
import { playNotificationSound, isSoundEnabled, setSoundEnabled } from 'src/utils/notification-sound'
import { fRelativeOrDate } from 'src/utils/format-time'
import { toUsernameSlug, getUserProfileUrl, getGravatarUrl } from 'src/utils/user-url'

interface Post {
  id: number
  title: string
  slug: string
  content: string
  category?: string
  score: number
  userVote?: number
  helpfulReactionsCount?: number
  userHasReacted?: boolean
  isSolution?: boolean
  commentsCount: number
  isPinned: boolean
  createdAt: string
  board?: { name: string; slug: string }
  game?: { id: number; title: string; slug: string; coverUrl?: string; genre?: string } | null
  author?: {
    id?: number
    username?: string
    fullName: string
    avatarUrl: string
    karma: number
    hardwareProfile?: { gpuModel?: string; cpuModel?: string; ramGb?: number }
    rankTier?: string
  }
}

interface LeaderboardUser {
  rank: number
  id: number
  username?: string
  fullName: string
  avatarUrl: string
  karma: number
  contributorScore: number
  rankTier: string
  benchmarkCount: number
  postCount: number
  hardwareProfile?: { gpuModel?: string; cpuModel?: string; ramGb?: number }
}

const CATEGORY_MAP: Record<
  string,
  {
    label: string
    badgeLabel: string
    icon: any
    color: 'primary' | 'secondary' | 'warning' | 'info' | 'success'
  }
> = {
  all: {
    label: 'All Intel',
    badgeLabel: 'COMMUNITY INTEL',
    icon: <ForumIcon fontSize="small" />,
    color: 'primary',
  },
  game_discussion: {
    label: 'Game Discussions',
    badgeLabel: 'GAME DISCUSSION',
    icon: <SportsEsportsIcon fontSize="small" />,
    color: 'info',
  },
  performance: {
    label: 'FPS & Performance',
    badgeLabel: 'FPS & PERFORMANCE',
    icon: <SpeedIcon fontSize="small" />,
    color: 'primary',
  },
  stutter_fix: {
    label: 'Shader Stutter Fix',
    badgeLabel: 'SHADER STUTTER FIX',
    icon: <BugReportIcon fontSize="small" />,
    color: 'warning',
  },
  optimal_settings: {
    label: 'Optimal Settings',
    badgeLabel: 'OPTIMAL SETTINGS',
    icon: <TuneIcon fontSize="small" />,
    color: 'success',
  },
  modding: {
    label: 'Engine INI / Modding',
    badgeLabel: 'ENGINE INI / MODS',
    icon: <ConstructionIcon fontSize="small" />,
    color: 'secondary',
  },
}

const PAGE_LIMIT = 8

export default function CommunityFeedPage() {
  const { authenticated } = useAuthContext()

  const [sort, setSort] = useState<'hot' | 'top' | 'new'>('hot')
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedBoardFilter, setSelectedBoardFilter] = useState<string>('all')
  const [selectedGameFilter, setSelectedGameFilter] = useState<string>('all')
  const [searchInput, setSearchInput] = useState<string>('')
  const [debouncedSearch, setDebouncedSearch] = useState<string>('')

  const [posts, setPosts] = useState<Post[]>([])
  const [page, setPage] = useState<number>(1)
  const [hasMore, setHasMore] = useState<boolean>(false)
  const [totalPosts, setTotalPosts] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([])
  const [openModal, setOpenModal] = useState(false)
  const [squadDialogOpen, setSquadDialogOpen] = useState(false)
  const [soundActive, setSoundActive] = useState(true)
  const [boards, setBoards] = useState<any[]>([])
  const [selectedPostBoard, setSelectedPostBoard] = useState('pc-gaming')
  const [reactingPostIds, setReactingPostIds] = useState<Record<number, boolean>>({})

  // New post form state & validation
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('performance')
  const [selectedGame, setSelectedGame] = useState<any>(null)
  const [formErrors, setFormErrors] = useState<{ title?: string; content?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [aiChecking, setAiChecking] = useState(false)
  const [aiCheckResult, setAiCheckResult] = useState<any>(null)

  const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setSoundActive(isSoundEnabled())
  }, [])

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
    fetch(`${apiUrl}/community/boards`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setBoards(data)
        }
      })
      .catch(() => {})

    fetch(`${apiUrl}/community/leaderboard`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.leaderboard)) {
          setLeaderboard(data.leaderboard)
        }
      })
      .catch(() => {})
  }, [])

  const toggleSound = () => {
    const next = !soundActive
    setSoundActive(next)
    setSoundEnabled(next)
    if (next) playNotificationSound('vote')
  }

  const fetchPostsPage = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
      const params = new URLSearchParams({
        sort,
        page: String(targetPage),
        limit: String(PAGE_LIMIT),
      })

      if (activeCategory !== 'all') params.set('category', activeCategory)
      if (selectedBoardFilter !== 'all') params.set('board', selectedBoardFilter)
      if (selectedGameFilter !== 'all') params.set('gameSlug', selectedGameFilter)
      if (debouncedSearch) params.set('q', debouncedSearch)

      try {
        const res = await fetch(`${apiUrl}/community/posts?${params.toString()}`, {
          credentials: 'include',
        })
        if (res.ok) {
          const data = await res.json()
          const fetchedPosts: Post[] = Array.isArray(data?.data) ? data.data : []
          const meta = data?.meta || {}

          if (append) {
            setPosts((prev) => {
              const existingIds = new Set(prev.map((p) => p.id))
              const uniqueNew = fetchedPosts.filter((p) => !existingIds.has(p.id))
              return [...prev, ...uniqueNew]
            })
          } else {
            setPosts(fetchedPosts)
          }

          const current = Number(meta.currentPage || targetPage)
          const last = Number(meta.lastPage || 1)
          setPage(current)
          setHasMore(current < last)
          setTotalPosts(Number(meta.total || fetchedPosts.length))
        }
      } catch {
        // Keep current state
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [sort, activeCategory, selectedBoardFilter, selectedGameFilter, debouncedSearch]
  )

  // Reset and fetch page 1 whenever filters or search change
  useEffect(() => {
    fetchPostsPage(1, false)
  }, [fetchPostsPage])

  // IntersectionObserver for automatic lazy loading on scroll
  useEffect(() => {
    const node = loadMoreTriggerRef.current
    if (!node || !hasMore || loading || loadingMore) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loadingMore && !loading) {
          fetchPostsPage(page + 1, true)
        }
      },
      { rootMargin: '240px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, page, fetchPostsPage])

  // Live WebSocket listener for community posts, reactions, and votes
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333'
    const socket: Socket = io(socketUrl, { transports: ['websocket'] })

    socket.on('new_post', (newPost: Post) => {
      setPosts((prev) => {
        if (prev.some((p) => p.id === newPost.id)) return prev
        return [newPost, ...prev]
      })
      setTotalPosts((prev) => prev + 1)
      playNotificationSound('post')
      toast.info(`Live Intel: "${newPost.title.slice(0, 48)}..." just published!`)
    })

    socket.on(
      'post_reaction_updated',
      (data: { postId: number; helpfulReactionsCount: number; score: number }) => {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === data.postId
              ? { ...p, helpfulReactionsCount: data.helpfulReactionsCount, score: data.score }
              : p
          )
        )
      }
    )

    socket.on('global_post_vote_updated', (data: { postId: number; score: number }) => {
      setPosts((prev) => prev.map((p) => (p.id === data.postId ? { ...p, score: data.score } : p)))
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const handleVotePost = async (postId: number, requestedValue: 1 | -1) => {
    if (!authenticated) {
      toast.warning('Please sign in to ignite (Fire) or freeze (Ice) community posts.')
      return
    }

    const targetPost = posts.find((p) => p.id === postId)
    const currentVote = targetPost?.userVote || 0
    const isRetract = currentVote === requestedValue
    const isSwitch = currentVote !== 0 && currentVote !== requestedValue
    const nextVote = isRetract ? 0 : requestedValue
    const delta = isRetract ? -requestedValue : isSwitch ? requestedValue * 2 : requestedValue

    playNotificationSound(requestedValue === 1 ? 'vote' : 'flag')
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, score: p.score + delta, userVote: nextVote } : p))
    )

    try {
      const res = await api.post('/community/vote', {
        voteableType: 'post',
        voteableId: postId,
        value: requestedValue,
      })
      if (res.data) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, score: res.data.score, userVote: res.data.userVote } : p
          )
        )
      }
    } catch {
      fetchPostsPage(1, false)
    }
  }

  const handleHelpfulReact = async (postId: number) => {
    if (!authenticated) {
      toast.warning('Please sign in to react and award Contributor Rep.')
      return
    }

    if (reactingPostIds[postId]) return
    setReactingPostIds((prev) => ({ ...prev, [postId]: true }))
    playNotificationSound('vote')

    try {
      const res = await api.post(`/community/posts/${postId}/useful`)
      if (res.data) {
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id === postId) {
              return {
                ...p,
                helpfulReactionsCount: res.data.helpfulReactionsCount,
                score: res.data.score,
                userHasReacted: res.data.hasReacted,
              }
            }
            return p
          })
        )
        if (res.data.hasReacted) {
          toast.success('Helpful Rig Reaction submitted! Author earned +10 Contributor Rep.')
        } else {
          toast.info('Helpful Rig Reaction removed.')
        }
      }
    } catch {
      // Keep current state
    } finally {
      setReactingPostIds((prev) => ({ ...prev, [postId]: false }))
    }
  }

  const handleAiCheckAndPolish = async () => {
    if (!title.trim() && !content.trim()) return
    setAiChecking(true)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
      const res = await fetch(apiUrl + '/ai/check-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          gameId: typeof selectedGame?.id === 'number' ? selectedGame.id : null,
          persona: 'friendly_gamer',
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setAiCheckResult(data)
      }
    } catch {}
    setAiChecking(false)
  }

  const validatePostForm = () => {
    const errors: { title?: string; content?: string } = {}
    if (!title.trim()) {
      errors.title = 'Title is required'
    } else if (title.trim().length < 5) {
      errors.title = 'Title must be at least 5 characters'
    } else if (title.trim().length > 300) {
      errors.title = 'Title cannot exceed 300 characters'
    }

    if (!content.trim()) {
      errors.content = 'Technical details are required'
    } else if (content.trim().length < 10) {
      errors.content = 'Details must be at least 10 characters to provide useful gaming telemetry'
    } else if (content.trim().length > 40000) {
      errors.content = 'Details exceed max length limit'
    }

    const nonGamingSpam =
      /\b(casino|crypto casino|slot machine|slots online|online roulette|poker tournament|sports betting|stake\.com|roobet|crypto presale|token presale|forex trading|binary options|payday loan|debt consolidation|essay writing service|write my essay|dissertation help|viagra|cialis|adult dating|escort service)\b/i
    if (nonGamingSpam.test(title + ' ' + content)) {
      errors.content =
        'Post contains non-gaming commercial spam or prohibited off-topic content. GamerBase is dedicated exclusively to gaming, hardware, and PC performance.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleCreatePost = async () => {
    if (!authenticated) {
      toast.warning('Please sign in to publish community intel.')
      return
    }

    if (!validatePostForm()) return

    setSubmitting(true)
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('gamerbase_token') || sessionStorage.getItem('gamerbase_token')
        : null
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'

    if (!token) {
      setFormErrors({ content: 'Your session expired. Please sign in again.' })
      setSubmitting(false)
      return
    }

    try {
      const res = await fetch(`${apiUrl}/community/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          boardSlug: selectedPostBoard,
          title: title.trim(),
          content: content.trim(),
          category,
          gameId: typeof selectedGame?.id === 'number' ? selectedGame.id : null,
          gameSlug: selectedGame?.slug || null,
          type: 'text',
          turnstileToken: 'dev-bypass-token',
        }),
      })

      if (res.ok) {
        const resData = await res.json()
        const postObj = resData.post || resData
        if (postObj && postObj.id) {
          setPosts((prev) => [postObj, ...prev.filter((p) => p.id !== postObj.id)])
          setTotalPosts((prev) => prev + 1)
        } else {
          fetchPostsPage(1, false)
        }
        playNotificationSound('reward')
        setSubmitting(false)
        setOpenModal(false)
        setTitle('')
        setContent('')
        setFormErrors({})
        toast.success('Your Gaming Intel thread has been published across the network!')
      } else {
        const errData = await res.json().catch(() => null)
        if (errData?.suggestedRewrite) {
          setAiCheckResult({
            isValid: false,
            confidenceScore: errData.confidenceScore || 10,
            reason: errData.error,
            suggestedRewrite: errData.suggestedRewrite,
          })
        }
        setFormErrors((prev) => ({
          ...prev,
          content:
            errData?.error ||
            errData?.message ||
            'Could not publish post. Please verify your inputs.',
        }))
        setSubmitting(false)
      }
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        content: 'Network error while publishing post. Please try again.',
      }))
      setSubmitting(false)
    }
  }

  return (
    <MainLayout>
      {/* Top Banner Header */}
      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ md: 'center' }}
            spacing={2}
          >
            <Box>
              <Chip
                label="COMMUNITY-POWERED GAMING INTELLIGENCE • REAL-TIME FEED"
                color="primary"
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: 10,
                  letterSpacing: 1,
                  mb: 1.5,
                  bgcolor: 'background.paper',
                  border: '1px solid rgba(0, 240, 255, 0.4)',
                }}
              />
              <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 0.5 }}>
                Gamer Intelligence & Optimization Deck
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 750 }}>
                High-signal technical threads, frametime pacing diagnostics, driver regression
                workarounds, and telemetry submissions tagged with verified PC specifications across{' '}
                <Box component="span" sx={{ color: 'primary.main', fontWeight: 800 }}>
                  g/optimizations
                </Box>
                ,{' '}
                <Box component="span" sx={{ color: 'primary.main', fontWeight: 800 }}>
                  g/pc-gaming
                </Box>
                , and{' '}
                <Box component="span" sx={{ color: 'primary.main', fontWeight: 800 }}>
                  g/telemetry
                </Box>
                .
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5} alignItems="center">
              <Tooltip
                title={
                  soundActive
                    ? 'Notification sound enabled (Click to mute)'
                    : 'Notification sound muted (Click to enable)'
                }
              >
                <IconButton
                  onClick={toggleSound}
                  sx={{
                    border: '1px solid',
                    borderColor: soundActive ? 'primary.main' : 'divider',
                    color: soundActive ? 'primary.main' : 'text.disabled',
                    bgcolor: 'background.paper',
                  }}
                >
                  {soundActive ? <VolumeUpIcon /> : <VolumeOffIcon />}
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                size="large"
                startIcon={<AddIcon />}
                onClick={() => {
                  if (!authenticated) {
                    toast.warning('Please sign in to publish new community intel.')
                    return
                  }
                  setFormErrors({})
                  setOpenModal(true)
                }}
                sx={{ fontWeight: 800, textTransform: 'none', px: 3.5, whiteSpace: 'nowrap' }}
              >
                Post Gaming Intel
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="community_top" />



        <Grid container spacing={4}>
          {/* Main Feed Column */}
          <Grid item xs={12} lg={8}>
            {/* Search & Multi-Filter Control Deck */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                mb: 2,
                borderRadius: 2.5,
                bgcolor: 'background.paper',
                borderColor: 'divider',
              }}
            >
              <Grid container spacing={1.5} alignItems="center">
                <Grid item xs={12} sm={7}>
                  <TextField
                    fullWidth
                    size="small"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search discussions by game, title, GPU/CPU, or stutter fix..."
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: searchInput ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearchInput('')}>
                            <ClearIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={5}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Channel / Board"
                    value={selectedBoardFilter}
                    onChange={(e) => setSelectedBoardFilter(e.target.value)}
                  >
                    <MenuItem value="all">🌐 All Channels (Global Feed)</MenuItem>
                    {boards.length > 0 ? (
                      boards.map((b) => (
                        <MenuItem key={b.id || b.slug} value={b.slug}>
                          g/{b.slug} — {b.name}
                        </MenuItem>
                      ))
                    ) : (
                      <>
                        <MenuItem value="pc-gaming">g/pc-gaming — PC Gaming & Hardware</MenuItem>
                        <MenuItem value="stutter-fixes">g/stutter-fixes — Shader Stutter Fixes</MenuItem>
                        <MenuItem value="gpu-benchmarks">g/gpu-benchmarks — GPU Benchmarks</MenuItem>
                      </>
                    )}
                  </TextField>
                </Grid>
              </Grid>

              {(selectedGameFilter !== 'all' || debouncedSearch || selectedBoardFilter !== 'all' || activeCategory !== 'all') && (
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mt: 1.5, pt: 1.5, borderTop: '1px dashed', borderColor: 'divider' }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                    Active Filters ({totalPosts} matches):
                  </Typography>
                  {selectedGameFilter !== 'all' && (
                    <Chip
                      size="small"
                      color="info"
                      icon={<SportsEsportsIcon fontSize="small" />}
                      label={`Game: ${selectedGameFilter}`}
                      onDelete={() => setSelectedGameFilter('all')}
                      sx={{ fontWeight: 800, fontSize: 11 }}
                    />
                  )}
                  {selectedBoardFilter !== 'all' && (
                    <Chip
                      size="small"
                      color="primary"
                      label={`Board: g/${selectedBoardFilter}`}
                      onDelete={() => setSelectedBoardFilter('all')}
                      sx={{ fontWeight: 800, fontSize: 11 }}
                    />
                  )}
                  {activeCategory !== 'all' && (
                    <Chip
                      size="small"
                      color={CATEGORY_MAP[activeCategory]?.color || 'primary'}
                      label={CATEGORY_MAP[activeCategory]?.label || activeCategory}
                      onDelete={() => setActiveCategory('all')}
                      sx={{ fontWeight: 800, fontSize: 11 }}
                    />
                  )}
                  {debouncedSearch && (
                    <Chip
                      size="small"
                      label={`Search: "${debouncedSearch}"`}
                      onDelete={() => setSearchInput('')}
                      sx={{ fontWeight: 800, fontSize: 11 }}
                    />
                  )}
                  <Button
                    size="small"
                    color="inherit"
                    onClick={() => {
                      setSearchInput('')
                      setSelectedBoardFilter('all')
                      setSelectedGameFilter('all')
                      setActiveCategory('all')
                    }}
                    sx={{ fontSize: 11, fontWeight: 800, textTransform: 'none', ml: 'auto' }}
                  >
                    Reset All
                  </Button>
                </Stack>
              )}
            </Paper>

            {/* Intel Category Pills & Sorting Bar */}
            <Paper
              variant="outlined"
              sx={{
                p: 1.5,
                mb: 3,
                borderRadius: 2,
                bgcolor: 'background.paper',
                borderColor: 'divider',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1.25,
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {Object.entries(CATEGORY_MAP).map(([key, cat]) => (
                  <Chip
                    key={key}
                    icon={cat.icon}
                    label={cat.label}
                    variant={activeCategory === key ? 'filled' : 'outlined'}
                    color={activeCategory === key ? cat.color : 'default'}
                    onClick={() => setActiveCategory(key)}
                    sx={{
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontSize: 11,
                      borderColor: 'divider',
                    }}
                  />
                ))}
              </Stack>

              <Tabs
                value={sort}
                onChange={(_, val) => setSort(val)}
                sx={{
                  minHeight: 36,
                  '& .MuiTab-root': { minHeight: 36, py: 0.5, px: 1.5, fontWeight: 800, fontSize: 12 },
                }}
              >
                <Tab icon={<WhatshotIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Hot" value="hot" />
                <Tab icon={<TrendingUpIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Top" value="top" />
                <Tab icon={<AccessTimeIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Newest" value="new" />
              </Tabs>
            </Paper>

            {loading ? (
              <PostFeedSkeleton count={4} />
            ) : (
              <Stack spacing={2.5}>
                {posts.map((post) => {
                  const categoryMeta =
                    CATEGORY_MAP[post.category || 'performance'] || CATEGORY_MAP.performance
                  const authorSlug = toUsernameSlug(post.author)
                  const authorProfileUrl = getUserProfileUrl(post.author)
                  const authorAvatar = getGravatarUrl(post.author?.avatarUrl, authorSlug)

                  return (
                    <Card
                      key={post.id}
                      variant="outlined"
                      sx={{
                        display: 'flex',
                        borderRadius: 2.5,
                        bgcolor: 'background.paper',
                        borderColor: post.isSolution ? 'success.main' : 'divider',
                        boxShadow: post.isSolution ? '0 0 14px rgba(16, 185, 129, 0.1)' : undefined,
                        transition: 'border-color 0.2s, box-shadow 0.2s',
                        '&:hover': {
                          borderColor: 'primary.main',
                          boxShadow: 4,
                        },
                        overflow: 'hidden',
                      }}
                    >
                      {/* Reddit-style Vertical Vote Column */}
                      <Box
                        sx={{
                          width: 52,
                          bgcolor: 'background.neutral',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          py: 2,
                          px: 0.5,
                          flexShrink: 0,
                          borderRight: '1px solid',
                          borderColor: 'divider',
                        }}
                      >
                        <Tooltip
                          title={
                            post.userVote === 1
                              ? 'On Fire! 🔥 (Ignited) — Click to extinguish'
                              : 'Ignite (Fire) 🔥 — Verified intel & high performance'
                          }
                          arrow
                          placement="top"
                        >
                          <IconButton
                            size="small"
                            onClick={() => handleVotePost(post.id, 1)}
                            aria-label="Ignite Fire Upvote"
                            sx={{
                              color: post.userVote === 1 ? '#FF5722' : 'text.secondary',
                              bgcolor:
                                post.userVote === 1 ? 'rgba(255, 87, 34, 0.16)' : 'transparent',
                              filter:
                                post.userVote === 1
                                  ? 'drop-shadow(0 0 7px rgba(255, 87, 34, 0.75))'
                                  : 'none',
                              transition: 'all 0.2s',
                              '&:hover': {
                                color: '#FF5722',
                                bgcolor: 'rgba(255, 87, 34, 0.22)',
                                filter: 'drop-shadow(0 0 9px rgba(255, 87, 34, 0.9))',
                              },
                            }}
                          >
                            <WhatshotIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title={`${post.score} Intel Heat`} arrow placement="right">
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 900,
                              my: 0.5,
                              fontSize: 12,
                              color:
                                post.userVote === 1
                                  ? '#FF5722'
                                  : post.userVote === -1
                                    ? '#00F0FF'
                                    : 'text.primary',
                              textShadow:
                                post.userVote === 1
                                  ? '0 0 8px rgba(255, 87, 34, 0.5)'
                                  : post.userVote === -1
                                    ? '0 0 8px rgba(0, 240, 255, 0.5)'
                                    : 'none',
                            }}
                          >
                            {post.score}
                          </Typography>
                        </Tooltip>

                        <Tooltip
                          title={
                            post.userVote === -1
                              ? 'Frozen! ❄️ (Ice) — Click to thaw'
                              : 'Freeze (Ice) ❄️ — Stutters, inaccurate or unhelpful'
                          }
                          arrow
                          placement="bottom"
                        >
                          <IconButton
                            size="small"
                            onClick={() => handleVotePost(post.id, -1)}
                            aria-label="Freeze Ice Downvote"
                            sx={{
                              color: post.userVote === -1 ? '#00F0FF' : 'text.secondary',
                              bgcolor:
                                post.userVote === -1 ? 'rgba(0, 240, 255, 0.16)' : 'transparent',
                              filter:
                                post.userVote === -1
                                  ? 'drop-shadow(0 0 7px rgba(0, 240, 255, 0.75))'
                                  : 'none',
                              transition: 'all 0.2s',
                              '&:hover': {
                                color: '#00F0FF',
                                bgcolor: 'rgba(0, 240, 255, 0.22)',
                                filter: 'drop-shadow(0 0 9px rgba(0, 240, 255, 0.9))',
                              },
                            }}
                          >
                            <AcUnitIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>

                      {/* Post Card Content */}
                      <Box sx={{ flexGrow: 1, p: { xs: 2.5, md: 3 }, minWidth: 0 }}>
                        {/* Header Row: Channel + Specific Discussion Badge + Game Badge + Solution Badge + Rig Tag HUD */}
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          justifyContent="space-between"
                          alignItems={{ sm: 'center' }}
                          spacing={1}
                          sx={{ mb: 1.5 }}
                        >
                          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Chip
                              label={`g/${post.board?.slug || 'pc-gaming'}`}
                              size="small"
                              color="primary"
                              onClick={() => setSelectedBoardFilter(post.board?.slug || 'pc-gaming')}
                              sx={{ fontWeight: 800, fontSize: 10, height: 22, cursor: 'pointer' }}
                            />

                            {/* Specific Discussion Type Badge */}
                            <Chip
                              icon={categoryMeta.icon}
                              label={categoryMeta.badgeLabel}
                              size="small"
                              color={categoryMeta.color}
                              variant="outlined"
                              onClick={() => setActiveCategory(post.category || 'performance')}
                              sx={{
                                fontWeight: 900,
                                fontSize: 10,
                                height: 22,
                                letterSpacing: 0.4,
                                cursor: 'pointer',
                              }}
                            />

                            {/* Specific Game Discussion Badge */}
                            {post.game && (
                              <Tooltip title={`View ${post.game.title} Specs, Crack Status & Discussions`}>
                                <Chip
                                  component={Link}
                                  href={`/games/${post.game.slug}`}
                                  clickable
                                  icon={<SportsEsportsIcon sx={{ fontSize: '14px !important' }} />}
                                  label={`🎮 ${post.game.title}`}
                                  size="small"
                                  sx={{
                                    height: 22,
                                    fontWeight: 900,
                                    fontSize: 10.5,
                                    bgcolor: 'rgba(0, 240, 255, 0.14)',
                                    color: '#00F0FF',
                                    border: '1px solid rgba(0, 240, 255, 0.45)',
                                    textDecoration: 'none',
                                    '&:hover': {
                                      bgcolor: 'rgba(0, 240, 255, 0.24)',
                                    },
                                  }}
                                />
                              </Tooltip>
                            )}

                            {post.isSolution && (
                              <Chip
                                icon={<CheckCircleIcon sx={{ fontSize: 14 }} />}
                                label="VERIFIED FRAME FIX"
                                color="success"
                                size="small"
                                sx={{ fontWeight: 900, fontSize: 10, letterSpacing: 0.5, height: 22 }}
                              />
                            )}
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                              {fRelativeOrDate(post.createdAt)}
                            </Typography>
                          </Stack>

                          {/* Author Hardware Tag */}
                          {post.author?.hardwareProfile && (
                            <Chip
                              icon={<SpeedIcon sx={{ fontSize: 14 }} />}
                              label={`${post.author.hardwareProfile.gpuModel || 'GPU'} • ${post.author.hardwareProfile.cpuModel || 'CPU'}`}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                fontSize: 10,
                                fontFamily: 'monospace',
                                bgcolor: 'background.neutral',
                                color: 'text.primary',
                                border: '1px solid rgba(0, 240, 255, 0.3)',
                                maxWidth: { xs: '100%', sm: 260 },
                                '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                              }}
                            />
                          )}
                        </Stack>

                        {/* Post Title & Content */}
                        <Typography
                          variant="h6"
                          component={Link}
                          href={`/community/${post.board?.slug || 'pc-gaming'}/${post.slug}`}
                          sx={{
                            fontWeight: 800,
                            color: 'text.primary',
                            textDecoration: 'none',
                            display: 'block',
                            mb: 1.25,
                            lineHeight: 1.35,
                            '&:hover': { color: 'primary.main' },
                          }}
                        >
                          {post.title}
                        </Typography>

                        <Typography
                          variant="body2"
                          sx={{
                            color: 'text.secondary',
                            lineHeight: 1.6,
                            mb: 2.5,
                          }}
                        >
                          {post.content}
                        </Typography>

                        {/* Footer Row: Gamer Profile, Helpful Reaction, Replies */}
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          justifyContent="space-between"
                          alignItems={{ sm: 'center' }}
                          spacing={1.5}
                          sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}
                        >
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Avatar
                              component={Link}
                              href={authorProfileUrl}
                              src={authorAvatar}
                              alt={authorSlug}
                              sx={{
                                width: 28,
                                height: 28,
                                bgcolor: 'primary.dark',
                                fontSize: 12,
                                fontWeight: 800,
                                textDecoration: 'none',
                                cursor: 'pointer',
                              }}
                            >
                              {authorSlug.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Tooltip title={`View u/${authorSlug}'s profile`}>
                                  <Typography
                                    component={Link}
                                    href={authorProfileUrl}
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 800,
                                      fontSize: 13,
                                      color: 'text.primary',
                                      textDecoration: 'none',
                                      '&:hover': {
                                        color: 'primary.main',
                                        textDecoration: 'underline',
                                      },
                                    }}
                                  >
                                    u/{authorSlug}
                                  </Typography>
                                </Tooltip>
                                <Chip
                                  label={post.author?.rankTier || 'Rig Builder'}
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: 9,
                                    fontWeight: 900,
                                    bgcolor: 'rgba(0, 240, 255, 0.1)',
                                    color: '#00F0FF',
                                    border: '1px solid rgba(0, 240, 255, 0.3)',
                                  }}
                                />
                              </Stack>
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                                {post.author?.karma || 0} Rep Points • Contributor
                              </Typography>
                            </Box>
                          </Stack>

                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Button
                              size="small"
                              variant={post.userHasReacted ? 'contained' : 'outlined'}
                              color="primary"
                              startIcon={
                                <BoltIcon sx={{ color: post.userHasReacted ? '#000' : '#00F0FF' }} />
                              }
                              onClick={() => handleHelpfulReact(post.id)}
                              disabled={!!reactingPostIds[post.id]}
                              sx={{
                                fontWeight: 800,
                                fontSize: 12,
                                textTransform: 'none',
                                whiteSpace: 'nowrap',
                                borderColor: 'rgba(0, 240, 255, 0.4)',
                              }}
                            >
                              Helpful Rig Fix ({post.helpfulReactionsCount || post.score || 0})
                            </Button>

                            <Button
                              size="small"
                              color="inherit"
                              startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: 16 }} />}
                              component={Link}
                              href={`/community/${post.board?.slug || 'pc-gaming'}/${post.slug}`}
                              sx={{
                                textTransform: 'none',
                                color: 'text.secondary',
                                fontWeight: 700,
                                fontSize: 12,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {post.commentsCount} Replies
                            </Button>
                          </Stack>
                        </Stack>
                      </Box>
                    </Card>
                  )
                })}

                {posts.length === 0 && (
                  <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2.5 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700, mb: 1.5 }}>
                      No discussions match your current search or filter criteria.
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => {
                        setSearchInput('')
                        setSelectedBoardFilter('all')
                        setSelectedGameFilter('all')
                        setActiveCategory('all')
                      }}
                    >
                      Clear Filters
                    </Button>
                  </Paper>
                )}

                {/* Lazy Loading Sentinel & Manual Load More Button */}
                <Box ref={loadMoreTriggerRef} sx={{ py: 1, textAlign: 'center' }}>
                  {loadingMore && (
                    <Stack direction="row" spacing={1.5} justifyContent="center" alignItems="center" sx={{ py: 2 }}>
                      <CircularProgress size={22} color="primary" />
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                        Loading more community discussions...
                      </Typography>
                    </Stack>
                  )}

                  {!loadingMore && hasMore && (
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={() => fetchPostsPage(page + 1, true)}
                      sx={{ fontWeight: 800, textTransform: 'none', px: 4 }}
                    >
                      Load More Discussions ({posts.length} of {totalPosts})
                    </Button>
                  )}

                  {!hasMore && posts.length > 0 && (
                    <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700 }}>
                      Showing all {posts.length} discussions
                    </Typography>
                  )}
                </Box>
              </Stack>
            )}
          </Grid>

          {/* Gamer Leaderboard & Rig Rankings Sidebar */}
          <Grid item xs={12} lg={4}>
            {/* Contributor Rankings Card */}
            <Card
              variant="outlined"
              sx={{ borderRadius: 2.5, mb: 3, bgcolor: 'background.paper', borderColor: 'divider' }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <EmojiEventsIcon sx={{ color: '#F59E0B' }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                    Top Rig Contributors
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5, fontSize: 13 }}>
                  Ranked by useful submissions: verified telemetry benchmarks (+25 Rep), solved
                  stutter fixes (+15 Rep), and community consensus votes.
                </Typography>

                <Stack spacing={2} sx={{ mb: 2.5 }}>
                  {leaderboard.map((c, idx) => {
                    const handleSlug = toUsernameSlug(c.username || c.fullName)
                    const profileUrl = getUserProfileUrl(handleSlug)
                    const avatarUrl = getGravatarUrl(c.avatarUrl, handleSlug)

                    return (
                      <Box
                        key={c.id ? `lead-${c.id}` : `lead-${c.rank || idx}`}
                        sx={{
                          p: 1.5,
                          borderRadius: 2,
                          bgcolor: 'background.neutral',
                          border: '1px solid',
                          borderColor: c.rank === 1 ? 'rgba(245, 158, 11, 0.4)' : 'divider',
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 0.75 }}
                        >
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Chip
                              label={`#${c.rank}`}
                              size="small"
                              sx={{
                                height: 20,
                                fontWeight: 900,
                                fontSize: 11,
                                bgcolor:
                                  c.rank === 1 ? '#F59E0B' : c.rank === 2 ? '#8B5CF6' : '#3B82F6',
                                color: '#fff',
                              }}
                            />
                            <Avatar
                              component={Link}
                              href={profileUrl}
                              src={avatarUrl}
                              alt={handleSlug}
                              sx={{ width: 22, height: 22 }}
                            />
                            <Tooltip title={`View u/${handleSlug}'s profile`}>
                              <Typography
                                component={Link}
                                href={profileUrl}
                                variant="subtitle2"
                                sx={{
                                  fontWeight: 800,
                                  color: 'text.primary',
                                  textDecoration: 'none',
                                  '&:hover': {
                                    color: 'primary.main',
                                    textDecoration: 'underline',
                                  },
                                }}
                              >
                                u/{handleSlug}
                              </Typography>
                            </Tooltip>
                          </Stack>
                          <Typography variant="caption" sx={{ fontWeight: 900, color: 'primary.main' }}>
                            {c.contributorScore.toLocaleString()} Rep
                          </Typography>
                        </Stack>

                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography
                            variant="caption"
                            sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: 11 }}
                          >
                            {c.hardwareProfile?.gpuModel || 'RTX Rig'} •{' '}
                            {c.hardwareProfile?.cpuModel || 'CPU'}
                          </Typography>
                          <Chip
                            label={c.rankTier}
                            size="small"
                            sx={{ height: 16, fontSize: 9, fontWeight: 800 }}
                          />
                        </Stack>
                      </Box>
                    )
                  })}
                </Stack>

                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  component={Link}
                  href={authenticated ? paths.dashboard.discussions : paths.auth.signUp}
                  sx={{ fontWeight: 800, textTransform: 'none', py: 1.25, whiteSpace: 'nowrap' }}
                >
                  {authenticated ? 'My Discussion Posts' : 'Join & Submit Telemetry'}
                </Button>
              </CardContent>
            </Card>

            {/* Reputation Rules Card */}
            <Card
              variant="outlined"
              sx={{ borderRadius: 2.5, bgcolor: 'background.paper', borderColor: 'divider' }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 900, mb: 1 }}>
                  Rig Rank Tiers
                </Typography>
                <Stack spacing={1} sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      Rig Overlord
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#F59E0B', fontWeight: 800 }}>
                      10,000+ Rep
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      Silicon Master
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#8B5CF6', fontWeight: 800 }}>
                      5,000 - 9,999 Rep
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      Benchmark Architect
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#3B82F6', fontWeight: 800 }}>
                      2,500 - 4,999 Rep
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      Telemetry Veteran
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 800 }}>
                      1,000 - 2,499 Rep
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      PC Rig Builder
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
                      250 - 999 Rep
                    </Typography>
                  </Box>
                </Stack>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', display: 'block', fontStyle: 'italic' }}
                >
                  Submit verified benchmark runs or post confirmed game stutter fixes to earn
                  community prestige.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Create Discussion Modal with Client-Side Validation */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Create Post in Gaming Community</DialogTitle>
        <DialogContent dividers>
          <Box
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 2,
              bgcolor: (t: any) => alpha(t.palette.primary.main, 0.08),
              border: '1px solid',
              borderColor: (t: any) => alpha(t.palette.primary.main, 0.25),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Iconify icon="solar:users-group-two-rounded-bold" width={20} />
              </Box>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  Need teammates or want to host a live squad lobby?
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Create a matchmaking room with country/language filters and real-time in-lobby chat.
                </Typography>
              </Box>
            </Stack>
            <Button
              variant="contained"
              color="primary"
              size="small"
              startIcon={<Iconify icon="solar:rocket-bold" />}
              onClick={() => {
                setOpenModal(false);
                setSquadDialogOpen(true);
              }}
              sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}
            >
              Host Squad Lobby
            </Button>
          </Box>

          <Alert severity="info" sx={{ mb: 2.5, fontSize: 13, borderRadius: 1.5 }}>
            <strong>Gaming & Hardware Platform:</strong> All posts must adhere to video games, PC
            hardware/specs, frame rate optimization, DRM status, or gaming intel. Non-gaming and
            commercial spam posts will be rejected.
          </Alert>
          {aiCheckResult && (
            <Alert
              severity={aiCheckResult.isValid ? 'success' : 'warning'}
              sx={{ mb: 2, borderRadius: 1.5 }}
              action={
                aiCheckResult.suggestedRewrite ? (
                  <Button
                    color="inherit"
                    size="small"
                    sx={{ fontWeight: 800 }}
                    onClick={() => {
                      setTitle(aiCheckResult.suggestedRewrite.title)
                      setContent(aiCheckResult.suggestedRewrite.content)
                      setFormErrors({})
                    }}
                  >
                    Apply Suggested Polish
                  </Button>
                ) : undefined
              }
            >
              <strong>
                Community Standards & Relevance Check ({aiCheckResult.confidenceScore ?? 90}% Gaming Relevance):
              </strong>{' '}
              {aiCheckResult.isValid
                ? 'Verified gaming and hardware discussion! Ready to publish.'
                : aiCheckResult.reason ||
                  'This draft appears off-topic. Click Apply Suggested Polish to frame it around gaming and PC performance.'}
            </Alert>
          )}

          <Stack spacing={2.5}>
            <TextField
              select
              label="Target Community Thread / Board"
              value={selectedPostBoard}
              onChange={(e) => setSelectedPostBoard(e.target.value)}
              fullWidth
              helperText="Select which gaming community thread this post belongs to"
            >
              {boards.length > 0 ? (
                boards.map((b) => (
                  <MenuItem key={b.id || b.slug} value={b.slug}>
                    {b.name}
                  </MenuItem>
                ))
              ) : (
                <>
                  <MenuItem value="pc-gaming">PC Gaming & Hardware</MenuItem>
                  <MenuItem value="stutter-fixes">Shader Stutter & Crash Fixes</MenuItem>
                  <MenuItem value="gpu-benchmarks">GPU & Hardware Benchmarks</MenuItem>
                </>
              )}
            </TextField>

            <TextField
              select
              label="Intel Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
            >
              <MenuItem value="game_discussion">🎮 Game Discussion & Reviews</MenuItem>
              <MenuItem value="performance">🚀 FPS & Performance Optimization</MenuItem>
              <MenuItem value="stutter_fix">🐛 Stutter, Crash & DirectStorage Fix</MenuItem>
              <MenuItem value="optimal_settings">🎮 Optimal Visuals vs FPS Settings</MenuItem>
              <MenuItem value="modding">⚙️ Engine INI & Ultra Modding</MenuItem>
            </TextField>

            <GameLookupAutocomplete
              label="Related Game (Optional - Attaches Game Badge to Discussion)"
              placeholder="Search game to link telemetry (e.g. Cyberpunk 2077, Elden Ring)..."
              value={selectedGame}
              onChange={(g) => setSelectedGame(g)}
            />

            <TextField
              label="Discussion Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (formErrors.title) {
                  setFormErrors((prev) => ({ ...prev, title: undefined }))
                }
              }}
              error={!!formErrors.title}
              helperText={formErrors.title || 'Minimum 5 characters'}
              placeholder="e.g. FSR 3.1 Frame Gen with DLSS Quality: Frametime Stability Analysis"
              fullWidth
              required
            />

            <TextField
              label="Intel Details & Tested Rig Specifications"
              multiline
              rows={6}
              value={content}
              onChange={(e) => {
                setContent(e.target.value)
                if (formErrors.content) {
                  setFormErrors((prev) => ({ ...prev, content: undefined }))
                }
              }}
              error={!!formErrors.content}
              helperText={
                formErrors.content ||
                'Minimum 20 characters describing settings, frametimes, and hardware specs'
              }
              placeholder="Share your testing methodology, 1% low frametimes, graphics card drivers, and settings tweaks..."
              fullWidth
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button
            variant="outlined"
            color="info"
            onClick={handleAiCheckAndPolish}
            disabled={aiChecking || (!title.trim() && !content.trim())}
            sx={{ fontWeight: 800, mr: 'auto' }}
          >
            {aiChecking ? 'Checking...' : 'Review & Polish Draft'}
          </Button>
          <Button
            variant={"soft" as any}
            color="primary"
            startIcon={<Iconify icon="solar:users-group-two-rounded-bold" />}
            onClick={() => {
              setOpenModal(false);
              setSquadDialogOpen(true);
            }}
            sx={{ fontWeight: 800, mr: 1 }}
          >
            Host Squad Lobby Instead
          </Button>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreatePost}
            disabled={submitting}
            sx={{ fontWeight: 800 }}
          >
            {submitting ? <CircularProgress size={20} /> : 'Publish Intel'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Host Squad Lobby Dialog */}
      <CreateSquadDialog
        open={squadDialogOpen}
        onClose={() => setSquadDialogOpen(false)}
        defaultGameName={
          selectedGame
            ? typeof selectedGame === 'string'
              ? selectedGame
              : selectedGame.title || ''
            : 'PUBG: BATTLEGROUNDS'
        }
      />
    </MainLayout>
  )
}
