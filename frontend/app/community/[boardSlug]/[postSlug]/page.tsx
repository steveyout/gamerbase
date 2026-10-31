'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Paper from '@mui/material/Paper'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Divider from '@mui/material/Divider'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'
import WhatshotIcon from '@mui/icons-material/Whatshot'
import AcUnitIcon from '@mui/icons-material/AcUnit'
import ReplyIcon from '@mui/icons-material/Reply'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import { toast } from 'src/components/snackbar'
import { MainLayout } from 'src/layouts/main'
import { AdSlot } from 'src/components/monetization/ad-slot'
import { api } from 'src/utils/api'
import { paths } from 'src/routes/paths'
import { PostDetailSkeleton } from 'src/components/community/community-skeleton'
import { useAuthContext } from 'src/auth/hooks'
import { io, Socket } from 'socket.io-client'
import { playNotificationSound } from 'src/utils/notification-sound'
import { fRelativeOrDate } from 'src/utils/format-time'
import { toUsernameSlug, getUserProfileUrl, getGravatarUrl } from 'src/utils/user-url'

interface CommentItem {
  id: number
  postId: number
  parentId: number | null
  content: string
  path: string
  depth: number
  score: number
  userVote?: number
  createdAt: string
  author?: { username?: string; fullName: string; avatarUrl: string; karma: number }
}

interface PostDetail {
  id: number
  title: string
  slug: string
  content: string
  category?: string
  score: number
  userVote?: number
  commentsCount: number
  createdAt: string
  board?: { name: string; slug: string }
  game?: { id: number; title: string; slug: string; coverUrl?: string } | null
  author?: {
    username?: string
    fullName: string
    avatarUrl: string
    karma: number
  }
  comments?: CommentItem[]
}

