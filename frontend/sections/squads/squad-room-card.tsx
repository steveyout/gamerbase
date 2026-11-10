'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify, FlagIcon } from 'src/components/iconify';
import { fRelativeOrDate } from 'src/utils/format-time';
import { SquadRoom } from './types';

// ----------------------------------------------------------------------

interface SquadRoomCardProps {
  room: SquadRoom;
  onOpenRoom: (room: SquadRoom) => void;
  onQuickJoin?: (room: SquadRoom) => void;
  isUserInRoom?: boolean;
}

export function SquadRoomCard({ room, onOpenRoom, onQuickJoin, isUserInRoom }: SquadRoomCardProps) {
  const theme = useTheme();

  const isFull = room.status === 'full' || room.currentPlayers >= room.maxPlayers;
  const isClosed = room.status === 'closed';
  const isInGame = room.status === 'in_game';

  const statusColor = isClosed
    ? 'default'
    : isInGame
      ? 'warning'
      : isFull
        ? 'error'
        : 'success';

  const statusLabel = isClosed
    ? 'Closed'
    : isInGame
      ? 'In Match'
      : isFull
        ? 'Full Squad'
        : 'Open Slots';

  // Build slot placeholders array
  const totalSlots = room.maxPlayers || 4;
  const members = room.members || [];

  return (
    <Card
      sx={{
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        borderRadius: 2,
        border: '1px solid',
        borderColor: isUserInRoom
          ? alpha(theme.palette.primary.main, 0.4)
          : alpha(theme.palette.divider, 0.6),
        background: (t) =>
          `linear-gradient(145deg, ${alpha(t.palette.background.paper, 0.95)} 0%, ${alpha(
            isUserInRoom ? ((t.palette.primary as any).darker || t.palette.primary.dark) : (t.palette.background as any).neutral,
            0.15
          )} 100%)`,
        boxShadow: (t) =>
          isUserInRoom
            ? `0 0 20px ${alpha(t.palette.primary.main, 0.25)}`
            : (t as any).customShadows?.card || '0 4px 16px rgba(0,0,0,0.1)',
        transition: 'all 0.25s ease-in-out',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: theme.palette.primary.main,
          boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.2)}`,
        },
      }}
    >
      {/* Top Bar: Game & Status */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5} sx={{ mb: 1.5 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 1.5,
              overflow: 'hidden',
              flexShrink: 0,
              bgcolor: 'background.neutral',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {room.gameCoverUrl ? (
              <Box
                component="img"
                src={room.gameCoverUrl}
                alt={room.gameName}
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Iconify icon="solar:gamepad-bold-duotone" width={22} sx={{ color: 'primary.main' }} />
            )}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700, color: 'text.primary' }}>
              {room.gameName}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {fRelativeOrDate(room.createdAt)}
            </Typography>
          </Box>
        </Stack>

        <Chip
          size="small"
          label={statusLabel}
          color={statusColor as any}
          variant={isFull ? 'outlined' : 'filled'}
          sx={{
            fontWeight: 700,
            fontSize: '0.72rem',
            height: 24,
            ...(room.status === 'open' && {
              boxShadow: `0 0 10px ${alpha(theme.palette.success.main, 0.4)}`,
            }),
          }}
        />
      </Stack>

      {/* Room Title & Host Info */}
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h6"
          sx={{
            fontSize: '1rem',
            fontWeight: 700,
            mb: 0.75,
            lineHeight: 1.3,
            cursor: 'pointer',
            '&:hover': { color: 'primary.main' },
          }}
          onClick={() => onOpenRoom(room)}
        >
          {room.title}
        </Typography>

        {room.description && (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: '0.82rem',
              mb: 1,
            }}
          >
            {room.description}
          </Typography>
        )}

        {/* Room Host & Gamer Tag */}
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
          <Avatar
            src={room.creator?.avatarUrl || room.creatorAvatarUrl || undefined}
            alt={room.creatorName}
            sx={{ width: 22, height: 22, fontSize: '0.7rem' }}
          >
            {room.creatorName?.charAt(0) || 'H'}
          </Avatar>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Host: <Box component="span" sx={{ color: 'text.primary' }}>{room.creatorName}</Box>
          </Typography>
          {room.hostInGameId && (
            <Chip
              size="small"
              icon={<Iconify icon="solar:tag-bold" width={12} />}
              label={`ID: ${room.hostInGameId}`}
              variant="outlined"
              sx={{ height: 20, fontSize: '0.68rem', bgcolor: alpha(theme.palette.primary.main, 0.08) }}
            />
          )}
        </Stack>
      </Box>

      {/* Meta Chips: Country, Language, Platform, Mic */}
      <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mb: 2 }}>
        <Chip
          size="small"
          icon={room.countryCode && room.countryCode !== 'GL' ? (
            <FlagIcon code={room.countryCode} sx={{ width: 14, height: 14, borderRadius: '50%' }} />
          ) : (
            <Iconify icon="solar:global-bold" width={14} />
          )}
          label={room.country || 'Global'}
          variant="outlined"
          sx={{ height: 22, fontSize: '0.72rem', borderColor: alpha(theme.palette.divider, 0.8) }}
        />

        <Chip
          size="small"
          icon={<Iconify icon="solar:chat-round-dots-bold" width={14} />}
          label={room.language || 'English'}
          variant="outlined"
          sx={{ height: 22, fontSize: '0.72rem' }}
        />

        <Chip
          size="small"
          icon={<Iconify icon="solar:monitor-smartphone-bold" width={14} />}
          label={room.platform || 'Crossplay'}
          variant="outlined"
          sx={{ height: 22, fontSize: '0.72rem' }}
        />

        <Chip
          size="small"
          icon={
            <Iconify
              icon={room.micRequired ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'}
              width={14}
            />
          }
          label={room.micRequired ? 'Mic Req' : 'Mic Optional'}
          color={room.micRequired ? 'primary' : 'default'}
          variant="outlined"
          sx={{ height: 22, fontSize: '0.72rem' }}
        />

        {room.playstyle && (
          <Chip
            size="small"
            label={room.playstyle}
            color={room.playstyle.includes('Ranked') ? 'warning' : 'default'}
            variant={"soft" as any}
            sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
          />
        )}
      </Stack>

      {/* Slot Reservation Roster & Action Bar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          pt: 1.5,
          borderTop: '1px dashed',
          borderColor: 'divider',
        }}
      >
        {/* Squad Slots Visualizer */}
        <Stack direction="row" alignItems="center" spacing={0.75}>
          {Array.from({ length: totalSlots }).map((_, idx) => {
            const member = members[idx];
            if (member) {
              return (
                <Tooltip
                  key={member.id || idx}
                  title={`${member.displayName} (${member.role === 'host' ? 'Squad Leader' : 'Squadmate'})${
                    member.inGameId ? ` • ID: ${member.inGameId}` : ''
                  }`}
                  arrow
                >
                  <Avatar
                    src={member.avatarUrl || undefined}
                    sx={{
                      width: 28,
                      height: 28,
                      fontSize: '0.72rem',
                      border: '2px solid',
                      borderColor: member.role === 'host' ? 'warning.main' : 'primary.main',
                      bgcolor: member.role === 'host' ? 'warning.dark' : 'primary.dark',
                    }}
                  >
                    {member.displayName?.charAt(0) || 'P'}
                  </Avatar>
                </Tooltip>
              );
            }
            return (
              <Tooltip key={`empty-${idx}`} title="Open Squad Slot" arrow>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: '1.5px dashed',
                    borderColor: 'text.disabled',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'text.disabled',
                    fontSize: '0.75rem',
                  }}
                >
                  +
                </Box>
              </Tooltip>
            );
          })}
          <Typography variant="caption" sx={{ ml: 0.5, fontWeight: 700, color: 'text.secondary' }}>
            {room.currentPlayers}/{totalSlots}
          </Typography>
        </Stack>

        {/* Action Button */}
        <Button
          size="small"
          variant={(isUserInRoom ? 'contained' : 'soft') as any}
          color={isUserInRoom ? 'primary' : 'inherit'}
          startIcon={
            <Iconify
              icon={
                isUserInRoom
                  ? 'solar:chat-square-call-bold'
                  : isFull
                    ? 'solar:eye-bold'
                    : 'solar:user-plus-bold'
              }
              width={16}
            />
          }
          onClick={() => onOpenRoom(room)}
          sx={{
            fontWeight: 700,
            textTransform: 'none',
            px: 1.5,
          }}
        >
          {isUserInRoom ? 'In Squad (Chat)' : isFull ? 'View Roster' : 'Join & Chat'}
        </Button>
      </Stack>
    </Card>
  );
}
