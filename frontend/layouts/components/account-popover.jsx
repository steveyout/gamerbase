import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import { Iconify } from 'src/components/iconify';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useAuthContext } from 'src/auth/hooks';

import { AccountButton } from './account-button';
import { SignOutButton } from './sign-out-button';

// ----------------------------------------------------------------------

const GAMER_OPTIONS = [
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
    label: 'My Discussions',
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
];

export function AccountPopover({ sx, ...other }) {
  const router = useRouter();

  const popover = usePopover();

  const pathname = usePathname();

  const { user } = useAuthContext();

  const handleClickItem = (path) => {
    popover.onClose();
    router.push(path);
  };

  const isAdminOrMod = user?.role === 'admin' || user?.role === 'moderator';

  return (
    <>
      <AccountButton
        open={popover.open}
        onClick={popover.onOpen}
        photoURL={user?.photoURL}
        displayName={user?.displayName}
        sx={sx}
        {...other}
      />

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{
          paper: { sx: { p: 0, width: 240 } },
          arrow: { offset: 20 },
        }}
      >
        <Box sx={{ p: 2, pb: 1.5 }}>
          <Typography variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
            {user?.displayName || 'PC Gamer'}
          </Typography>

          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 12 }} noWrap>
            {user?.email}
          </Typography>

          <Stack direction="row" spacing={0.75} sx={{ mt: 1 }}>
            <Chip
              label={user?.rankTier || 'Rig Builder'}
              size="small"
              sx={{
                height: 20,
                fontSize: 10,
                fontWeight: 800,
                bgcolor: 'rgba(0, 240, 255, 0.15)',
                color: '#00F0FF',
              }}
            />
            <Chip
              label={`${user?.karma || 0} Rep`}
              size="small"
              color="primary"
              sx={{ height: 20, fontSize: 10, fontWeight: 800 }}
            />
          </Stack>
        </Box>

        {isAdminOrMod && (
          <Box sx={{ p: 1, pt: 0 }}>
            <Button
              fullWidth
              size="small"
              variant="contained"
              color="error"
              startIcon={<Iconify icon="solar:shield-warning-bold" />}
              onClick={() => handleClickItem(paths.admin.root)}
              sx={{ fontWeight: 800, fontSize: 11 }}
            >
              Admin Command Center
            </Button>
          </Box>
        )}

        <Divider sx={{ borderStyle: 'dashed' }} />

        <MenuList sx={{ p: 1, my: 0.5 }}>
          {GAMER_OPTIONS.map((option) => (
            <MenuItem
              key={option.label}
              onClick={() => handleClickItem(option.href)}
              sx={{
                py: 1,
                borderRadius: 1,
                fontSize: 13,
                fontWeight: pathname === option.href ? 800 : 600,
                color: pathname === option.href ? 'primary.main' : 'text.secondary',
                '& svg': { width: 18, height: 18, mr: 1.5 },
                '&:hover': { color: 'text.primary' },
              }}
            >
              {option.icon}
              {option.label}
            </MenuItem>
          ))}
        </MenuList>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Box sx={{ p: 1 }}>
          <SignOutButton
            size="medium"
            variant="text"
            onClose={popover.onClose}
            sx={{ display: 'block', textAlign: 'left', width: '100%' }}
          />
        </Box>
      </CustomPopover>
    </>
  );
}