export default function PostDetailPage() {
  const params = useParams()
  const { authenticated } = useAuthContext()

  const boardSlug = (params?.boardSlug as string) || 'optimizations'
  const postSlug = (params?.postSlug as string) || ''

  const [post, setPost] = useState<PostDetail | null>(null)
  const [comments, setComments] = useState<CommentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [subscribersCount, setSubscribersCount] = useState(0)
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    if (!post?.id) return
    api.get(`/community/posts/${post.id}/subscription-status`)
      .then((res) => {
        setIsSubscribed(Boolean(res.data?.isSubscribed))
        setSubscribersCount(res.data?.subscribersCount || 0)
      })
      .catch(() => {})
  }, [post?.id])

  const handleToggleSubscribe = async () => {
    if (!post?.id) return
    if (!authenticated) {
      toast.warning('Please sign in to subscribe to thread reply alerts.')
      return
    }

    setSubscribing(true)
    try {
      const res = await api.post(`/community/posts/${post.id}/subscribe`)
      const nextSub = Boolean(res.data?.isSubscribed)
      setIsSubscribed(nextSub)
      setSubscribersCount(res.data?.subscribersCount ?? subscribersCount)
      if (nextSub) {
        toast.success(res.data?.message || 'Subscribed to thread! You will receive notifications on new replies.')
      } else {
        toast.info(res.data?.message || 'Unsubscribed from thread alerts.')
      }
    } catch {
      toast.error('Failed to update subscription status.')
    } finally {
      setSubscribing(false)
    }
  }

  // Reply form states
  const [replyText, setReplyText] = useState('')
  const [replyingToId, setReplyingToId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchPost = () => {
    setLoading(true)
    api
      .get(`/community/posts/${postSlug}`)
      .then((res) => {
        if (res.data?.post) {
          setPost(res.data.post)
          setComments(res.data.comments || [])
        } else {
          setPost(null)
        }
      })
      .catch(() => {
        setPost(null)
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchPost()
  }, [postSlug])

  // Real-time Socket.IO connection for live comments and votes
  useEffect(() => {
    if (!post?.id) return

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333'
    const socket: Socket = io(socketUrl, { transports: ['websocket'] })

    socket.emit('join_post', post.id)

    socket.on('new_comment', (newComment: CommentItem) => {
      setComments((prev) => {
        if (prev.some((c) => Number(c.id) === Number(newComment.id))) return prev
        return [...prev, newComment].sort((a, b) => (a.path || '').localeCompare(b.path || ''))
      })
    })

    socket.on('post_vote_updated', (data: { score: number; upvotesCount: number }) => {
      setPost((prev: any) => (prev ? { ...prev, score: data.score } : prev))
    })

    return () => {
      socket.emit('leave_post', post.id)
      socket.disconnect()
    }
  }, [post?.id])

  const handleVotePost = async (requestedValue: 1 | -1) => {
    if (!post) return
    if (!authenticated) {
      toast.warning('Please sign in to ignite (Fire) or freeze (Ice) community posts.')
      return
    }

    const currentVote = post.userVote || 0
    const isRetract = currentVote === requestedValue
    const isSwitch = currentVote !== 0 && currentVote !== requestedValue
    const nextVote = isRetract ? 0 : requestedValue
    const delta = isRetract ? -requestedValue : isSwitch ? requestedValue * 2 : requestedValue

    playNotificationSound(requestedValue === 1 ? 'vote' : 'flag')
    setPost((prev: any) => ({
      ...prev,
      score: prev.score + delta,
      userVote: nextVote,
    }))

    try {
      const res = await api.post('/community/vote', {
        voteableType: 'post',
        voteableId: post.id,
        value: requestedValue,
      })
      if (res.data) {
        setPost((prev: any) => ({
          ...prev,
          score: res.data.score,
          userVote: res.data.userVote,
        }))
      }
    } catch {
      fetchPost()
    }
  }

  const handleVoteComment = async (commentId: number, requestedValue: 1 | -1) => {
    if (!authenticated) {
      toast.warning('Please sign in to ignite (Fire) or freeze (Ice) comments.')
      return
    }

    const targetComment = comments.find((c) => Number(c.id) === Number(commentId))
    const currentVote = targetComment?.userVote || 0
    const isRetract = currentVote === requestedValue
    const isSwitch = currentVote !== 0 && currentVote !== requestedValue
    const nextVote = isRetract ? 0 : requestedValue
    const delta = isRetract ? -requestedValue : isSwitch ? requestedValue * 2 : requestedValue

    playNotificationSound(requestedValue === 1 ? 'vote' : 'flag')
    setComments((prev) =>
      prev.map((c) => (Number(c.id) === Number(commentId) ? { ...c, score: c.score + delta, userVote: nextVote } : c))
    )

    try {
      const res = await api.post('/community/vote', {
        voteableType: 'comment',
        voteableId: commentId,
        value: requestedValue,
      })
      if (res.data) {
        setComments((prev) =>
          prev.map((c) =>
            Number(c.id) === Number(commentId) ? { ...c, score: res.data.score, userVote: res.data.userVote } : c
          )
        )
      }
    } catch {
      fetchPost()
    }
  }

  const handleSendComment = async (parentId?: number | null) => {
    if (!authenticated) {
      toast.warning('Please sign in to post comments.')
      return
    }

    if (!replyText.trim() || !post || submitting) return
    const textToSend = replyText.trim()
    setSubmitting(true)

    try {
      const res = await api.post(`/community/posts/${post.id}/comments`, {
        content: textToSend,
        parentId: parentId || null,
        turnstileToken: 'dev-bypass-token',
      })

      playNotificationSound('reward')
      const newComment = res.data
      setComments((prev) => {
        if (prev.some((c) => Number(c.id) === Number(newComment.id))) {
          return prev
        }
        return [...prev, { ...newComment, userVote: 1 }].sort((a, b) => (a.path || '').localeCompare(b.path || ''))
      })
      setReplyText('')
      setReplyingToId(null)
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Could not publish comment. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <Container maxWidth="md" sx={{ py: 4 }}>
          <PostDetailSkeleton />
        </Container>
      </MainLayout>
    )
  }

  if (!post) {
    return (
      <MainLayout>
        <Container maxWidth="md" sx={{ py: 12, textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            Post Not Found
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            The requested discussion thread could not be found or has been moved.
          </Typography>
          <Button variant="contained" component={Link} href="/community">
            Return to Community Feed
          </Button>
        </Container>
      </MainLayout>
    )
  }

  const postAuthorSlug = toUsernameSlug(post.author)
  const postAuthorUrl = getUserProfileUrl(post.author)
  const postAuthorAvatar = getGravatarUrl(post.author?.avatarUrl, postAuthorSlug)

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>


        <Button
          startIcon={<ArrowBackIcon />}
          component={Link}
          href="/community"
          sx={{ mb: 2, textTransform: 'none', fontWeight: 700 }}
        >
          Back to g/{boardSlug || post.board?.slug || 'pc-gaming'}
        </Button>

        {/* Post Card */}
        <Card variant="outlined" sx={{ borderRadius: 2.5, display: 'flex', mb: 3, overflow: 'hidden' }}>
          {/* Post Votes Controller */}
          <Box
            sx={{
              width: 58,
              bgcolor: 'background.neutral',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 2.5,
              flexShrink: 0,
              borderRight: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Tooltip
              title={post.userVote === 1 ? 'On Fire! 🔥 (Ignited) — Click to extinguish' : 'Ignite (Fire) 🔥 — Verified intel & high performance'}
              arrow
              placement="top"
            >
              <IconButton
                size="small"
                onClick={() => handleVotePost(1)}
                aria-label="Ignite Fire Upvote"
                sx={{
                  color: post.userVote === 1 ? '#FF5722' : 'text.secondary',
                  bgcolor: post.userVote === 1 ? 'rgba(255, 87, 34, 0.16)' : 'transparent',
                  filter: post.userVote === 1 ? 'drop-shadow(0 0 7px rgba(255, 87, 34, 0.75))' : 'none',
                  transition: 'all 0.2s',
                  '&:hover': {
                    color: '#FF5722',
                    bgcolor: 'rgba(255, 87, 34, 0.22)',
                    filter: 'drop-shadow(0 0 9px rgba(255, 87, 34, 0.9))',
                  },
                }}
              >
                <WhatshotIcon sx={{ fontSize: 22 }} />
              </IconButton>
            </Tooltip>

            <Tooltip title={`${post.score} Intel Heat`} arrow placement="right">
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 900,
                  my: 0.75,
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
              title={post.userVote === -1 ? 'Frozen! ❄️ (Ice) — Click to thaw' : 'Freeze (Ice) ❄️ — Stutters, inaccurate or unhelpful'}
              arrow
              placement="bottom"
            >
              <IconButton
                size="small"
                onClick={() => handleVotePost(-1)}
                aria-label="Freeze Ice Downvote"
                sx={{
                  color: post.userVote === -1 ? '#00F0FF' : 'text.secondary',
                  bgcolor: post.userVote === -1 ? 'rgba(0, 240, 255, 0.16)' : 'transparent',
                  filter: post.userVote === -1 ? 'drop-shadow(0 0 7px rgba(0, 240, 255, 0.75))' : 'none',
                  transition: 'all 0.2s',
                  '&:hover': {
                    color: '#00F0FF',
                    bgcolor: 'rgba(0, 240, 255, 0.22)',
                    filter: 'drop-shadow(0 0 9px rgba(0, 240, 255, 0.9))',
                  },
                }}
              >
                <AcUnitIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          </Box>

          <CardContent sx={{ flexGrow: 1, p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
              <Avatar
                component={Link}
                href={postAuthorUrl}
                src={postAuthorAvatar}
                alt={postAuthorSlug}
                sx={{ width: 28, height: 28, cursor: 'pointer', textDecoration: 'none' }}
              >
                {postAuthorSlug.charAt(0).toUpperCase()}
              </Avatar>
              <Tooltip title={`View u/${postAuthorSlug}'s profile`}>
                <Typography
                  component={Link}
                  href={postAuthorUrl}
                  variant="subtitle2"
                  sx={{
                    fontWeight: 800,
                    color: 'text.primary',
                    textDecoration: 'none',
                    '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                  }}
                >
                  u/{postAuthorSlug}
                </Typography>
              </Tooltip>
              <Chip
                label={`g/${post.board?.slug || boardSlug}`}
                size="small"
                color="primary"
                sx={{ height: 20, fontSize: 10, fontWeight: 800 }}
              />
              {post.game && (
                <Chip
                  component={Link}
                  href={`/games/${post.game.slug}`}
                  clickable
                  icon={<SportsEsportsIcon sx={{ fontSize: '13px !important' }} />}
                  label={`🎮 ${post.game.title}`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: 10.5,
                    fontWeight: 900,
                    bgcolor: 'rgba(0, 240, 255, 0.14)',
                    color: '#00F0FF',
                    border: '1px solid rgba(0, 240, 255, 0.45)',
                    textDecoration: 'none',
                  }}
                />
              )}
              <Chip
                label={`${post.author?.karma || 0} karma`}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: 10 }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                • {fRelativeOrDate(post.createdAt)}
              </Typography>

              {/* Thread Subscription Button */}
              <Tooltip
                title={
                  isSubscribed
                    ? 'Subscribed to replies & fixes (Click to unsubscribe)'
                    : 'Subscribe to thread to receive notifications when gamers reply'
                }
                arrow
              >
                <Button
                  size="small"
                  variant={isSubscribed ? 'contained' : 'outlined'}
                  color={isSubscribed ? 'primary' : 'inherit'}
                  startIcon={
                    subscribing ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : isSubscribed ? (
                      <NotificationsActiveIcon sx={{ fontSize: 16 }} />
                    ) : (
                      <NotificationsNoneIcon sx={{ fontSize: 16 }} />
                    )
                  }
                  onClick={handleToggleSubscribe}
                  sx={{
                    ml: { xs: 0, sm: 'auto' },
                    fontWeight: 800,
                    fontSize: 12,
                    height: 28,
                    borderRadius: 1.5,
                    textTransform: 'none',
                    borderColor: 'divider',
                  }}
                >
                  {isSubscribed ? `Subscribed (${subscribersCount})` : `Subscribe (${subscribersCount})`}
                </Button>
              </Tooltip>
            </Stack>



            <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
              {post.title}
            </Typography>

            <Typography variant="body1" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7, color: 'text.primary' }}>
              {post.content}
            </Typography>
          </CardContent>
        </Card>

        <AdSlot placement="in_content" slotId="post_middle" />

        {/* Root Comment Box: Auth Guarded */}
        {authenticated ? (
          <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2, mb: 4 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
              Join the Discussion
            </Typography>
            <TextField
              multiline
              rows={3}
              value={replyingToId === null ? replyText : ''}
              onChange={(e) => {
                setReplyingToId(null)
                setReplyText(e.target.value)
              }}
              placeholder="What are your thoughts on this benchmark or optimization test?"
              fullWidth
              sx={{ mb: 1.5 }}
            />
            <Stack direction="row" justifyContent="flex-end">
              <Button
                variant="contained"
                disabled={!replyText.trim() || submitting}
                onClick={() => handleSendComment(null)}
                sx={{ fontWeight: 700 }}
              >
                {submitting ? <CircularProgress size={18} color="inherit" /> : 'Post Comment'}
              </Button>
            </Stack>
          </Paper>
        ) : (
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 2,
              mb: 4,
              textAlign: 'center',
              bgcolor: 'background.neutral',
              border: '1.5px dashed',
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5 }}>
              Sign In to Participate in Gaming Telemetry
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
              Only authenticated rig builders can submit discussion responses, test results, and cast votes.
            </Typography>
            <Button
              variant="contained"
              color="primary"
              component={Link}
              href={paths.auth.signIn}
              sx={{ fontWeight: 800, px: 3 }}
            >
              Sign In to Comment
            </Button>
          </Paper>
        )}

        <Divider sx={{ mb: 3 }} />

        {/* Comment Hierarchy Thread */}
        <Typography variant="h6" sx={{ fontWeight: 900, mb: 2 }}>
          Intel Responses ({comments.length})
        </Typography>

        <Stack spacing={2}>
          {comments.map((comment) => {
            const indentLevel = Math.min(comment.depth || 0, 4)
            const commAuthorSlug = toUsernameSlug(comment.author)
            const commAuthorUrl = getUserProfileUrl(comment.author)
            const commAuthorAvatar = getGravatarUrl(comment.author?.avatarUrl, commAuthorSlug)

            return (
              <Box
                key={comment.id}
                sx={{
                  ml: indentLevel * 3.5,
                  position: 'relative',
                  '&::before': indentLevel > 0 ? {
                    content: '""',
                    position: 'absolute',
                    left: -16,
                    top: 0,
                    bottom: 0,
                    width: '2px',
                    bgcolor: 'divider',
                  } : {},
                }}
              >
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    transition: 'all 0.2s',
                    '&:hover': { borderColor: 'primary.main' },
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Avatar
                      component={Link}
                      href={commAuthorUrl}
                      src={commAuthorAvatar}
                      alt={commAuthorSlug}
                      sx={{ width: 22, height: 22, cursor: 'pointer', textDecoration: 'none' }}
                    >
                      {commAuthorSlug.charAt(0).toUpperCase()}
                    </Avatar>
                    <Tooltip title={`View u/${commAuthorSlug}'s profile`}>
                      <Typography
                        component={Link}
                        href={commAuthorUrl}
                        variant="subtitle2"
                        sx={{
                          fontWeight: 800,
                          fontSize: 13,
                          color: 'text.primary',
                          textDecoration: 'none',
                          '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                        }}
                      >
                        u/{commAuthorSlug}
                      </Typography>
                    </Tooltip>
                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                      {fRelativeOrDate(comment.createdAt)}
                    </Typography>
                  </Stack>

                  <Typography variant="body2" sx={{ mb: 1.5, color: 'text.primary', lineHeight: 1.6 }}>
                    {comment.content}
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center">
                    <Stack direction="row" alignItems="center" sx={{ bgcolor: 'background.neutral', borderRadius: 1.5, p: 0.25 }}>
                      <Tooltip
                        title={comment.userVote === 1 ? 'On Fire! 🔥 — Click to extinguish' : 'Ignite (Fire) 🔥 — Helpful solution'}
                        arrow
                        placement="top"
                      >
                        <IconButton
                          size="small"
                          onClick={() => handleVoteComment(comment.id, 1)}
                          aria-label="Ignite Fire Upvote"
                          sx={{
                            color: comment.userVote === 1 ? '#FF5722' : 'text.secondary',
                            bgcolor: comment.userVote === 1 ? 'rgba(255, 87, 34, 0.16)' : 'transparent',
                            filter: comment.userVote === 1 ? 'drop-shadow(0 0 6px rgba(255, 87, 34, 0.7))' : 'none',
                            '&:hover': { color: '#FF5722', bgcolor: 'rgba(255, 87, 34, 0.2)' },
                          }}
                        >
                          <WhatshotIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>

                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 900,
                          px: 0.75,
                          color:
                            comment.userVote === 1
                              ? '#FF5722'
                              : comment.userVote === -1
                              ? '#00F0FF'
                              : 'text.primary',
                        }}
                      >
                        {comment.score}
                      </Typography>

                      <Tooltip
                        title={comment.userVote === -1 ? 'Frozen! ❄️ — Click to thaw' : 'Freeze (Ice) ❄️ — Unhelpful or off-topic'}
                        arrow
                        placement="bottom"
                      >
                        <IconButton
                          size="small"
                          onClick={() => handleVoteComment(comment.id, -1)}
                          aria-label="Freeze Ice Downvote"
                          sx={{
                            color: comment.userVote === -1 ? '#00F0FF' : 'text.secondary',
                            bgcolor: comment.userVote === -1 ? 'rgba(0, 240, 255, 0.16)' : 'transparent',
                            filter: comment.userVote === -1 ? 'drop-shadow(0 0 6px rgba(0, 240, 255, 0.7))' : 'none',
                            '&:hover': { color: '#00F0FF', bgcolor: 'rgba(0, 240, 255, 0.2)' },
                          }}
                        >
                          <AcUnitIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>

                    <Button
                      size="small"
                      color="inherit"
                      startIcon={<ReplyIcon sx={{ fontSize: 15 }} />}
                      onClick={() => {
                        setReplyingToId(comment.id)
                        setReplyText('')
                      }}
                      sx={{ textTransform: 'none', fontSize: 12, fontWeight: 700 }}
                    >
                      Reply
                    </Button>
                  </Stack>

                  {/* Inline Reply Form */}
                  {replyingToId === comment.id && (
                    <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                      <TextField
                        size="small"
                        multiline
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Replying to u/${commAuthorSlug}...`}
                        fullWidth
                        sx={{ mb: 1 }}
                      />
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button size="small" onClick={() => setReplyingToId(null)}>
                          Cancel
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          disabled={!replyText.trim() || submitting}
                          onClick={() => handleSendComment(comment.id)}
                        >
                          {submitting ? <CircularProgress size={16} color="inherit" /> : 'Reply'}
                        </Button>
                      </Stack>
                    </Box>
                  )}
                </Paper>
              </Box>
            )
          })}
        </Stack>
      </Container>
    </MainLayout>
  )
}
