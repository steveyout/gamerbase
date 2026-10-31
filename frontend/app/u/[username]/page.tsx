'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Avatar from '@mui/material/Avatar'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import LinearProgress from '@mui/material/LinearProgress'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'

import SpeedIcon from '@mui/icons-material/Speed'
import BoltIcon from '@mui/icons-material/Bolt'
import MemoryIcon from '@mui/icons-material/Memory'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import WhatshotIcon from '@mui/icons-material/Whatshot'
import ForumIcon from '@mui/icons-material/Forum'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import SecurityIcon from '@mui/icons-material/Security'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'

import { MainLayout } from 'src/layouts/main'
import { api } from 'src/utils/api'
import { fRelativeOrDate } from 'src/utils/format-time'
import { toUsernameSlug, getGravatarUrl } from 'src/utils/user-url'

interface PublicUserProfile {
  id: number
  username?: string
  fullName: string
  avatarUrl: string | null
  role: string
  karma: number
  createdAt: string
  hardwareProfile?: {
    gpuModel?: string
    cpuModel?: string
    ramGb?: number
    storageType?: string
    monitorResolution?: string
  }
  rank: {
    points: number
    rankTier: string
    rankKey: string
    rankBadge: string
    rankColor: string
    description: string
    perks: string[]
    nextTier?: string
    nextTierThreshold?: number
    pointsToNext?: number
    progressPercent?: number
  }
  stats: {
    benchmarksCount: number
    postsCount: number
    commentsCount: number
    solutionsCount: number
    helpfulReactions: number
  }
  badges: Array<{
    name: string
    icon: string
    desc: string
    color: string
  }>
  recentPosts: Array<{
    id: number
    slug: string
    title: string
    category?: string
    boardSlug: string
    boardName: string
    game?: { id: number; title: string; slug: string; coverUrl?: string } | null
    score: number
    commentsCount: number
    isSolution: boolean
    createdAt: string
  }>
  recentBenchmarks: Array<{
    id: number
    gameTitle: string
    gameSlug: string
    gpuModel: string
    cpuModel: string
    avgFps: number
    low1PercentFps: number
    resolution: string
    graphicsPreset: string
    createdAt: string
  }>
}

