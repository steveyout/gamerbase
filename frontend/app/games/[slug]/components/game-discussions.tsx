'use client'
import Link from 'next/link';

import { useState, useEffect, useRef, useCallback } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'
import { PostFeedSkeleton } from 'src/components/community/community-skeleton'

import ForumIcon from '@mui/icons-material/Forum'
import SpeedIcon from '@mui/icons-material/Speed'
import BugReportIcon from '@mui/icons-material/BugReport'
import TuneIcon from '@mui/icons-material/Tune'
import ConstructionIcon from '@mui/icons-material/Construction'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import BoltIcon from '@mui/icons-material/Bolt'
import AddCommentIcon from '@mui/icons-material/AddComment'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'

import { RouterLink } from 'src/routes/components'
import { fRelativeOrDate } from 'src/utils/format-time'
import { toUsernameSlug, getUserProfileUrl, getGravatarUrl } from 'src/utils/user-url'

// ----------------------------------------------------------------------

interface GameDiscussionsProps {
  gameSlug: string
  gameTitle: string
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
  game_discussion: {
    label: 'Game Discussion',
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
    badgeLabel: 'ENGINE INI / MODDING',
    icon: <ConstructionIcon fontSize="small" />,
    color: 'secondary',
  },
  general: {
    label: 'General Discussion',
    badgeLabel: 'GENERAL',
    icon: <ForumIcon fontSize="small" />,
    color: 'info',
  },
}

const PAGE_LIMIT = 6

