'use client';

import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';
import { varAlpha } from 'src/theme/styles';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { AnimateAvatar } from 'src/components/animate';

import { useAuthContext } from 'src/auth/hooks';

import { AccountButton } from './account-button';
import { SignOutButton } from './sign-out-button';

// ----------------------------------------------------------------------

const GAMER_NAV_OPTIONS = [
  {
    label: 'Gamer Rig HUD',
    href: paths.dashboard.root,
    icon: <Iconify icon="solar:shield-user-bold-duotone" />,
  },
  {
    label: 'My Benchmarks',
    href: paths.dashboard.benchmarks,
    icon: <Iconify icon="solar:chart-square-bold-duotone" />,
  },
  {
    label: 'My Discussions & Fixes',
    href: paths.dashboard.discussions,
    icon: <Iconify icon="solar:chat-round-dots-bold-duotone" />,
  },
  {
    label: 'Hardware Profile',
    href: paths.dashboard.rig,
    icon: <Iconify icon="solar:cpu-bolt-bold-duotone" />,
  },
  {
    label: 'Notifications',
    href: paths.dashboard.notifications,
    icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
  },
  {
    label: 'Account & Security Settings',
    href: paths.dashboard.settings || '/dashboard/settings',
    icon: <Iconify icon="solar:settings-bold-duotone" />,
  },
];

export function AccountDrawer({ sx, ...other }) {
  const theme = useTheme();

  const router = useRouter();

  const pathname = usePathname();

  const { user } = useAuthContext();

  const [open, setOpen] = useState(false);

  const handleOpenDrawer = useCallback(() => {
    setOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setOpen(false);
  }, []);

  const handleClickItem = useCallback(
    (path) => {
      handleCloseDrawer();
      if (path && typeof path === 'string') {
        router.push(path);
      }
    },
    [handleCloseDrawer, router]
  );

  const isAdminOrMod = user?.role === 'admin' || user?.role === 'moderator';

  const renderAvatar = (
    <AnimateAvatar
      width={96}
      slotProps={{
        avatar: { src: user?.photoURL, alt: user?.displayName },
        overlay: {
          border: 2,
          spacing: 3,
          color: `linear-gradient(135deg, ${varAlpha(theme.vars.palette.primary.mainChannel, 0)} 25%, ${theme.vars.palette.primary.main} 100%)`,
        },
      }}
    >
      {user?.displayName?.charAt(0).toUpperCase()}
    </AnimateAvatar>
  );

  return (
    <>
      <AccountButton
        open={open}
        onClick={handleOpenDrawer}
        photoURL={user?.photoURL}
        displayName={user?.displayName}
        sx={sx}
        {...other}
      />

      <Drawer
        open={open}
        onClose={handleCloseDrawer}
        anchor="right"
        slotProps={{ backdrop: { invisible: true } }}
        PaperProps={{ sx: { width: 330 } }}
      >
        <IconButton
          onClick={handleCloseDrawer}
          sx={{ top: 12, left: 12, zIndex: 9, position: 'absolute' }}
        >
          <Iconify icon="mingcute:close-line" />
        </IconButton>

        <Scrollbar>
          <Stack alignItems="center" sx={{ pt: 7, px: 2 }}>
            {renderAvatar}

            <Typography variant="subtitle1" noWrap sx={{ mt: 2, fontWeight: 900 }}>
              {user?.displayName || 'PC Gamer'}
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }} noWrap>
              {user?.email}
            </Typography>

            {/* Gamer Rank & Reputation Tags */}
            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} alignItems="center">
              <Chip
                label={user?.rankTier || 'PC Rig Builder'}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: 11,
                  bgcolor: 'rgba(0, 240, 255, 0.15)',
                  color: '#00F0FF',
                  border: '1px solid rgba(0, 240, 255, 0.4)',
                }}
              />
              <Chip
                label={`${(user?.karma ?? 0).toLocaleString()} Rep`}
                size="small"
                color="primary"
                sx={{ fontWeight: 800, fontSize: 11 }}
              />
            </Stack>

            {/* Hardware Profile Tag */}
            {user?.hardwareProfile && (
              <Box
                sx={{
                  mt: 2,
                  px: 2,
                  py: 1,
                  borderRadius: 1.5,
                  bgcolor: 'background.neutral',
                  border: '1px solid',
                  borderColor: 'divider',
                  width: '100%',
                  textAlign: 'center',
                }}
              >
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontWeight: 700 }}>
                  Active Hardware Rig:
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 800, fontFamily: 'monospace' }}>
                  {user.hardwareProfile.gpuModel || 'Discrete GPU'} • {user.hardwareProfile.cpuModel || 'CPU'}
                </Typography>
              </Box>
            )}
          </Stack>

          {/* Admin Switcher Card if User is Admin */}
          {isAdminOrMod && (
            <Box sx={{ px: 2.5, pt: 2.5 }}>
              <Button
                fullWidth
                variant="contained"
                color="error"
                startIcon={<Iconify icon="solar:shield-warning-bold" />}
                onClick={() => handleClickItem(paths.admin.root)}
                sx={{ fontWeight: 900, py: 1.25 }}
              >
                Admin Command Center
              </Button>
            </Box>
          )}

          <Stack
            sx={{
              py: 2.5,
              px: 2,
              mt: 2,
              borderTop: `dashed 1px ${theme.vars.palette.divider}`,
              borderBottom: `dashed 1px ${theme.vars.palette.divider}`,
            }}
          >
            {GAMER_NAV_OPTIONS.map((option) => (
              <MenuItem
                key={option.label}
                onClick={() => handleClickItem(option.href)}
                sx={{
                  py: 1.25,
                  borderRadius: 1,
                  color: pathname === option.href ? 'primary.main' : 'text.secondary',
                  bgcolor: pathname === option.href ? 'action.selected' : 'transparent',
                  fontWeight: pathname === option.href ? 800 : 600,
                  '& svg': { width: 22, height: 22 },
                  '&:hover': { color: 'text.primary', bgcolor: 'action.hover' },
                }}
              >
                {option.icon}

                <Box component="span" sx={{ ml: 1.75 }}>
                  {option.label}
                </Box>
              </MenuItem>
            ))}
          </Stack>
        </Scrollbar>

        <Box sx={{ p: 2 }}>
          <SignOutButton onClose={handleCloseDrawer} />
        </Box>
      </Drawer>
    </>
  );
}