export default function UserPublicProfilePage() {
  const params = useParams()
  const router = useRouter()
  const rawUsername = (params?.username as string) || ''
  const decodedUsername = decodeURIComponent(rawUsername)
  const normalizedSlug = toUsernameSlug(decodedUsername)

  const [profile, setProfile] = useState<PublicUserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    if (!decodedUsername) return

    // Normalize URL in address bar if it contained spaces or uppercase (e.g. /u/Pixel%20Hunter -> /u/pixel-hunter)
    if (typeof window !== 'undefined' && rawUsername !== normalizedSlug) {
      window.history.replaceState(null, '', `/u/${normalizedSlug}`)
    }

    setLoading(true)
    setError(null)

    api
      .get(`/users/${encodeURIComponent(normalizedSlug)}/public-profile`)
      .then((res) => {
        setProfile(res.data)
        const canonicalSlug = toUsernameSlug(res.data?.username || res.data?.fullName || normalizedSlug)
        if (typeof window !== 'undefined' && canonicalSlug && window.location.pathname !== `/u/${canonicalSlug}`) {
          window.history.replaceState(null, '', `/u/${canonicalSlug}`)
        }
      })
      .catch((err) => {
        console.error('Failed to load user profile', err)
        setError(err.response?.data?.error || 'Gamer profile not found')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [decodedUsername, normalizedSlug, rawUsername])

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const slug = toUsernameSlug(profile?.username || profile?.fullName || normalizedSlug)
      const cleanUrl = `${window.location.origin}/u/${slug}`
      navigator.clipboard.writeText(cleanUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const displayHandle = profile ? toUsernameSlug(profile.username || profile.fullName) : normalizedSlug

  return (
    <MainLayout>
      <Box sx={{ bgcolor: '#0b0f19', color: '#fff', minHeight: '100vh', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          {/* Back button */}
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => router.back()}
            sx={{
              color: 'text.secondary',
              mb: 3,
              '&:hover': { color: '#00F0FF', bgcolor: 'rgba(0, 240, 255, 0.05)' },
            }}
          >
            Back
          </Button>

          {loading && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 12 }}>
              <CircularProgress sx={{ color: '#00F0FF', mb: 2 }} />
              <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                Querying GamerBase Telemetry for u/{normalizedSlug}...
              </Typography>
            </Box>
          )}

          {error && !loading && (
            <Paper
              sx={{
                p: 5,
                textAlign: 'center',
                bgcolor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 0, 85, 0.3)',
                borderRadius: 2,
              }}
            >
              <Typography variant="h4" sx={{ color: '#FF0055', fontWeight: 800, mb: 1 }}>
                Gamer Not Found
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
                We could not locate any public gaming telemetry or rig profile for &quot;u/{normalizedSlug}&quot;.
              </Typography>
              <Button
                variant="outlined"
                component={Link}
                href="/community"
                sx={{
                  color: '#00F0FF',
                  borderColor: '#00F0FF',
                  '&:hover': { borderColor: '#fff', bgcolor: 'rgba(0, 240, 255, 0.1)' },
                }}
              >
                Return to Community
              </Button>
            </Paper>
          )}

          {profile && !loading && (
            <Stack spacing={4}>
              {/* Header Hero Banner */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 3, md: 4 },
                  borderRadius: 3,
                  position: 'relative',
                  overflow: 'hidden',
                  bgcolor: 'rgba(18, 26, 43, 0.85)',
                  border: '1px solid rgba(0, 240, 255, 0.2)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                  backgroundImage: 'radial-gradient(circle at top right, rgba(0, 240, 255, 0.08), transparent 70%)',
                }}
              >
                <Grid container spacing={3} alignItems="center">
                  <Grid item xs={12} sm="auto">
                    <Box sx={{ position: 'relative', display: 'inline-block' }}>
                      <Avatar
                        src={getGravatarUrl(profile.avatarUrl, displayHandle)}
                        alt={displayHandle}
                        sx={{
                          width: { xs: 88, md: 108 },
                          height: { xs: 88, md: 108 },
                          border: `3px solid ${profile.rank.rankColor || '#00F0FF'}`,
                          boxShadow: `0 0 20px ${profile.rank.rankColor}44`,
                          bgcolor: '#1e293b',
                          fontSize: 36,
                          fontWeight: 800,
                        }}
                      >
                        {displayHandle.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 2,
                          right: 2,
                          bgcolor: '#10B981',
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          border: '2px solid #0b0f19',
                        }}
                      />
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm>
                    <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap" sx={{ mb: 1 }}>
                      <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
                        u/{displayHandle}
                      </Typography>
                      {profile.role === 'admin' && (
                        <Chip
                          icon={<SecurityIcon style={{ color: '#fff', fontSize: 16 }} />}
                          label="Platform Architect"
                          size="small"
                          sx={{ bgcolor: '#EF4444', color: '#fff', fontWeight: 800 }}
                        />
                      )}
                      {profile.role === 'moderator' && (
                        <Chip
                          icon={<VerifiedUserIcon style={{ color: '#fff', fontSize: 16 }} />}
                          label="Apex Moderator"
                          size="small"
                          sx={{ bgcolor: '#8B5CF6', color: '#fff', fontWeight: 800 }}
                        />
                      )}
                      <Chip
                        icon={<WhatshotIcon style={{ color: '#FF7700', fontSize: 16 }} />}
                        label={`${profile.karma} Karma`}
                        size="small"
                        sx={{
                          bgcolor: 'rgba(255, 119, 0, 0.15)',
                          color: '#FF9900',
                          fontWeight: 800,
                          border: '1px solid rgba(255, 119, 0, 0.3)',
                        }}
                      />
                    </Stack>

                    <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                      GamerBase Member since {fRelativeOrDate(profile.createdAt)} • Contribution Score:{' '}
                      <Box component="span" sx={{ color: '#00F0FF', fontWeight: 700 }}>
                        {profile.rank.points} XP
                      </Box>
                    </Typography>

                    {/* Quick Stat Chips */}
                    <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                      <Chip
                        icon={<SpeedIcon style={{ fontSize: 16, color: '#00F0FF' }} />}
                        label={`${profile.stats.benchmarksCount} Benchmarks`}
                        size="small"
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.05)', color: '#fff' }}
                      />
                      <Chip
                        icon={<CheckCircleIcon style={{ fontSize: 16, color: '#10B981' }} />}
                        label={`${profile.stats.solutionsCount} Solutions`}
                        size="small"
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.05)', color: '#fff' }}
                      />
                      <Chip
                        icon={<ForumIcon style={{ fontSize: 16, color: '#F59E0B' }} />}
                        label={`${profile.stats.postsCount} Discussions`}
                        size="small"
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.05)', color: '#fff' }}
                      />
                      <Chip
                        icon={<BoltIcon style={{ fontSize: 16, color: '#EC4899' }} />}
                        label={`${profile.stats.helpfulReactions} Helpful Upvotes`}
                        size="small"
                        sx={{ bgcolor: 'rgba(255, 255, 255, 0.05)', color: '#fff' }}
                      />
                    </Stack>
                  </Grid>

                  <Grid item xs={12} md="auto">
                    <Stack direction="row" spacing={1}>
                      <Button
                        variant="outlined"
                        startIcon={copied ? <CheckCircleIcon sx={{ color: '#10B981' }} /> : <ContentCopyIcon />}
                        onClick={handleCopyLink}
                        sx={{
                          color: copied ? '#10B981' : '#00F0FF',
                          borderColor: copied ? '#10B981' : 'rgba(0, 240, 255, 0.4)',
                          '&:hover': { borderColor: '#00F0FF', bgcolor: 'rgba(0, 240, 255, 0.08)' },
                        }}
                      >
                        {copied ? 'Copied Link!' : 'Share Profile'}
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </Paper>

              {/* Rig Rank & Progression Card */}
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3,
                  bgcolor: 'rgba(18, 26, 43, 0.65)',
                  border: `1px solid ${profile.rank.rankColor}44`,
                  background: `linear-gradient(135deg, rgba(18, 26, 43, 0.8) 0%, ${profile.rank.rankColor}11 100%)`,
                }}
              >
                <Grid container spacing={3} alignItems="center">
                  <Grid item xs={12} md={5}>
                    <Stack spacing={1}>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <EmojiEventsIcon sx={{ color: profile.rank.rankColor, fontSize: 32 }} />
                        <Box>
                          <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
                            Current Rig Rank Tier
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 900, color: profile.rank.rankColor }}>
                            {profile.rank.rankTier}
                          </Typography>
                        </Box>
                      </Stack>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {profile.rank.description}
                      </Typography>
                      {/* Perks */}
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                        {profile.rank.perks?.map((perk, idx) => (
                          <Chip
                            key={idx}
                            label={`✓ ${perk}`}
                            size="small"
                            sx={{
                              bgcolor: 'rgba(255, 255, 255, 0.04)',
                              color: '#cbd5e1',
                              fontSize: 11,
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                            }}
                          />
                        ))}
                      </Stack>
                    </Stack>
                  </Grid>

                  <Grid item xs={12} md={7}>
                    <Box
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(0, 0, 0, 0.25)',
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#fff' }}>
                          Tier Progression ({profile.rank.points} / {profile.rank.nextTierThreshold || 'MAX'} XP)
                        </Typography>
                        <Typography variant="caption" sx={{ color: profile.rank.rankColor, fontWeight: 800 }}>
                          {profile.rank.nextTier ? `${profile.rank.pointsToNext} XP to ${profile.rank.nextTier}` : 'Max Tier Achieved'}
                        </Typography>
                      </Stack>

                      <LinearProgress
                        variant="determinate"
                        value={profile.rank.progressPercent || 100}
                        sx={{
                          height: 10,
                          borderRadius: 5,
                          bgcolor: 'rgba(255, 255, 255, 0.08)',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 5,
                            bgcolor: profile.rank.rankColor || '#00F0FF',
                          },
                          mb: 1.5,
                        }}
                      />

                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Earn XP by submitting verified frame telemetry (+25 XP), authoring accepted fixes (+20 XP), starting discussions (+15 XP), and community karma upvotes.
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>

              {/* Hardware Battlestation Specs Showcase */}
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MemoryIcon sx={{ color: '#00F0FF' }} /> Verified Battlestation Hardware Rig
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        height: '100%',
                      }}
                    >
                      <Typography variant="caption" sx={{ color: '#00F0FF', fontWeight: 800, textTransform: 'uppercase' }}>
                        Graphics Processing Unit
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, mb: 0.5, wordBreak: 'break-word' }}>
                        {profile.hardwareProfile?.gpuModel || 'GeForce RTX 4070'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        DirectX 12 Ultimate / Vulkan
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        height: '100%',
                      }}
                    >
                      <Typography variant="caption" sx={{ color: '#3B82F6', fontWeight: 800, textTransform: 'uppercase' }}>
                        Central Processing Unit
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, mb: 0.5, wordBreak: 'break-word' }}>
                        {profile.hardwareProfile?.cpuModel || 'Ryzen 7 7800X3D'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Multi-Core Gaming Architecture
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        height: '100%',
                      }}
                    >
                      <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 800, textTransform: 'uppercase' }}>
                        System Memory (RAM)
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, mb: 0.5 }}>
                        {profile.hardwareProfile?.ramGb || 32} GB
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        High-Speed Dual-Channel
                      </Typography>
                    </Paper>
                  </Grid>

                  <Grid item xs={12} sm={6} md={3}>
                    <Paper
                      sx={{
                        p: 2.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        height: '100%',
                      }}
                    >
                      <Typography variant="caption" sx={{ color: '#F59E0B', fontWeight: 800, textTransform: 'uppercase' }}>
                        Display Output
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 800, mt: 0.5, mb: 0.5 }}>
                        {profile.hardwareProfile?.monitorResolution || '2560x1440 @ 165Hz'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {profile.hardwareProfile?.storageType || 'PCIe NVMe SSD'}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>

              {/* Dynamic Achievement Badges */}
              {profile.badges && profile.badges.length > 0 && (
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EmojiEventsIcon sx={{ color: '#F59E0B' }} /> Community Badges & Accreditations
                  </Typography>

                  <Grid container spacing={2}>
                    {profile.badges.map((b, idx) => (
                      <Grid item xs={12} sm={6} md={4} key={idx}>
                        <Paper
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            bgcolor: 'rgba(255, 255, 255, 0.02)',
                            border: `1px solid ${b.color}33`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            transition: 'all 0.2s',
                            '&:hover': {
                              bgcolor: 'rgba(255, 255, 255, 0.04)',
                              borderColor: b.color,
                              transform: 'translateY(-2px)',
                            },
                          }}
                        >
                          <Box
                            sx={{
                              fontSize: 28,
                              width: 48,
                              height: 48,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '50%',
                              bgcolor: `${b.color}15`,
                              border: `1px solid ${b.color}44`,
                              flexShrink: 0,
                            }}
                          >
                            {b.icon}
                          </Box>
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: b.color }}>
                              {b.name}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.3 }}>
                              {b.desc}
                            </Typography>
                          </Box>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              )}

              {/* Activity Tabs: Benchmarks & Discussions */}
              <Box>
                <Tabs
                  value={activeTab}
                  onChange={(_, val) => setActiveTab(val)}
                  sx={{
                    mb: 3,
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    '& .MuiTab-root': {
                      color: 'text.secondary',
                      fontWeight: 700,
                      textTransform: 'none',
                      fontSize: 15,
                      '&.Mui-selected': { color: '#00F0FF' },
                    },
                    '& .MuiTabs-indicator': { bgcolor: '#00F0FF' },
                  }}
                >
                  <Tab label={`Verified Benchmarks (${profile.recentBenchmarks.length})`} />
                  <Tab label={`Discussions & Fixes (${profile.recentPosts.length})`} />
                </Tabs>

                {/* Tab 0: Telemetry Benchmarks */}
                {activeTab === 0 && (
                  <Stack spacing={2}>
                    {profile.recentBenchmarks.length === 0 ? (
                      <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(255, 255, 255, 0.02)', borderRadius: 2 }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          No public benchmark runs recorded for this gamer yet.
                        </Typography>
                      </Paper>
                    ) : (
                      profile.recentBenchmarks.map((b) => (
                        <Paper
                          key={b.id}
                          sx={{
                            p: 2.5,
                            borderRadius: 2,
                            bgcolor: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 2,
                            transition: 'all 0.2s',
                            '&:hover': {
                              borderColor: 'rgba(0, 240, 255, 0.4)',
                              bgcolor: 'rgba(0, 240, 255, 0.03)',
                            },
                          }}
                        >
                          <Box>
                            <Typography
                              component={Link}
                              href={`/games/${b.gameSlug}`}
                              variant="subtitle1"
                              sx={{
                                fontWeight: 800,
                                color: '#fff',
                                textDecoration: 'none',
                                '&:hover': { color: '#00F0FF' },
                              }}
                            >
                              {b.gameTitle}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                              {b.gpuModel} • {b.cpuModel} • Preset: {b.graphicsPreset}
                            </Typography>
                          </Box>

                          <Stack direction="row" spacing={3} alignItems="center">
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography variant="h6" sx={{ fontWeight: 900, color: '#00F0FF', lineHeight: 1 }}>
                                {Math.round(Number(b.avgFps))} FPS
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                1% Low: {Math.round(Number(b.low1PercentFps))} FPS
                              </Typography>
                            </Box>
                            <Chip
                              label={b.resolution.toUpperCase()}
                              size="small"
                              sx={{
                                bgcolor: 'rgba(0, 240, 255, 0.1)',
                                color: '#00F0FF',
                                fontWeight: 800,
                                border: '1px solid rgba(0, 240, 255, 0.3)',
                              }}
                            />
                          </Stack>
                        </Paper>
                      ))
                    )}
                  </Stack>
                )}

                {/* Tab 1: Discussions & Fixes */}
                {activeTab === 1 && (
                  <Stack spacing={2}>
                    {profile.recentPosts.length === 0 ? (
                      <Paper sx={{ p: 4, textAlign: 'center', bgcolor: 'rgba(255, 255, 255, 0.02)', borderRadius: 2 }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          No community discussion threads authored yet.
                        </Typography>
                      </Paper>
                    ) : (
                      profile.recentPosts.map((p) => (
                        <Paper
                          key={p.id}
                          sx={{
                            p: 2.5,
                            borderRadius: 2,
                            bgcolor: 'rgba(255, 255, 255, 0.02)',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            transition: 'all 0.2s',
                            '&:hover': {
                              borderColor: 'rgba(0, 240, 255, 0.4)',
                              bgcolor: 'rgba(0, 240, 255, 0.03)',
                            },
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" sx={{ mb: 1 }}>
                            <Chip
                              label={`g/${p.boardSlug || p.boardName}`}
                              size="small"
                              sx={{ bgcolor: 'rgba(255, 255, 255, 0.08)', color: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                            />
                            {p.game && (
                              <Chip
                                component={Link}
                                href={`/games/${p.game.slug}`}
                                clickable
                                icon={<SportsEsportsIcon style={{ fontSize: 14, color: '#00F0FF' }} />}
                                label={p.game.title}
                                size="small"
                                sx={{
                                  bgcolor: 'rgba(0, 240, 255, 0.12)',
                                  color: '#00F0FF',
                                  border: '1px solid rgba(0, 240, 255, 0.35)',
                                  fontWeight: 800,
                                  fontSize: 11,
                                  textDecoration: 'none',
                                }}
                              />
                            )}
                            {p.isSolution && (
                              <Chip
                                icon={<CheckCircleIcon style={{ color: '#10B981', fontSize: 14 }} />}
                                label="Verified Fix"
                                size="small"
                                sx={{ bgcolor: 'rgba(16, 185, 129, 0.15)', color: '#10B981', fontWeight: 800 }}
                              />
                            )}
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {fRelativeOrDate(p.createdAt)}
                            </Typography>
                          </Stack>

                          <Typography
                            component={Link}
                            href={`/community/${p.boardSlug}/${p.slug}`}
                            variant="subtitle1"
                            sx={{
                              fontWeight: 800,
                              color: '#fff',
                              textDecoration: 'none',
                              display: 'block',
                              mb: 1,
                              '&:hover': { color: '#00F0FF' },
                            }}
                          >
                            {p.title}
                          </Typography>

                          <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="caption" sx={{ color: '#00F0FF', fontWeight: 700 }}>
                              ▲ {p.score} Upvotes
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              💬 {p.commentsCount} Comments
                            </Typography>
                          </Stack>
                        </Paper>
                      ))
                    )}
                  </Stack>
                )}
              </Box>

              {/* Privacy Notice */}
              <Alert
                severity="info"
                icon={<SecurityIcon fontSize="inherit" />}
                sx={{
                  bgcolor: 'rgba(0, 240, 255, 0.05)',
                  color: '#94a3b8',
                  border: '1px solid rgba(0, 240, 255, 0.2)',
                  borderRadius: 2,
                  '& .MuiAlert-icon': { color: '#00F0FF' },
                }}
              >
                GamerBase Public Identity Protection: This page strictly exhibits verified hardware telemetry, community karma, and gaming discussion contributions. Personal contact details, account settings, and sensitive credentials remain securely protected.
              </Alert>
            </Stack>
          )}
        </Container>
      </Box>
    </MainLayout>
  )
}
