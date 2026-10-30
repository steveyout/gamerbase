'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { paths } from 'src/routes/paths';
import { api } from 'src/utils/api';
import { fRelativeOrDate } from 'src/utils/format-time';
import { PostFeedSkeleton } from 'src/components/community/community-skeleton';

// ----------------------------------------------------------------------

export default function UserDiscussionsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/user/discussions')
      .then((res) => {
        setPosts(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        setPosts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardContent maxWidth="lg">
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            My Discussions & Shader Fixes
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Intel threads, shader compilation fixes, and performance guides you published.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          component={Link}
          href={paths.community.root}
          startIcon={<Iconify icon="solar:chat-round-dots-bold" />}
          sx={{ fontWeight: 800 }}
        >
          Post New Intel
        </Button>
      </Stack>

      {loading ? (
        <PostFeedSkeleton count={3} />
      ) : posts.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center', borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Iconify icon="solar:chat-round-dots-bold-duotone" sx={{ width: 48, height: 48, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            No discussions published yet
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
            Found a stutter fix or graphics tweak? Share it with the community to earn Contributor Rep!
          </Typography>
          <Button
            variant="outlined"
            component={Link}
            href={paths.community.root}
            sx={{ fontWeight: 800 }}
          >
            Visit Community Deck
          </Button>
        </Card>
      ) : (
        <Stack spacing={2.5}>
          {posts.map((post) => (
            <Card
              key={post.id}
              sx={{
                p: 3,
                borderRadius: 2.5,
                border: '1px solid',
                borderColor: post.isSolution ? 'success.main' : 'divider',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={post.board?.name || 'General Intel'}
                    size="small"
                    color="primary"
                    sx={{ fontWeight: 800, fontSize: 10 }}
                  />
                  {post.isSolution && (
                    <Chip
                      icon={<Iconify icon="solar:check-circle-bold" />}
                      label="VERIFIED SOLUTION (+15 Rep)"
                      size="small"
                      color="success"
                      sx={{ fontWeight: 800, fontSize: 10 }}
                    />
                  )}
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {fRelativeOrDate(post.createdAt)}
                  </Typography>
                </Stack>

                <Chip
                  icon={<Iconify icon="solar:bolt-bold" sx={{ color: '#00F0FF' }} />}
                  label={`${post.helpfulReactionsCount || post.score || 0} Helpful Upvotes`}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>

              <Typography
                variant="h6"
                component={Link}
                href={`/community/${post.board?.slug || 'pc-gaming'}/${post.slug}`}
                sx={{
                  fontWeight: 800,
                  color: 'text.primary',
                  textDecoration: 'none',
                  display: 'block',
                  mb: 1,
                  '&:hover': { color: 'primary.main' },
                }}
              >
                {post.title}
              </Typography>

              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.6 }}>
                {post.content}
              </Typography>

              <Stack direction="row" spacing={2} sx={{ pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                  💬 {post.commentsCount || 0} Replies
                </Typography>
              </Stack>
            </Card>
          ))}
        </Stack>
      )}
    </DashboardContent>
  );
}
