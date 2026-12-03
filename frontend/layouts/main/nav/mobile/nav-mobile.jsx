import { useEffect, useRef } from 'react';
import Link from 'next/link';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';

import { usePathname } from 'src/routes/hooks';
import { useAuthContext } from 'src/auth/hooks';

import { Logo } from 'src/components/logo';
import { NavUl } from 'src/components/nav-section';
import { Scrollbar } from 'src/components/scrollbar';

import { NavList } from './nav-mobile-list';
import { SignInButton } from '../../../components/sign-in-button';
import { SignUpButton } from '../../../components/sign-up-button';

// ----------------------------------------------------------------------

export function NavMobile({ data, open, onClose, slots, sx }) {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);
  const { authenticated } = useAuthContext();

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (open) {
        onClose();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          display: 'flex',
          flexDirection: 'column',
          width: 'var(--layout-nav-mobile-width)',
          ...sx,
        },
      }}
    >
      {slots?.topArea ?? (
        <Box display="flex" sx={{ pt: 3, pb: 2, pl: 2.5, alignItems: 'center' }}>
          {/* Brand icon + Title proudly displayed in the sidebar */}
          <Logo forceTitle />
        </Box>
      )}

      <Scrollbar fillContent>
        <Box component="nav" display="flex" flexDirection="column" flex="1 1 auto" sx={{ pb: 3 }}>
          <NavUl>
            {data.map((list) => (
              <NavList key={list.title} data={list} />
            ))}
          </NavUl>
        </Box>
      </Scrollbar>

      {slots?.bottomArea ?? (
        <Box sx={{ px: 2.5, py: 3 }}>
          {authenticated ? (
            <Button
              fullWidth
              variant="contained"
              color="primary"
              component={Link}
              href="/dashboard"
              sx={{ fontWeight: 800, textTransform: 'none', py: 1.25 }}
            >
              My Rig Dashboard
            </Button>
          ) : (
            <Box gap={1.5} display="flex" sx={{ width: 1 }}>
              <SignInButton fullWidth />
              <SignUpButton fullWidth />
            </Box>
          )}
        </Box>
      )}
    </Drawer>
  );
}
