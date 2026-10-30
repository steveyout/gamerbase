'use client'

import { useState, useEffect } from 'react'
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

import { RouterLink } from 'src/routes/components'
import { fRelativeOrDate } from 'src/utils/format-time'

// ----------------------------------------------------------------------

interface GameDiscussionsProps {
  gameSlug: string
  gameTitle: string
}

const CATEGORY_MAP: Record<string, { label: string; icon: any; color: 'primary' | 'secondary' | 'warning' | 'info' | 'success' }> = {
  game_discussion: { label: 'Game Discussion', icon: <SportsEsportsIcon fontSize="small" />, color: 'info' },
  performance: { label: 'FPS & Performance', icon: <SpeedIcon fontSize="small" />, color: 'primary' },
  stutter_fix: { label: 'Shader Stutter Fix', icon: <BugReportIcon fontSize="small" />, color: 'warning' },
  optimal_settings: { label: 'Optimal Settings', icon: <TuneIcon fontSize="small" />, color: 'success' },
  modding: { label: 'Engine INI / Modding', icon: <ConstructionIcon fontSize="small" />, color: 'secondary' },
  general: { label: 'General Rig Talk', icon: <ForumIcon fontSize="small" />, color: 'info' },
}

export function GameDiscussions({ gameSlug, gameTitle }: GameDiscussionsProps) {
  const [discussions, setDiscussions] = useState<any[]>([])
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'helpful' | 'newest' | 'solutions'>('helpful')
  const [loading, setLoading] = useState<boolean>(true)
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

  // Load user session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('gamerbase_token') || sessionStorage.getItem('gamerbase_token')
      setUserToken(token)
    }
  }, [])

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

  // Fetch real discussions from backend
  useEffect(() => {
    const fetchDiscussions = async () => {
      setLoading(true)
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
        const res = await fetch(`${apiUrl}/community/games/${gameSlug}/discussions?category=${activeCategory}&sort=${sortBy}`)
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data.discussions)) {
            setDiscussions(data.discussions)
          }
        }
      } catch {
        // Keep current list on transient error
      } finally {
        setLoading(false)
      }
    }
    fetchDiscussions()
  }, [gameSlug, activeCategory, sortBy])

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
          'Authorization': `Bearer ${userToken}`,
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

    const nonGamingSpam = /\b(casino|crypto casino|slot machine|slots online|online roulette|poker tournament|sports betting|stake\.com|roobet|crypto presale|token presale|forex trading|binary options|payday loan|debt consolidation|essay writing service|write my essay|dissertation help|viagra|cialis|adult dating|escort service)\b/i
    if (nonGamingSpam.test(title + ' ' + content)) {
      errors.content = 'Post contains non-gaming commercial spam or prohibited off-topic content. GamerBase is dedicated exclusively to gaming, hardware, and PC performance.'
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
          'Authorization': `Bearer ${userToken}`,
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
        }
        setSubmitting(false)
        setOpenModal(false)
        setTitle('')
        setContent('')
        setFormErrors({})
        setSuccessMessage('Your gaming discussion and rig tweak was submitted!')
        setTimeout(() => setSuccessMessage(''), 4000)
      } else {
        const errData = await res.json().catch(() => null)
        setFormErrors((prev: any) => ({
          ...prev,
          content: errData?.error || errData?.message || 'All posts must adhere to gaming and hardware topics.',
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

  const filteredDiscussions = discussions.filter((item) => {
    if (activeCategory === 'all') return true
    return item.category === activeCategory
  })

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
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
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
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              {gameTitle} Community Intelligence & Rig Tweaks
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Crowdsourced shader stutter solutions, optimal graphics settings, driver regression workarounds, and telemetry discussions.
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

      {/* Category Pills & Sorting Bar */}
      <Paper
        variant="outlined"
        sx={{
          p: 1.5,
          mb: 3,
          borderRadius: 2,
          bgcolor: 'background.neutral',
          borderColor: 'divider',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip
            label="All Intel"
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
      </Paper>

      {/* Discussions Feed */}
      {loading ? (
        <PostFeedSkeleton count={3} />
      ) : filteredDiscussions.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2.5 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
            No discussions posted for {gameTitle} in this category yet. Be the first to share a performance tip!
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2.5}>
          {filteredDiscussions.map((item) => {
            const categoryMeta = CATEGORY_MAP[item.category] || CATEGORY_MAP.general

            return (
              <Card
                key={item.id}
                variant="outlined"
                sx={{
                  p: { xs: 2.5, md: 3 },
                  borderRadius: 2.5,
                  borderColor: item.isSolution ? 'success.main' : 'divider',
                  bgcolor: 'background.paper',
                  boxShadow: item.isSolution ? '0 0 15px rgba(16, 185, 129, 0.12)' : undefined,
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: 4,
                  },
                }}
              >
                {/* Top Meta Bar */}
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ sm: 'center' }}
                  spacing={1}
                  sx={{ mb: 1.5 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                    <Chip
                      icon={categoryMeta.icon}
                      label={categoryMeta.label}
                      color={categoryMeta.color}
                      size="small"
                      sx={{ fontWeight: 800, fontSize: 11 }}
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

                  {/* Gamer Rig HUD Tag */}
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
                        borderColor: 'rgba(0, 240, 255, 0.3)',
                        color: 'text.primary',
                        maxWidth: { xs: '100%', sm: 300 },
                        '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                      }}
                    />
                  )}
                </Stack>

                {/* Title & Content */}
                {item.slug ? (
                  <Typography
                    component={RouterLink}
                    href={`/community/${item.board?.slug || 'pc-gaming'}/${item.slug}`}
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      mb: 1.25,
                      lineHeight: 1.35,
                      color: 'text.primary',
                      textDecoration: 'none',
                      display: 'block',
                      '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                    }}
                  >
                    {item.title}
                  </Typography>
                ) : (
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.25, lineHeight: 1.35 }}>
                    {item.title}
                  </Typography>
                )}
                <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.6, mb: 2.5 }}>
                  {item.content}
                </Typography>

                {/* Footer Deck: Author Karma, Gamer Rank, Reactions */}
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ sm: 'center' }}
                  spacing={1.5}
                  sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Avatar
                      component={RouterLink}
                      href={`/u/${encodeURIComponent(item.author?.fullName || 'AnonymousGamer')}`}
                      sx={{
                        width: 28,
                        height: 28,
                        bgcolor: 'primary.dark',
                        fontSize: 12,
                        fontWeight: 800,
                        textDecoration: 'none',
                        cursor: 'pointer',
                        '&:hover': { opacity: 0.8 },
                      }}
                    >
                      {item.author?.fullName ? item.author.fullName.charAt(0).toUpperCase() : 'U'}
                    </Avatar>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Tooltip title={`View u/${item.author?.fullName || 'Gamer'}'s profile`}>
                          <Typography
                            component={RouterLink}
                            href={`/u/${encodeURIComponent(item.author?.fullName || 'AnonymousGamer')}`}
                            variant="subtitle2"
                            sx={{
                              fontWeight: 800,
                              fontSize: 13,
                              color: 'text.primary',
                              textDecoration: 'none',
                              '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                            }}
                          >
                            u/{item.author?.fullName || 'AnonymousGamer'}
                          </Typography>
                        </Tooltip>
                        <Chip
                          label={item.author?.rankTier || 'Rig Builder'}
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
                        {item.author?.karma || 0} Rep Points • Contributor
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Button
                      size="small"
                      variant={item.userHasReacted ? 'contained' : 'outlined'}
                      color="primary"
                      startIcon={<BoltIcon sx={{ color: item.userHasReacted ? '#000' : '#00F0FF' }} />}
                      onClick={() => handleHelpfulReact(item.id)}
                      disabled={!!reactingIds[item.id]}
                      sx={{
                        fontWeight: 800,
                        fontSize: 12,
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                        borderColor: 'rgba(0, 240, 255, 0.4)',
                      }}
                    >
                      Helpful Rig Fix ({item.helpfulReactionsCount || 0})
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
                  <Stack spacing={1.5} sx={{ mt: 2, pt: 2, pl: { xs: 2, md: 3 }, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                    {item.comments.map((comm: any) => (
                      <Box key={comm.id} sx={{ p: 1.5, bgcolor: 'background.neutral', borderRadius: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="caption" sx={{ fontWeight: 800 }}>
                              u/{comm.author?.fullName || 'Gamer'}
                            </Typography>
                            <Chip label={comm.author?.rankTier || 'Rig Builder'} size="small" sx={{ height: 16, fontSize: 9, fontWeight: 800 }} />
                          </Stack>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            +{comm.score} helpful • {fRelativeOrDate(comm.createdAt)}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {comm.content}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Card>
            )
          })}
        </Stack>
      )}

      {/* Post Modal with Validation */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          Post {gameTitle} Performance Intel
        </DialogTitle>
        <DialogContent dividers>
          <Alert severity="info" sx={{ mb: 2, fontSize: 13, borderRadius: 1.5 }}>
            <strong>Gaming Platform Guidelines:</strong> Submissions must be directly relevant to {gameTitle}, PC hardware specs, stutter fixes, or gaming telemetry.
          </Alert>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Share verified graphics settings, driver regression fixes, or shader compilation recommendations with the GamerBase community. Useful tips earn you Contributor Rep and Rig Rank!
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
                <>
                  <MenuItem value="pc-gaming">PC Gaming & Hardware</MenuItem>
                  <MenuItem value="stutter-fixes">Shader Stutter & Crash Fixes</MenuItem>
                  <MenuItem value="game-optimizations">Game Optimization Deck</MenuItem>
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
              <MenuItem value="game_discussion">🕹️ Game Discussion & Reviews</MenuItem>
              <MenuItem value="performance">🚀 FPS & Performance Optimization</MenuItem>
              <MenuItem value="stutter_fix">🐛 Stutter, Crash & DirectStorage Fix</MenuItem>
              <MenuItem value="optimal_settings">🎮 Optimal Visuals vs FPS Settings</MenuItem>
              <MenuItem value="modding">⚙️ Engine INI & Ultra Modding</MenuItem>
              <MenuItem value="general">💬 General Rig Compatibility</MenuItem>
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
              helperText={formErrors.content || 'Minimum 15 characters describing settings and tested hardware'}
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
