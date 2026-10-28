'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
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
      {/* Top Banner identifying Super Admin Mode */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={1}
        sx={{
          mb: 3,
          p: 2,
          borderRadius: 2,
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip
            icon={<Iconify icon="solar:shield-warning-bold" />}
            label="ADMIN COMMAND CONSOLE"
            color="error"
            size="small"
            sx={{ fontWeight: 900, fontSize: 11 }}
          />
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Elevated privileges active for: <strong>{user?.displayName || 'Administrator'}</strong> ({user?.role?.toUpperCase()})
          </Typography>
        </Stack>

        <Button
          size="small"
          variant="outlined"
          color="inherit"
          component={RouterLink}
          href={paths.dashboard.root}
          startIcon={<Iconify icon="solar:arrow-left-bold" />}
          sx={{ fontWeight: 800, textTransform: 'none' }}
        >
          Exit to Gamer Dashboard
        </Button>
      </Stack>

      {!isAdminOrMod && (
        <Alert severity="warning" sx={{ mb: 3, fontWeight: 700 }}>
          Notice: You are previewing the Admin Panel in development mode. In production, elevated role permissions are required.
        </Alert>
      )}

      {children}
    </DashboardLayout>
  );
}
