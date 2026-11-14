'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tooltip from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { useAuthContext } from 'src/auth/hooks';
import { getAuthToken } from 'src/utils/api';
import { playNotificationSound } from 'src/utils/notification-sound';

export type WatchlistStatus =
  | 'plan_to_play'
  | 'playing'
  | 'completed'
  | 'on_hold'
  | 'dropped'
  | 'favorite';

export const STATUS_CONFIG: Record<
  WatchlistStatus,
  { label: string; icon: string; color: string; bg: string }
> = {
  plan_to_play: {
    label: 'Plan to Play',
    icon: 'solar:bookmark-square-bold',
    color: '#00B8D9',
    bg: 'rgba(0, 184, 217, 0.16)',
  },
  playing: {
    label: 'Currently Playing',
    icon: 'solar:gamepad-bold',
    color: '#00A76F',
    bg: 'rgba(0, 167, 111, 0.16)',
  },
  completed: {
    label: 'Completed / Beaten',
    icon: 'solar:cup-star-bold',
    color: '#FFAB00',
    bg: 'rgba(255, 171, 0, 0.16)',
  },
  on_hold: {
    label: 'On Hold',
    icon: 'solar:pause-circle-bold',
    color: '#8E33FF',
    bg: 'rgba(142, 51, 255, 0.16)',
  },
  dropped: {
    label: 'Dropped',
    icon: 'solar:close-circle-bold',
    color: '#FF5630',
    bg: 'rgba(255, 86, 48, 0.16)',
  },
  favorite: {
    label: 'Favorite (10/10)',
    icon: 'solar:heart-bold',
    color: '#FF4842',
    bg: 'rgba(255, 72, 66, 0.16)',
  },
};

export const STATUS_MAP = STATUS_CONFIG;

export interface GameWatchlistButtonProps {
  gameId?: number | string;
  gameSlug?: string;
  gameTitle?: string;
  initialStatus?: WatchlistStatus | null;
  size?: 'small' | 'medium';
  variant?: 'button' | 'icon' | 'ribbon' | 'tag';
  showLabel?: boolean;
  fullWidth?: boolean;
  sx?: any;
  onStatusChange?: (status: WatchlistStatus | null) => void;
}

