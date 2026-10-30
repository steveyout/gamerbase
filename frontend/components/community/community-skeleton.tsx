'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';

// ----------------------------------------------------------------------

export function PostCardSkeleton() {
  return (
    <Card
      variant="outlined"
      sx={{
        display: 'flex',
        borderRadius: 2.5,
        bgcolor: 'background.paper',
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      {/* Left Vote Column Skeleton */}
      <Box
        sx={{
          width: 52,
          bgcolor: 'background.neutral',
          borderRight: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          py: 2,
          gap: 0.75,
        }}
      >
        <Skeleton variant="circular" width={22} height={22} animation="wave" />
        <Skeleton variant="text" width={24} height={18} animation="wave" />
        <Skeleton variant="circular" width={22} height={22} animation="wave" />
      </Box>

      {/* Main Post Body Skeleton */}
      <Box sx={{ p: { xs: 2, sm: 2.5 }, flexGrow: 1, minWidth: 0 }}>
        {/* Meta Bar */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }} flexWrap="wrap">
          <Skeleton variant="circular" width={28} height={28} animation="wave" />
          <Skeleton variant="rounded" width={80} height={22} sx={{ borderRadius: 1 }} animation="wave" />
          <Skeleton variant="text" width={90} height={20} animation="wave" />
          <Skeleton variant="text" width={60} height={16} animation="wave" />
        </Stack>

        {/* Post Title */}
        <Skeleton variant="text" width="85%" height={30} sx={{ mb: 1 }} animation="wave" />

        {/* Post Snippet */}
        <Skeleton variant="text" width="98%" height={20} animation="wave" />
        <Skeleton variant="text" width="75%" height={20} sx={{ mb: 2 }} animation="wave" />

        {/* Action Bar */}
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Skeleton variant="rounded" width={95} height={28} sx={{ borderRadius: 1.5 }} animation="wave" />
          <Skeleton variant="rounded" width={75} height={28} sx={{ borderRadius: 1.5 }} animation="wave" />
          <Skeleton variant="rounded" width={70} height={28} sx={{ borderRadius: 1.5 }} animation="wave" />
        </Stack>
      </Box>
    </Card>
  );
}

// ----------------------------------------------------------------------

export function PostFeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Stack spacing={2.5}>
      {Array.from({ length: count }).map((_, index) => (
        <PostCardSkeleton key={index} />
      ))}
    </Stack>
  );
}

// ----------------------------------------------------------------------

export function CommentItemSkeleton({ depth = 0 }: { depth?: number }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: 'background.paper',
        borderColor: 'divider',
        ml: depth > 0 ? { xs: 2, sm: 4 } : 0,
      }}
    >
      {/* Comment Header */}
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.25 }}>
        <Skeleton variant="circular" width={32} height={32} animation="wave" />
        <Box sx={{ flexGrow: 1 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Skeleton variant="text" width={110} height={20} animation="wave" />
            <Skeleton variant="rounded" width={55} height={18} sx={{ borderRadius: 1 }} animation="wave" />
          </Stack>
          <Skeleton variant="text" width={75} height={14} animation="wave" />
        </Box>
      </Stack>

      {/* Comment Text */}
      <Skeleton variant="text" width="95%" height={18} animation="wave" />
      <Skeleton variant="text" width="80%" height={18} sx={{ mb: 1.5 }} animation="wave" />

      {/* Comment Actions */}
      <Stack direction="row" spacing={1} alignItems="center">
        <Skeleton variant="rounded" width={70} height={24} sx={{ borderRadius: 1 }} animation="wave" />
        <Skeleton variant="rounded" width={55} height={24} sx={{ borderRadius: 1 }} animation="wave" />
      </Stack>
    </Paper>
  );
}

// ----------------------------------------------------------------------

export function CommentListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <Stack spacing={2}>
      {Array.from({ length: count }).map((_, index) => (
        <CommentItemSkeleton key={index} depth={index % 2 === 1 ? 1 : 0} />
      ))}
    </Stack>
  );
}

// ----------------------------------------------------------------------

export function PostDetailSkeleton() {
  return (
    <Box>
      {/* Back Button Skeleton */}
      <Skeleton variant="rounded" width={110} height={34} sx={{ mb: 3, borderRadius: 1.5 }} animation="wave" />

      {/* Main Post Thread Card Skeleton */}
      <Card
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 4 },
          borderRadius: 3,
          bgcolor: 'background.paper',
          borderColor: 'divider',
          mb: 4,
        }}
      >
        {/* Author Specs & Meta */}
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
          <Skeleton variant="circular" width={48} height={48} animation="wave" />
          <Box sx={{ flexGrow: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Skeleton variant="text" width={140} height={24} animation="wave" />
              <Skeleton variant="rounded" width={65} height={20} sx={{ borderRadius: 1 }} animation="wave" />
            </Stack>
            <Skeleton variant="text" width={220} height={18} animation="wave" />
          </Box>
          <Skeleton variant="rounded" width={90} height={26} sx={{ borderRadius: 1 }} animation="wave" />
        </Stack>

        {/* Title */}
        <Skeleton variant="text" width="90%" height={40} sx={{ mb: 2 }} animation="wave" />

        {/* Content Paragraphs */}
        <Skeleton variant="text" width="100%" height={22} animation="wave" />
        <Skeleton variant="text" width="96%" height={22} animation="wave" />
        <Skeleton variant="text" width="88%" height={22} animation="wave" />
        <Skeleton variant="text" width="94%" height={22} animation="wave" />
        <Skeleton variant="text" width="60%" height={22} sx={{ mb: 3 }} animation="wave" />

        <Divider sx={{ my: 2.5 }} />

        {/* Action Bar */}
        <Stack direction="row" spacing={2} alignItems="center">
          <Skeleton variant="rounded" width={110} height={36} sx={{ borderRadius: 2 }} animation="wave" />
          <Skeleton variant="rounded" width={90} height={36} sx={{ borderRadius: 2 }} animation="wave" />
          <Skeleton variant="rounded" width={80} height={36} sx={{ borderRadius: 2 }} animation="wave" />
        </Stack>
      </Card>

      {/* Comments Section Heading */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
        <Skeleton variant="text" width={180} height={32} animation="wave" />
        <Skeleton variant="rounded" width={120} height={32} sx={{ borderRadius: 1.5 }} animation="wave" />
      </Stack>

      {/* Comments List Skeleton */}
      <CommentListSkeleton count={3} />
    </Box>
  );
}
