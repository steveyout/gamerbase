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
import { toast } from 'src/components/snackbar';
import { playNotificationSound } from 'src/utils/notification-sound';
import { PlaymateProfile } from './types';

// ----------------------------------------------------------------------

interface PlaymateCardProps {
  profile: PlaymateProfile;
}

export function PlaymateCard({ profile }: PlaymateCardProps) {
  const theme = useTheme();

  const handleCopy = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
    playNotificationSound('vote');
  };

  const favoriteGames = Array.isArray(profile.favoriteGames)
    ? profile.favoriteGames
    : [];

  return (
    <Card
      sx={{
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderRadius: 2,
        border: '1px solid',
        borderColor: alpha(theme.palette.divider, 0.6),
        background: (t) =>
          `linear-gradient(145deg, ${alpha(t.palette.background.paper, 0.95)} 0%, ${alpha(
            (t.palette.background as any).neutral,
            0.2
          )} 100%)`,
        transition: 'all 0.25s ease-in-out',
        '&:hover': {
          transform: 'translateY(-3px)',
          borderColor: theme.palette.primary.main,
          boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.2)}`,
        },
      }}
    >
      <div>
        {/* Header: Avatar, Name, Country */}
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
          <Avatar
            src={profile.avatarUrl || profile.user?.avatarUrl || undefined}
            sx={{
              width: 46,
              height: 46,
              border: '2px solid',
              borderColor: 'primary.main',
              boxShadow: `0 0 12px ${alpha(theme.palette.primary.main, 0.3)}`,
            }}
          >
            {profile.displayName?.charAt(0) || 'G'}
          </Avatar>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 800 }}>
                {profile.displayName}
              </Typography>
              {profile.user?.karma !== undefined && (
                <Chip
                  size="small"
                  icon={<Iconify icon="solar:shield-check-bold" width={12} />}
                  label={`${profile.user.karma} KP`}
                  sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
                />
              )}
            </Stack>

            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.25 }}>
              {profile.countryCode && profile.countryCode !== 'GL' ? (
                <FlagIcon code={profile.countryCode} sx={{ width: 14, height: 14, borderRadius: '50%' }} />
              ) : (
                <Iconify icon="solar:global-bold" width={14} sx={{ color: 'text.secondary' }} />
              )}
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                {profile.country || 'Global'} • {profile.language || 'English'}
              </Typography>
            </Stack>
          </Box>
        </Stack>

        {/* Bio */}
        {profile.bio && (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: '0.82rem',
              mb: 1.5,
            }}
          >
            {profile.bio}
          </Typography>
        )}

        {/* Favorite Games */}
        {favoriteGames.length > 0 && (
          <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mb: 1.75 }}>
            {favoriteGames.slice(0, 3).map((g) => (
              <Chip
                key={g}
                size="small"
                label={g}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }}
              />
            ))}
            {favoriteGames.length > 3 && (
              <Chip
                size="small"
                label={`+${favoriteGames.length - 3}`}
                variant="outlined"
                sx={{ height: 22, fontSize: '0.7rem' }}
              />
            )}
          </Stack>
        )}

        {/* Gamer Tags / In-Game IDs Grid with 1-Click Copy */}
        <Stack spacing={0.75} sx={{ mb: 2 }}>
          {profile.pubgId && (
            <Tooltip title="Click to copy PUBG ID" arrow>
              <Chip
                size="small"
                icon={<Iconify icon="solar:gamepad-bold" width={14} sx={{ color: '#FF7700' }} />}
                label={`PUBG: ${profile.pubgId}`}
                onClick={() => handleCopy(profile.pubgId!, 'PUBG ID')}
                deleteIcon={<Iconify icon="solar:copy-bold" width={14} />}
                onDelete={() => handleCopy(profile.pubgId!, 'PUBG ID')}
                sx={{
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  bgcolor: alpha('#FF7700', 0.1),
                  borderColor: alpha('#FF7700', 0.3),
                  '&:hover': { bgcolor: alpha('#FF7700', 0.2) },
                }}
              />
            </Tooltip>
          )}

          {profile.riotId && (
            <Tooltip title="Click to copy Riot ID" arrow>
              <Chip
                size="small"
                icon={<Iconify icon="solar:target-bold" width={14} sx={{ color: '#EB0029' }} />}
                label={`Riot: ${profile.riotId}`}
                onClick={() => handleCopy(profile.riotId!, 'Riot ID')}
                deleteIcon={<Iconify icon="solar:copy-bold" width={14} />}
                onDelete={() => handleCopy(profile.riotId!, 'Riot ID')}
                sx={{
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  bgcolor: alpha('#EB0029', 0.1),
                  borderColor: alpha('#EB0029', 0.3),
                  '&:hover': { bgcolor: alpha('#EB0029', 0.2) },
                }}
              />
            </Tooltip>
          )}

          {profile.steamId && (
            <Tooltip title="Click to copy Steam ID" arrow>
              <Chip
                size="small"
                icon={<Iconify icon="solar:laptop-bold" width={14} sx={{ color: '#1B2838' }} />}
                label={`Steam: ${profile.steamId}`}
                onClick={() => handleCopy(profile.steamId!, 'Steam ID')}
                deleteIcon={<Iconify icon="solar:copy-bold" width={14} />}
                onDelete={() => handleCopy(profile.steamId!, 'Steam ID')}
                sx={{
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  bgcolor: alpha(theme.palette.text.primary, 0.08),
                }}
              />
            </Tooltip>
          )}

          {profile.discordTag && (
            <Tooltip title="Click to copy Discord Tag" arrow>
              <Chip
                size="small"
                icon={<Iconify icon="solar:chat-round-line-bold" width={14} sx={{ color: '#5865F2' }} />}
                label={`Discord: ${profile.discordTag}`}
                onClick={() => handleCopy(profile.discordTag!, 'Discord Tag')}
                deleteIcon={<Iconify icon="solar:copy-bold" width={14} />}
                onDelete={() => handleCopy(profile.discordTag!, 'Discord Tag')}
                sx={{
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  bgcolor: alpha('#5865F2', 0.1),
                  '&:hover': { bgcolor: alpha('#5865F2', 0.2) },
                }}
              />
            </Tooltip>
          )}
        </Stack>
      </div>

      {/* Footer Details: Playstyle & Mic */}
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
        <Stack direction="row" alignItems="center" spacing={1}>
          <Iconify
            icon={profile.micPreferred ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'}
            width={16}
            sx={{ color: profile.micPreferred ? 'success.main' : 'text.disabled' }}
          />
          <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
            {profile.micPreferred ? 'Mic Ready' : 'Mic Optional'}
          </Typography>
        </Stack>

        <Chip
          size="small"
          label={profile.playstyle || 'Casual'}
          color={profile.playstyle?.includes('Ranked') ? 'warning' : 'default'}
          sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
        />
      </Stack>
    </Card>
  );
}
