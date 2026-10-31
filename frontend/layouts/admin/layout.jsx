'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { Iconify } from 'src/components/iconify';
import { DashboardLayout } from '../dashboard/layout';
import { adminNavData } from '../config-nav-admin';
import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

export function AdminLayout({ children }) {
  const theme = useTheme();
  const { user } = useAuthContext();

  const isAdminOrMod = user?.role === 'admin' || user?.role === 'moderator';

  return (
    <DashboardLayout
      data={{ nav: adminNavData }}
      sx={{
        '& .MuiDrawer-paper': {
          borderRight: '1px solid rgba(239, 68, 68, 0.25)',
        },
      }}
    >
      {/* Top Banner identifying Super Admin Mode with generous container spacing aligned to page */}
      <Container
        maxWidth="xl"
        sx={{
          px: { xs: 2, sm: 3, lg: 5 },
          mt: { xs: 2, sm: 2.5, md: 3 },
          mb: { xs: 2, sm: 2.5, md: 3 },
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={{ xs: 1.5, md: 2 }}
          useFlexGap
          flexWrap="wrap"
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: 2.5,
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.16) 0%, rgba(15, 23, 42, 0.95) 100%)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              icon={<Iconify icon="solar:shield-warning-bold" />}
              label="ADMIN COMMAND CONSOLE"
              color="error"
              size="small"
              sx={{ fontWeight: 900, fontSize: 11, letterSpacing: 0.5, height: 26 }}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Elevated privileges active for:{' '}
              <strong style={{ color: '#fff' }}>
                {user?.displayName || user?.fullName || 'Administrator'}
              </strong>{' '}
              ({user?.role?.toUpperCase() || 'ADMIN'})
            </Typography>
          </Stack>

          <Button
            size="small"
            variant="outlined"
            color="inherit"
            component={RouterLink}
            href={paths.dashboard.root}
            startIcon={<Iconify icon="solar:arrow-left-bold" />}
            sx={{
              fontWeight: 800,
              textTransform: 'none',
              borderColor: 'rgba(255,255,255,0.25)',
              '&:hover': {
                borderColor: '#fff',
                bgcolor: 'rgba(255,255,255,0.08)',
              },
            }}
          >
            Exit to Gamer Dashboard
          </Button>
        </Stack>

        {!isAdminOrMod && (
          <Alert severity="warning" sx={{ mt: 2, fontWeight: 700, borderRadius: 2 }}>
            Notice: You are previewing the Admin Panel in development mode. In production, elevated role permissions are required.
          </Alert>
        )}
      </Container>

      {children}
    </DashboardLayout>
  );
}
