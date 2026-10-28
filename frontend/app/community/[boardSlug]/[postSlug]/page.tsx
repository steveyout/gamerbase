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
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ReplyIcon from '@mui/icons-material/Reply'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { MainLayout } from 'src/layouts/main'
import { AdSlot } from 'src/components/monetization/ad-slot'
import { api } from 'src/utils/api'
import { io, Socket } from 'socket.io-client'

interface CommentItem {
  id: number
  postId: number
  parentId: number | null
  content: string
  path: string
  depth: number
  score: number
  createdAt: string
  author?: { fullName: string; avatarUrl: string; karma: number }
}

export default function PostDetailPage() {
  const params = useParams()
  const postSlug = params.postSlug as string
  const boardSlug = params.boardSlug as string

  const [post, setPost] = useState<any>(null)
  const [comments, setComments] = useState<CommentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [replyText, setReplyText] = useState('')
  const [replyingToId, setReplyingToId] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchPost = () => {
    api
      .get(`/community/posts/${postSlug}`)
      .then((res) => {
        setPost(res.data.post)
        setComments(res.data.comments || [])
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to load post detail:', err)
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
        if (prev.some((c) => c.id === newComment.id)) return prev
        return [...prev, newComment].sort((a, b) => a.path.localeCompare(b.path))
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

  const handleVotePost = async (value: 1 | -1) => {
    if (!post) return
    setPost((prev: any) => ({ ...prev, score: prev.score + value }))

    try {
      await api.post('/community/vote', {
        voteableType: 'post',
        voteableId: post.id,
        value,
      })
    } catch {
      fetchPost()
    }
  }

  const handleVoteComment = async (commentId: number, value: 1 | -1) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, score: c.score + value } : c))
    )

    try {
      await api.post('/community/vote', {
        voteableType: 'comment',
        voteableId: commentId,
        value,
      })
    } catch {
      fetchPost()
    }
  }

  const handleSendComment = async (parentId?: number | null) => {
    if (!replyText.trim() || !post) return
    setSubmitting(true)

    try {
      const res = await api.post(`/community/posts/${post.id}/comments`, {
        content: replyText,
        parentId: parentId || null,
        turnstileToken: 'dev-bypass-token',
      })

      // Optimistically append comment
      setComments((prev) => [...prev, res.data].sort((a, b) => a.path.localeCompare(b.path)))
      setReplyText('')
      setReplyingToId(null)
      setSubmitting(false)
    } catch (e) {
      console.error('Failed to post comment:', e)
      setSubmitting(false)
    }
  }

  if (loading || !post) {
    return (
      <MainLayout>
        <Container maxWidth="md" sx={{ py: 12, textAlign: 'center' }}>
          <CircularProgress size={40} />
        </Container>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          component={Link}
          href="/community"
          sx={{ mb: 2, textTransform: 'none', fontWeight: 700 }}
        >
          Back to r/{boardSlug}
        </Button>

        {/* Post Card */}
        <Card variant="outlined" sx={{ borderRadius: 2, display: 'flex', mb: 3 }}>
          {/* Post Votes */}
          <Box
            sx={{
              width: 54,
              bgcolor: 'background.neutral',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              py: 2,
              flexShrink: 0,
            }}
          >
            <IconButton size="small" onClick={() => handleVotePost(1)}>
              <ArrowUpwardIcon />
            </IconButton>
            <Typography variant="subtitle2" sx={{ fontWeight: 900, my: 0.5 }}>
              {post.score}
            </Typography>
            <IconButton size="small" onClick={() => handleVotePost(-1)}>
              <ArrowDownwardIcon />
            </IconButton>
          </Box>

          <CardContent sx={{ flexGrow: 1, p: 3 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
              <Avatar src={post.author?.avatarUrl} sx={{ width: 26, height: 26 }}>
                {post.author?.fullName?.charAt(0) || 'U'}
              </Avatar>
              <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                u/{post.author?.fullName || 'Gamer'}
              </Typography>
              <Chip
                label={`${post.author?.karma || 0} karma`}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: 10 }}
              />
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

        {/* Root Comment Box */}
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
              {submitting ? <CircularProgress size={18} /> : 'Post Comment'}
            </Button>
          </Stack>
        </Paper>

        {/* Hierarchical Comments Tree */}
        <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
          {comments.length} Comments
        </Typography>

        <Stack spacing={2}>
          {comments.map((comment) => {
            const indentLevel = Math.min(comment.depth, 6)

            return (
              <Box
                key={comment.id}
                sx={{
                  ml: indentLevel * 3.5,
                  pl: indentLevel > 0 ? 2 : 0,
                  borderLeft: indentLevel > 0 ? '2px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Avatar src={comment.author?.avatarUrl} sx={{ width: 22, height: 22, fontSize: 11 }}>
                      {comment.author?.fullName?.charAt(0) || 'U'}
                    </Avatar>
                    <Typography variant="caption" sx={{ fontWeight: 800 }}>
                      u/{comment.author?.fullName || 'Gamer'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                      • {comment.author?.karma || 0} karma
                    </Typography>
                  </Stack>

                  <Typography variant="body2" sx={{ lineHeight: 1.6, mb: 1.5 }}>
                    {comment.content}
                  </Typography>

                  <Stack direction="row" spacing={2} alignItems="center">
                    <Stack direction="row" alignItems="center">
                      <IconButton size="small" onClick={() => handleVoteComment(comment.id, 1)}>
                        <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                      <Typography variant="caption" sx={{ fontWeight: 800, mx: 0.5 }}>
                        {comment.score}
                      </Typography>
                      <IconButton size="small" onClick={() => handleVoteComment(comment.id, -1)}>
                        <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                      </IconButton>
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
                        placeholder={`Replying to u/${comment.author?.fullName}...`}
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
                          Reply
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
