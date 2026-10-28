'use client'

import { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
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

import ForumIcon from '@mui/icons-material/Forum'
import SpeedIcon from '@mui/icons-material/Speed'
import BugReportIcon from '@mui/icons-material/BugReport'
import TuneIcon from '@mui/icons-material/Tune'
import ConstructionIcon from '@mui/icons-material/Construction'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt'
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline'
import BoltIcon from '@mui/icons-material/Bolt'
import AddCommentIcon from '@mui/icons-material/AddComment'
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'

import { paths } from 'src/routes/paths'
import { RouterLink } from 'src/routes/components'

// ----------------------------------------------------------------------

interface GameDiscussionsProps {
  gameSlug: string
  gameTitle: string
}

const CATEGORY_MAP: Record<string, { label: string; icon: any; color: 'primary' | 'secondary' | 'warning' | 'info' | 'success' }> = {
  performance: { label: 'FPS & Performance', icon: <SpeedIcon fontSize="small" />, color: 'primary' },
  stutter_fix: { label: 'Shader Stutter Fix', icon: <BugReportIcon fontSize="small" />, color: 'warning' },
  optimal_settings: { label: 'Optimal Settings', icon: <TuneIcon fontSize="small" />, color: 'success' },
  modding: { label: 'Engine INI / Modding', icon: <ConstructionIcon fontSize="small" />, color: 'secondary' },
  general: { label: 'General Rig Talk', icon: <ForumIcon fontSize="small" />, color: 'info' },
}

const INITIAL_MOCK_DISCUSSIONS = [
  {
    id: 101,
    title: 'Capcom DirectStorage Fix: Eliminates 1% Low Frame Dips in Dense Crowds',
    content: 'By disabling the secondary virtual memory paging hook in the config.ini and setting rendering worker threads to match CPU physical cores (8 on 7800X3D), 1% low framerates jumped from 41 FPS to 68 FPS with zero crash regressions.',
    category: 'stutter_fix',
    isSolution: true,
    helpfulReactionsCount: 84,
    commentsCount: 19,
    createdAt: '2 hours ago',
    author: {
      fullName: 'ValkyrieRig',
      karma: 4320,
      rankTier: 'Silicon Master',
      hardwareProfile: {
        gpuModel: 'GeForce RTX 4080',
        cpuModel: 'Ryzen 7 7800X3D',
        ramGb: 32,
      },
    },
    comments: [
      {
        id: 1001,
        author: { fullName: 'ApexTech', karma: 1820, rankTier: 'Telemetry Veteran', hardwareProfile: { gpuModel: 'RTX 4070 Ti', cpuModel: 'Core i7-13700K', ramGb: 32 } },
        content: 'Confirmed working on 14700K as well! Frame pacing graph is completely flat now.',
        createdAt: '1 hour ago',
        score: 22,
      },
    ],
  },
  {
    id: 102,
    title: 'Optimal 1440p High-Refresh Settings Guide (60+ FPS on Mid-Range Rigs)',
    content: 'Keep Volumetric Fog at Medium and Ambient Occlusion at SSAO. Screen Space Reflections have an 18% GPU penalty on high; drop to Medium for free 15 FPS without visible degradation.',
    category: 'optimal_settings',
    isSolution: true,
    helpfulReactionsCount: 62,
    commentsCount: 14,
    createdAt: '5 hours ago',
    author: {
      fullName: 'PixelOverclock',
      karma: 2950,
      rankTier: 'Benchmark Architect',
      hardwareProfile: {
        gpuModel: 'Radeon RX 7800 XT',
        cpuModel: 'Ryzen 5 7600X',
        ramGb: 32,
      },
    },
    comments: [],
  },
  {
    id: 103,
    title: 'DLSS 3.7 Preset E vs FSR 3.1: Artifacting and Frame Generation Latency',
    content: 'Preset E resolved ghosting behind fast-moving vehicles. With Reflex enabled, end-to-end system input lag stayed under 28ms at 120 FPS.',
    category: 'performance',
    isSolution: false,
    helpfulReactionsCount: 39,
    commentsCount: 8,
    createdAt: '1 day ago',
    author: {
      fullName: 'LatencySniper',
      karma: 1540,
      rankTier: 'Telemetry Veteran',
      hardwareProfile: {
        gpuModel: 'GeForce RTX 4070 SUPER',
        cpuModel: 'Core i5-13600K',
        ramGb: 32,
      },
    },
    comments: [],
  },
]

export function GameDiscussions({ gameSlug, gameTitle }: GameDiscussionsProps) {
  const [discussions, setDiscussions] = useState<any[]>(INITIAL_MOCK_DISCUSSIONS)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'helpful' | 'newest' | 'solutions'>('helpful')
  const [loading, setLoading] = useState<boolean>(false)
  const [openModal, setOpenModal] = useState<boolean>(false)
  const [userToken, setUserToken] = useState<string | null>(null)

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

  // Fetch real discussions from backend if available
  useEffect(() => {
    const fetchDiscussions = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
        const res = await fetch(`${apiUrl}/community/games/${gameSlug}/discussions?category=${activeCategory}&sort=${sortBy}`)
        if (res.ok) {
          const data = await res.json()
          if (data.discussions && data.discussions.length > 0) {
            setDiscussions(data.discussions)
          }
        }
      } catch (err) {
        // Fallback to local high-fidelity gamer discussions
      }
    }
    fetchDiscussions()
  }, [gameSlug, activeCategory, sortBy])

  const handleHelpfulReact = async (id: number) => {
    setDiscussions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, helpfulReactionsCount: (d.helpfulReactionsCount || 0) + 1 } : d))
    )

    if (userToken) {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
        await fetch(`${apiUrl}/community/posts/${id}/useful`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        })
      } catch (e) {
        // Optimistic update retained
      }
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

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleCreateDiscussion = async () => {
    if (!validateForm()) return

    setSubmitting(true)
    let posted = false

    if (userToken) {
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
          }),
        })

        if (res.ok) {
          const data = await res.json()
          if (data.discussion) {
            setDiscussions([data.discussion, ...discussions])
            posted = true
          }
        }
      } catch (e) {
        console.error('Remote discussion post error:', e)
      }
    }

    if (!posted) {
      const newPost = {
        id: Date.now(),
        title: title.trim(),
        content: content.trim(),
        category,
        isSolution: false,
        helpfulReactionsCount: 1,
        commentsCount: 0,
        createdAt: 'Just now',
        author: {
          fullName: 'My Active Rig',
          karma: 150,
          rankTier: 'PC Rig Builder',
          hardwareProfile: {
            gpuModel: 'Probed Hardware',
            cpuModel: 'Active CPU',
            ramGb: 16,
          },
        },
        comments: [],
      }

      setDiscussions([newPost, ...discussions])
    }

    setSubmitting(false)
    setOpenModal(false)
    setTitle('')
    setContent('')
    setFormErrors({})
    setSuccessMessage('Your gaming discussion and rig tweak was submitted!')
    setTimeout(() => setSuccessMessage(''), 4000)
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
                    {item.createdAt}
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
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.25, lineHeight: 1.35 }}>
                {item.title}
              </Typography>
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
                  <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.dark', fontSize: 12, fontWeight: 800 }}>
                    {item.author?.fullName ? item.author.fullName.charAt(0) : 'G'}
                  </Avatar>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: 13 }}>
                        {item.author?.fullName || 'Anonymous Gamer'}
                      </Typography>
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
                      {item.author?.karma || 100} Rep Points • Contributor
                    </Typography>
                  </Box>
                </Stack>

                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Button
                    size="small"
                    variant="outlined"
                    color="primary"
                    startIcon={<BoltIcon sx={{ color: '#00F0FF' }} />}
                    onClick={() => handleHelpfulReact(item.id)}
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

                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    startIcon={<ChatBubbleOutlineIcon />}
                    sx={{ fontWeight: 700, fontSize: 12, textTransform: 'none', whiteSpace: 'nowrap' }}
                  >
                    {item.comments?.length || item.commentsCount || 0} Replies
                  </Button>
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
                            {comm.author.fullName}
                          </Typography>
                          <Chip label={comm.author.rankTier} size="small" sx={{ height: 16, fontSize: 9, fontWeight: 800 }} />
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          +{comm.score} helpful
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

      {/* Post Modal with Validation */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>
          Post {gameTitle} Performance Intel
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Share verified graphics settings, driver regression fixes, or shader compilation recommendations with the GamerBase community. Useful tips earn you Contributor Rep and Rig Rank!
          </Typography>

          <Stack spacing={2.5}>
            <TextField
              select
              label="Intel Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
            >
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