export function GameDiscussions({ gameSlug, gameTitle }: GameDiscussionsProps) {
  const [discussions, setDiscussions] = useState<any[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'helpful' | 'newest' | 'solutions'>('helpful')
  const [searchInput, setSearchInput] = useState<string>('')
  const [debouncedSearch, setDebouncedSearch] = useState<string>('')

  const [page, setPage] = useState<number>(1)
  const [hasMore, setHasMore] = useState<boolean>(false)
  const [totalDiscussions, setTotalDiscussions] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(true)
  const [loadingMore, setLoadingMore] = useState<boolean>(false)

  const [openModal, setOpenModal] = useState<boolean>(false)
  const [userToken, setUserToken] = useState<string | null>(null)
  const [boards, setBoards] = useState<any[]>([])
  const [selectedBoard, setSelectedBoard] = useState<string>('pc-gaming')
  const [reactingIds, setReactingIds] = useState<Record<number, boolean>>({})

  // New discussion form & validation
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('performance')
  const [formErrors, setFormErrors] = useState<{ title?: string; content?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  // Load user session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token =
        localStorage.getItem('gamerbase_token') || sessionStorage.getItem('gamerbase_token')
      setUserToken(token)
    }
  }, [])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
        const res = await fetch(`${apiUrl}/community/boards`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data) && data.length > 0) setBoards(data)
        }
      } catch {}
    }
    fetchBoards()
  }, [])

  // Fetch paginated discussions from backend
  const fetchDiscussionsPage = useCallback(
    async (targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }

      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
        const params = new URLSearchParams({
          category: activeCategory,
          sort: sortBy,
          page: String(targetPage),
          limit: String(PAGE_LIMIT),
        })
        if (debouncedSearch) params.set('q', debouncedSearch)

        const res = await fetch(
          `${apiUrl}/community/games/${gameSlug}/discussions?${params.toString()}`
        )
        if (res.ok) {
          const data = await res.json()
          const list = Array.isArray(data.discussions) ? data.discussions : []
          const meta = data.meta || {}

          if (append) {
            setDiscussions((prev) => {
              const ids = new Set(prev.map((d) => d.id))
              return [...prev, ...list.filter((d: any) => !ids.has(d.id))]
            })
          } else {
            setDiscussions(list)
          }

          const current = Number(meta.currentPage || targetPage)
          const last = Number(meta.lastPage || 1)
          setPage(current)
          setHasMore(current < last)
          setTotalDiscussions(Number(meta.total || list.length))
        }
      } catch {
        // Keep current list on transient error
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [gameSlug, activeCategory, sortBy, debouncedSearch]
  )

  useEffect(() => {
    fetchDiscussionsPage(1, false)
  }, [fetchDiscussionsPage])

  // Lazy load on scroll via IntersectionObserver
  useEffect(() => {
    const node = loadMoreRef.current
    if (!node || !hasMore || loading || loadingMore) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loading && !loadingMore) {
          fetchDiscussionsPage(page + 1, true)
        }
      },
      { rootMargin: '200px' }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, page, fetchDiscussionsPage])

  const handleHelpfulReact = async (id: number) => {
    if (reactingIds[id]) return

    if (!userToken) {
      setSuccessMessage('Please sign in to react and award Contributor Rep.')
      setTimeout(() => setSuccessMessage(''), 3000)
      return
    }

    setReactingIds((prev) => ({ ...prev, [id]: true }))

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
      const res = await fetch(`${apiUrl}/community/posts/${id}/useful`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userToken}`,
          'Content-Type': 'application/json',
        },
      })

      if (res.ok) {
        const data = await res.json()
        setDiscussions((prev) =>
          prev.map((d) =>
            d.id === id
              ? {
                  ...d,
                  helpfulReactionsCount: data.helpfulReactionsCount,
                  userHasReacted: data.hasReacted,
                }
              : d
          )
        )
      }
    } catch {
      // Retain current state
    } finally {
      setReactingIds((prev) => ({ ...prev, [id]: false }))
    }
  }

  const validateForm = () => {
    const errors: { title?: string; content?: string } = {}
    if (!title.trim()) {
      errors.title = 'Discussion title is required'
    } else if (title.trim().length < 5) {
      errors.title = 'Title must be at least 5 characters'
    } else if (title.trim().length > 300) {
      errors.title = 'Title cannot exceed 300 characters'
    }

    if (!content.trim()) {
      errors.content = 'Technical details are required'
    } else if (content.trim().length < 15) {
      errors.content = 'Details must be at least 15 characters to be helpful'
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

  const handleCreateDiscussion = async () => {
    if (!userToken) {
      setFormErrors({ content: 'Please sign in to post a performance tip.' })
      return
    }

    if (!validateForm()) return

    setSubmitting(true)

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
      const res = await fetch(`${apiUrl}/community/games/${gameSlug}/discussions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${userToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          category,
          boardSlug: selectedBoard,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const postObj = data.discussion || data
        if (postObj && postObj.id) {
          setDiscussions((prev) => [postObj, ...prev])
          setTotalDiscussions((prev) => prev + 1)
        }
        setSubmitting(false)
        setOpenModal(false)
        setTitle('')
        setContent('')
        setFormErrors({})
        setSuccessMessage('Your discussion post was submitted!')
        setTimeout(() => setSuccessMessage(''), 4000)
      } else {
        const errData = await res.json().catch(() => null)
        setFormErrors((prev: any) => ({
          ...prev,
          content:
            errData?.error ||
            errData?.message ||
            'All posts must adhere to gaming and hardware topics.',
        }))
        setSubmitting(false)
      }
    } catch {
      setFormErrors((prev: any) => ({
        ...prev,
        content: 'Network error while submitting discussion. Please try again.',
      }))
      setSubmitting(false)
    }
  }

  return (
    <Box sx={{ my: 6 }}>
      {/* Header Deck */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ md: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 0.5 }}>
            <Box
              sx={{
                p: 0.75,
                borderRadius: 1,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
              }}
            >
              <ForumIcon fontSize="small" />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {gameTitle} Community Discussions &amp; Fixes
            </Typography>
            <Chip
              icon={<SportsEsportsIcon sx={{ fontSize: '14px !important' }} />}
              label={`${gameTitle} Discussions`}
              size="small"
              color="info"
              sx={{ fontWeight: 600, fontSize: 11 }}
            />
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Crowdsourced shader stutter solutions, optimal graphics settings, driver regression
            workarounds, and PC performance discussions.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddCommentIcon />}
            onClick={() => {
              setFormErrors({})
              setOpenModal(true)
            }}
            sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap' }}
          >
            Post Performance Tip
          </Button>
        </Stack>
      </Stack>

      {successMessage && (
        <Alert severity="success" sx={{ mb: 3, fontWeight: 700 }}>
          {successMessage}
        </Alert>
      )}

      {/* Search & Category Filter Bar */}
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2.5,
          bgcolor: 'background.neutral',
          borderColor: 'divider',
        }}
      >
        <Stack spacing={2}>
          <TextField
            fullWidth
            size="small"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={`Search ${gameTitle} discussions by keyword, stutter fix, or GPU/CPU...`}
            sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary', fontSize: 19 }} />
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

          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ md: 'center' }}
            spacing={1.5}
          >
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label="All Posts"
                variant={activeCategory === 'all' ? 'filled' : 'outlined'}
                color={activeCategory === 'all' ? 'primary' : 'default'}
                onClick={() => setActiveCategory('all')}
                sx={{ fontWeight: 800, cursor: 'pointer' }}
              />
              {Object.entries(CATEGORY_MAP).map(([key, cat]) => (
                <Chip
                  key={key}
                  icon={cat.icon}
                  label={cat.label}
                  variant={activeCategory === key ? 'filled' : 'outlined'}
                  color={activeCategory === key ? cat.color : 'default'}
                  onClick={() => setActiveCategory(key)}
                  sx={{ fontWeight: 700, cursor: 'pointer' }}
                />
              ))}
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                SORT BY:
              </Typography>
              <Button
                size="small"
                variant={sortBy === 'helpful' ? 'contained' : 'text'}
                onClick={() => setSortBy('helpful')}
                sx={{ fontWeight: 800, fontSize: 11, minWidth: 0, px: 1.25 }}
              >
                Most Helpful
              </Button>
              <Button
                size="small"
                variant={sortBy === 'solutions' ? 'contained' : 'text'}
                color="success"
                onClick={() => setSortBy('solutions')}
                sx={{ fontWeight: 800, fontSize: 11, minWidth: 0, px: 1.25 }}
              >
                Verified Solutions
              </Button>
              <Button
                size="small"
                variant={sortBy === 'newest' ? 'contained' : 'text'}
                onClick={() => setSortBy('newest')}
                sx={{ fontWeight: 800, fontSize: 11, minWidth: 0, px: 1.25 }}
              >
                Newest
              </Button>
            </Stack>
          </Stack>
        </Stack>
      </Paper>

      {/* Discussions Feed */}
      {loading ? (
        <PostFeedSkeleton count={3} />
      ) : discussions.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2.5 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
            No discussions posted for {gameTitle} matching your filter yet. Be the first to share a
            performance tip!
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2.5}>
          {discussions.map((item) => {
            const categoryMeta = CATEGORY_MAP[item.category] || CATEGORY_MAP.general
            const authorSlug = toUsernameSlug(item.author)
            const authorUrl = getUserProfileUrl(item.author)
            const authorAvatar = getGravatarUrl(item.author?.avatarUrl, authorSlug)

            return (
              <Card
                key={item.id}
                variant="outlined"
                sx={{
                  p: { xs: 2.5, md: 3 },
                  borderRadius: 2.5,
                  borderColor: item.isSolution ? 'success.main' : 'divider',
                  bgcolor: 'background.paper',
                  boxShadow: item.isSolution ? 2 : undefined,
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: 4,
                  },
                }}
              >
                {/* Top Meta Bar with Specific Game Badge & Specific Discussion Badge */}
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ sm: 'center' }}
                  spacing={1}
                  sx={{ mb: 1.5 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    {/* Specific Game Discussion Badge */}
                    <Chip
                      icon={<SportsEsportsIcon sx={{ fontSize: '14px !important' }} />}
                      label={item.game?.title || gameTitle}
                      size="small"
                      color="primary"
                      variant="soft"
                      sx={{
                        fontWeight: 600,
                        fontSize: 11,
                      }}
                    />

                    {/* Specific Discussion Type Badge */}
                    <Chip
                      icon={categoryMeta.icon}
                      label={categoryMeta.badgeLabel}
                      color={categoryMeta.color}
                      size="small"
                      sx={{ fontWeight: 900, fontSize: 10.5, letterSpacing: 0.4 }}
                    />

                    {item.isSolution && (
                      <Chip
                        icon={<CheckCircleIcon />}
                        label="VERIFIED FRAMEWORK SOLUTION"
                        color="success"
                        size="small"
                        sx={{ fontWeight: 900, fontSize: 10, letterSpacing: 0.5 }}
                      />
                    )}
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      {fRelativeOrDate(item.createdAt)}
                    </Typography>
                  </Stack>

                  {/* Author PC Specs Tag */}
                  {item.author?.hardwareProfile && (
                    <Chip
                      icon={<SpeedIcon sx={{ fontSize: 14 }} />}
                      label={`${item.author.hardwareProfile.gpuModel || 'GPU'} • ${item.author.hardwareProfile.cpuModel || 'CPU'}`}
                      size="small"
                      variant="outlined"
                      sx={{
                        fontWeight: 700,
                        fontSize: 11,
                        fontFamily: 'monospace',
                        bgcolor: 'background.neutral',
                        borderColor: 'divider',
                        color: 'text.primary',
                        maxWidth: { xs: '100%', sm: 300 },
                        '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                      }}
                    />
                  )}
                </Stack>

                {/* Title & Content */}
                {item.slug ? (
                  <Link href={`/community/${item.board?.slug || 'pc-gaming'}/${item.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        mb: 1.25,
                        lineHeight: 1.35,
                        color: 'text.primary',
                        display: 'block',
                        '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                      }}
                    >
                      {item.title}
                    </Typography>
                  </Link>
                ) : (
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.25, lineHeight: 1.35 }}>
                    {item.title}
                  </Typography>
                )}
                <Typography
                  variant="body1"
                  sx={{
                    color: 'text.secondary',
                    lineHeight: 1.6,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    wordBreak: 'break-word',
                    mb: (item.content || '').length > 220 && item.slug ? 1 : 2.5,
                  }}
                >
                  {item.content}
                </Typography>

                {(item.content || '').length > 220 && item.slug && (
                  <Typography
                    component={Link}
                    href={`/community/${item.board?.slug || 'pc-gaming'}/${item.slug}/`}
                    variant="caption"
                    sx={{
                      display: 'inline-block',
                      fontWeight: 800,
                      color: 'primary.main',
                      textDecoration: 'none',
                      mb: 2,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    Read full thread →
                  </Typography>
                )}

                {/* Footer Deck: Author Karma, Gamer Rank, Reactions */}
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ sm: 'center' }}
                  spacing={1.5}
                  sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Link href={authorUrl} style={{ textDecoration: 'none' }}>
                      <Avatar
                        src={authorAvatar}
                        alt={authorSlug}
                        sx={{
                          width: 28,
                          height: 28,
                          bgcolor: 'primary.dark',
                          fontSize: 12,
                          fontWeight: 800,
                          cursor: 'pointer',
                          '&:hover': { opacity: 0.8 },
                        }}
                      >
                        {authorSlug.charAt(0).toUpperCase()}
                      </Avatar>
                    </Link>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Tooltip title={`View u/${authorSlug}'s profile`}>
                          <Link href={authorUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <Typography
                              variant="subtitle2"
                              sx={{
                                fontWeight: 800,
                                fontSize: 13,
                                color: 'text.primary',
                                '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                              }}
                            >
                              u/{authorSlug}
                            </Typography>
                          </Link>
                        </Tooltip>
                        <Chip
                          label={item.author?.rankTier || 'Contributor'}
                          size="small"
                          color="primary"
                          variant="soft"
                          sx={{
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        />
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: 11 }}>
                        {item.author?.karma || 0} Rep Points • Contributor
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Button
                      size="small"
                      variant={item.userHasReacted ? 'contained' : 'outlined'}
                      color="primary"
                      startIcon={<BoltIcon />}
                      onClick={() => handleHelpfulReact(item.id)}
                      disabled={!!reactingIds[item.id]}
                      sx={{
                        fontWeight: 600,
                        fontSize: 12,
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Helpful ({item.helpfulReactionsCount || 0})
                    </Button>

                    {item.slug ? (
                      <Button
                        component={RouterLink}
                        href={`/community/${item.board?.slug || 'pc-gaming'}/${item.slug}`}
                        size="small"
                        variant="text"
                        color="inherit"
                        startIcon={<ChatBubbleOutlineIcon />}
                        sx={{ fontWeight: 700, fontSize: 12, textTransform: 'none', whiteSpace: 'nowrap' }}
                      >
                        {item.comments?.length || item.commentsCount || 0} Replies
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        variant="text"
                        color="inherit"
                        startIcon={<ChatBubbleOutlineIcon />}
                        sx={{ fontWeight: 700, fontSize: 12, textTransform: 'none', whiteSpace: 'nowrap' }}
                      >
                        {item.comments?.length || item.commentsCount || 0} Replies
                      </Button>
                    )}
                  </Stack>
                </Stack>

                {/* Nested Reply Section */}
                {item.comments && item.comments.length > 0 && (
                  <Stack
                    spacing={1.5}
                    sx={{
                      mt: 2,
                      pt: 2,
                      pl: { xs: 2, md: 3 },
                      borderLeft: '2px solid',
                      borderColor: 'primary.main',
                    }}
                  >
                    {item.comments.map((comm: any) => {
                      const commSlug = toUsernameSlug(comm.author)
                      return (
                        <Box key={comm.id} sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5 }}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{ mb: 0.5 }}
                          >
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Link href={getUserProfileUrl(comm.author)} style={{ textDecoration: 'none', color: 'inherit' }}>
                                <Typography
                                  variant="caption"
                                  sx={{ fontWeight: 800, color: 'text.primary', '&:hover': { color: 'primary.main', textDecoration: 'underline' } }}
                                >
                                  u/{commSlug}
                                </Typography>
                              </Link>
                              <Chip
                                label={comm.author?.rankTier || 'Contributor'}
                                size="small"
                                sx={{ height: 16, fontSize: 9, fontWeight: 800 }}
                              />
                            </Stack>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              +{comm.score} helpful • {fRelativeOrDate(comm.createdAt)}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {comm.content}
                          </Typography>
                        </Box>
                      )
                    })}
                  </Stack>
                )}
              </Card>
            )
          })}

          {/* Lazy Loading Sentinel */}
          <Box ref={loadMoreRef} sx={{ py: 1, textAlign: 'center' }}>
            {loadingMore && (
              <Stack direction="row" spacing={1.5} justifyContent="center" alignItems="center" sx={{ py: 1.5 }}>
                <CircularProgress size={20} color="primary" />
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  Loading more {gameTitle} discussions...
                </Typography>
              </Stack>
            )}
            {!loadingMore && hasMore && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => fetchDiscussionsPage(page + 1, true)}
                sx={{ fontWeight: 800, textTransform: 'none' }}
              >
                Load More Discussions ({discussions.length} of {totalDiscussions})
              </Button>
            )}
          </Box>
        </Stack>
      )}

      {/* Post Modal with Validation */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>New {gameTitle} Discussion</DialogTitle>
        <DialogContent dividers>
          <Alert severity="info" sx={{ mb: 2, fontSize: 13, borderRadius: 1.5 }}>
            <strong>Gaming Platform Guidelines:</strong> Submissions must be directly relevant to{' '}
            {gameTitle}, PC hardware specs, stutter fixes, or performance tips.
          </Alert>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Share verified graphics settings, driver regression fixes, or shader compilation
            recommendations with the GamerBase community. Helpful posts earn Contributor Reputation and
            higher community ranks.
          </Typography>

          <Stack spacing={2.5}>
            <TextField
              select
              label="Target Community Thread / Board"
              value={selectedBoard}
              onChange={(e) => setSelectedBoard(e.target.value)}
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
                [
                  <MenuItem key="pc-gaming" value="pc-gaming">PC Gaming &amp; Hardware</MenuItem>,
                  <MenuItem key="stutter-fixes" value="stutter-fixes">Shader Stutter &amp; Crash Fixes</MenuItem>,
                  <MenuItem key="game-optimizations" value="game-optimizations">Game Optimization Deck</MenuItem>,
                ]
              )}
            </TextField>

            <TextField
              select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
            >
              <MenuItem value="game_discussion">Game Discussion & Reviews</MenuItem>
              <MenuItem value="performance">FPS & Performance Optimization</MenuItem>
              <MenuItem value="stutter_fix">Stutter, Crash & DirectStorage Fix</MenuItem>
              <MenuItem value="optimal_settings">Optimal Visuals vs FPS Settings</MenuItem>
              <MenuItem value="modding">Engine INI & Modding</MenuItem>
              <MenuItem value="general">General PC Compatibility</MenuItem>
            </TextField>

            <TextField
              label="Discussion Title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (formErrors.title) setFormErrors((prev) => ({ ...prev, title: undefined }))
              }}
              error={!!formErrors.title}
              helperText={formErrors.title || 'Minimum 5 characters'}
              placeholder="e.g. Setting FOV scaling in engine.ini stops micro-stutters"
              fullWidth
              required
            />

            <TextField
              label="Technical Details & Tested Hardware"
              value={content}
              onChange={(e) => {
                setContent(e.target.value)
                if (formErrors.content) setFormErrors((prev) => ({ ...prev, content: undefined }))
              }}
              error={!!formErrors.content}
              helperText={
                formErrors.content ||
                'Minimum 15 characters describing settings and tested hardware'
              }
              placeholder="Describe what settings you altered, the framerate impact, and your CPU/GPU pairing..."
              multiline
              rows={4}
              fullWidth
              required
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleCreateDiscussion}
            disabled={submitting}
            sx={{ fontWeight: 800 }}
          >
            {submitting ? <CircularProgress size={20} /> : 'Post Intel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