export function GameWatchlistButton({
  gameId,
  gameSlug,
  gameTitle = 'this game',
  initialStatus = null,
  size = 'medium',
  variant = 'button',
  showLabel = true,
  fullWidth = false,
  sx,
  onStatusChange,
}: GameWatchlistButtonProps) {
  const theme = useTheme();
  const { authenticated } = useAuthContext();
  const [currentStatus, setCurrentStatus] = useState<WatchlistStatus | null>(initialStatus);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(false);

  const identifier = gameSlug || gameId;

  // Sync initial status when identifier or initialStatus prop changes
  useEffect(() => {
    if (initialStatus !== undefined) {
      setCurrentStatus(initialStatus);
    }
  }, [initialStatus]);

  // Fetch watchlist status if authenticated and not explicitly provided
  useEffect(() => {
    if (!authenticated || initialStatus !== null || !identifier) return;

    let mounted = true;
    const fetchStatus = async () => {
      try {
        const token = getAuthToken();
        const res = await fetch(`/api/v1/watchlist/status/${identifier}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          if (mounted && data?.inWatchlist) {
            setCurrentStatus(data.status || 'plan_to_play');
          }
        }
      } catch {
        // Silently ignore status fetch errors
      }
    };
    fetchStatus();

    return () => {
      mounted = false;
    };
  }, [authenticated, identifier, initialStatus]);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    event.preventDefault();
    if (!authenticated) {
      toast.warning('Please sign in to add games to your Watchlist & Backlog.');
      return;
    }
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleSelectStatus = async (status: WatchlistStatus) => {
    handleCloseMenu();
    if (!identifier) return;

    setLoading(true);
    const prev = currentStatus;
    setCurrentStatus(status);

    try {
      const token = getAuthToken();
      const res = await fetch('/api/v1/watchlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          gameId: typeof identifier === 'number' ? identifier : undefined,
          gameSlug: typeof identifier === 'string' ? identifier : undefined,
          status,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to update watchlist status');
      }

      playNotificationSound();
      toast.success(
        prev === status
          ? `Kept in "${STATUS_CONFIG[status].label}"`
          : `Added to "${STATUS_CONFIG[status].label}"`
      );
      onStatusChange?.(status);
    } catch (err: any) {
      setCurrentStatus(prev);
      toast.error(err.message || 'Could not update watchlist');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWatchlist = async () => {
    handleCloseMenu();
    if (!identifier) return;

    setLoading(true);
    const prev = currentStatus;
    setCurrentStatus(null);

    try {
      const token = getAuthToken();
      const res = await fetch(`/api/v1/watchlist/${identifier}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        throw new Error('Failed to remove from watchlist');
      }

      toast.info(`Removed "${gameTitle}" from your Backlog.`);
      onStatusChange?.(null);
    } catch (err: any) {
      setCurrentStatus(prev);
      toast.error(err.message || 'Could not remove from watchlist');
    } finally {
      setLoading(false);
    }
  };

  const isSaved = Boolean(currentStatus);
  const activeCfg = currentStatus ? STATUS_CONFIG[currentStatus] : null;

  const renderMenu = () => (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleCloseMenu}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          sx: {
            width: 250,
            p: 1,
            borderRadius: 2,
            boxShadow: (theme as any).customShadows?.dropdown || 8,
            border: '1px solid',
            borderColor: 'divider',
            backdropFilter: 'blur(16px)',
          },
        },
      }}
    >
      <Box sx={{ px: 1.5, py: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          Manage Game Backlog
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }} noWrap>
          {gameTitle}
        </Typography>
      </Box>
      <Divider sx={{ my: 0.5 }} />

      {(Object.keys(STATUS_CONFIG) as WatchlistStatus[]).map((statusKey) => {
        const item = STATUS_CONFIG[statusKey];
        const selected = currentStatus === statusKey;

        return (
          <MenuItem
            key={statusKey}
            onClick={() => handleSelectStatus(statusKey)}
            sx={{
              borderRadius: 1,
              my: 0.25,
              py: 0.85,
              bgcolor: selected ? item.bg : 'transparent',
              '&:hover': {
                bgcolor: item.bg,
              },
            }}
          >
            <ListItemIcon sx={{ color: item.color, minWidth: 32 }}>
              <Iconify icon={item.icon} width={20} />
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{
                fontSize: 13,
                fontWeight: selected ? 800 : 600,
                color: selected ? item.color : 'text.primary',
              }}
            />
            {selected && (
              <Iconify icon="solar:check-read-bold" width={16} sx={{ color: item.color, ml: 1 }} />
            )}
          </MenuItem>
        );
      })}

      {isSaved && (
        <>
          <Divider sx={{ my: 0.5 }} />
          <MenuItem
            onClick={handleRemoveFromWatchlist}
            sx={{
              borderRadius: 1,
              py: 0.75,
              color: 'error.main',
              '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.08) },
            }}
          >
            <ListItemIcon sx={{ color: 'error.main', minWidth: 32 }}>
              <Iconify icon="solar:trash-bin-minimalistic-bold" width={18} />
            </ListItemIcon>
            <ListItemText
              primary="Remove from Backlog"
              primaryTypographyProps={{ fontSize: 13, fontWeight: 700 }}
            />
          </MenuItem>
        </>
      )}
    </Menu>
  );

  // Ribbon Variant (IMDb Style Bookmark Tab on Posters)
  if (variant === 'ribbon') {
    return (
      <>
        <Tooltip title={isSaved ? activeCfg?.label : 'Add to Watchlist'} arrow>
          <Box
            component="button"
            onClick={handleOpenMenu}
            disabled={loading}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              zIndex: 3,
              width: 38,
              height: 48,
              bgcolor: isSaved ? activeCfg?.color : 'rgba(18, 18, 18, 0.85)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%)',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'scale(1.08)',
                bgcolor: isSaved ? activeCfg?.color : '#F5C518', // Gamerbase Gold
                color: isSaved ? '#ffffff' : '#000000',
              },
              ...sx,
            }}
          >
            {loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Iconify
                icon={isSaved ? 'solar:check-read-bold' : 'solar:add-circle-bold'}
                width={20}
              />
            )}
          </Box>
        </Tooltip>
        {renderMenu()}
      </>
    );
  }

  // Interactive Tag / Chip Variant for Game Cards
  if (variant === 'tag') {
    return (
      <>
        <Tooltip title={isSaved ? activeCfg?.label : 'Add to Watchlist / Backlog'} arrow>
          <span style={{ display: 'inline-flex' }}>
            <Chip
              size="small"
              clickable
              onClick={handleOpenMenu}
              disabled={loading}
              icon={
                loading ? (
                  <CircularProgress size={12} color="inherit" />
                ) : (
                  <Iconify
                    icon={isSaved && activeCfg ? activeCfg.icon : 'solar:bookmark-square-bold'}
                    width={15}
                    height={15}
                    sx={{ color: isSaved ? activeCfg?.color : '#F5C518' }}
                  />
                )
              }
              label={isSaved && activeCfg ? activeCfg.label : (showLabel ? '+ Watchlist' : '')}
              sx={{
                fontWeight: 800,
                fontSize: 11,
                height: 26,
                borderRadius: '13px',
                cursor: 'pointer',
                bgcolor: isSaved ? activeCfg?.bg : 'rgba(10, 14, 23, 0.88)',
                color: isSaved ? activeCfg?.color : '#ffffff',
                border: '1px solid',
                borderColor: isSaved ? activeCfg?.color : 'rgba(245, 197, 24, 0.45)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  bgcolor: isSaved ? activeCfg?.bg : 'rgba(245, 197, 24, 0.25)',
                  borderColor: '#F5C518',
                  transform: 'scale(1.06)',
                  boxShadow: '0 4px 14px rgba(245, 197, 24, 0.35)',
                },
                ...sx,
              }}
            />
          </span>
        </Tooltip>
        {renderMenu()}
      </>
    );
  }

  // Icon Only Variant (Centered Icon Button for Tables & Compact Bars)
  if (variant === 'icon') {
    const btnDimension = size === 'small' ? 32 : 38;
    const iconDimension = size === 'small' ? 18 : 22;

    return (
      <>
        <Tooltip title={isSaved ? activeCfg?.label : 'Add to Watchlist / Backlog'} arrow>
          <span style={{ display: 'inline-flex', verticalAlign: 'middle' }}>
            <IconButton
              size={size}
              onClick={handleOpenMenu}
              disabled={loading}
              sx={{
                width: btnDimension,
                height: btnDimension,
                p: 0,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 1.5,
                bgcolor: isSaved ? activeCfg?.bg : alpha(theme.palette.background.paper, 0.85),
                color: isSaved ? activeCfg?.color : '#F5C518',
                border: '1px solid',
                borderColor: isSaved ? activeCfg?.color : alpha('#F5C518', 0.35),
                backdropFilter: 'blur(8px)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                '&:hover': {
                  bgcolor: isSaved ? activeCfg?.bg : alpha('#F5C518', 0.15),
                  color: isSaved ? activeCfg?.color : '#F5C518',
                  borderColor: '#F5C518',
                  transform: 'scale(1.08)',
                },
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                ...sx,
              }}
            >
              {loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Iconify
                  icon={isSaved && activeCfg ? activeCfg.icon : 'solar:bookmark-square-bold'}
                  width={iconDimension}
                  height={iconDimension}
                  sx={{ display: 'block', m: 'auto', flexShrink: 0 }}
                />
              )}
            </IconButton>
          </span>
        </Tooltip>
        {renderMenu()}
      </>
    );
  }

  // Standard Button Variant (Yellow / Custom Status Chip Button)
  return (
    <>
      <Button
        variant={isSaved ? 'contained' : 'outlined'}
        size={size}
        fullWidth={fullWidth}
        onClick={handleOpenMenu}
        disabled={loading}
        startIcon={
          loading ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            <Iconify
              icon={isSaved && activeCfg ? activeCfg.icon : 'solar:bookmark-square-bold'}
              width={18}
            />
          )
        }
        endIcon={<Iconify icon="solar:alt-arrow-down-bold" width={14} />}
        sx={{
          fontWeight: 800,
          textTransform: 'none',
          borderRadius: 2,
          ...(isSaved && activeCfg
            ? {
                bgcolor: activeCfg.color,
                color: '#ffffff',
                boxShadow: `0 4px 14px ${alpha(activeCfg.color, 0.35)}`,
                '&:hover': {
                  bgcolor: activeCfg.color,
                  opacity: 0.9,
                },
              }
            : {
                borderColor: '#F5C518',
                color: '#F5C518',
                '&:hover': {
                  borderColor: '#E2B616',
                  bgcolor: alpha('#F5C518', 0.08),
                },
              }),
          ...sx,
        }}
      >
        {isSaved && activeCfg ? activeCfg.label : 'Watchlist'}
      </Button>
      {renderMenu()}
    </>
  );
}
