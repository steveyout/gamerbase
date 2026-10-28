import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import Chip from '@mui/material/Chip';

import { fToNow } from 'src/utils/format-time';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const NOTIF_ICONS = {
  crack_alert: { icon: 'solar:shield-warning-bold', color: 'error.main' },
  benchmark_verified: { icon: 'solar:check-circle-bold', color: 'success.main' },
  rank_up: { icon: 'solar:cup-star-bold', color: '#00F0FF' },
  system: { icon: 'solar:bell-bing-bold', color: 'primary.main' },
  discussion_reply: { icon: 'solar:chat-round-dots-bold', color: 'warning.main' },
};

export function NotificationItem({ notification, onClick }) {
  const iconMeta = NOTIF_ICONS[notification.type] || {
    icon: 'solar:info-circle-bold',
    color: 'primary.main',
  };

  const isUnRead = notification.isRead === false || notification.isUnRead === true;

  const renderAvatar = (
    <ListItemAvatar>
      <Stack
        alignItems="center"
        justifyContent="center"
        sx={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          bgcolor: 'background.neutral',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Iconify icon={iconMeta.icon} sx={{ color: iconMeta.color, width: 22, height: 22 }} />
      </Stack>
    </ListItemAvatar>
  );

  const renderText = (
    <ListItemText
      disableTypography
      primary={
        <Typography variant="subtitle2" sx={{ fontWeight: isUnRead ? 800 : 600, color: 'text.primary' }}>
          {notification.title}
        </Typography>
      }
      secondary={
        <Stack spacing={0.5} sx={{ mt: 0.5 }}>
          {notification.message && (
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13, lineHeight: 1.4 }}>
              {notification.message}
            </Typography>
          )}
          <Stack direction="row" spacing={1} alignItems="center" sx={{ typography: 'caption', color: 'text.disabled' }}>
            <span>{notification.createdAt ? fToNow(notification.createdAt) : 'Just now'}</span>
            {notification.type && (
              <Chip
                label={notification.type.replace('_', ' ').toUpperCase()}
                size="small"
                sx={{ height: 18, fontSize: 9, fontWeight: 800 }}
              />
            )}
          </Stack>
        </Stack>
      }
    />
  );

  const renderUnReadBadge = isUnRead && (
    <Box
      sx={{
        top: 24,
        width: 8,
        height: 8,
        right: 18,
        borderRadius: '50%',
        bgcolor: '#00F0FF',
        boxShadow: '0 0 6px #00F0FF',
        position: 'absolute',
      }}
    />
  );

  return (
    <ListItemButton
      onClick={onClick}
      disableRipple
      sx={{
        p: 2,
        alignItems: 'flex-start',
        borderBottom: (theme) => `dashed 1px ${theme.vars.palette.divider}`,
        bgcolor: isUnRead ? 'rgba(0, 240, 255, 0.04)' : 'transparent',
        '&:hover': {
          bgcolor: isUnRead ? 'rgba(0, 240, 255, 0.08)' : 'action.hover',
        },
      }}
    >
      {renderUnReadBadge}

      {renderAvatar}

      <Stack sx={{ flexGrow: 1, pr: isUnRead ? 2 : 0 }}>
        {renderText}
      </Stack>
    </ListItemButton>
  );
}
