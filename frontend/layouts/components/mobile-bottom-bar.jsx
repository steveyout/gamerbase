'use client';

import { useRouter } from 'next/navigation';
import Paper from '@mui/material/Paper';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import SpeedIcon from '@mui/icons-material/Speed';
import BarChartIcon from '@mui/icons-material/BarChart';
import ForumIcon from '@mui/icons-material/Forum';
import CalculateIcon from '@mui/icons-material/Calculate';

import { usePathname } from 'src/routes/hooks';
import { varAlpha } from 'src/theme/styles';

// ----------------------------------------------------------------------

const BOTTOM_NAV_ITEMS = [
  { label: 'Games', value: '/games', icon: <SportsEsportsIcon sx={{ fontSize: 22 }} /> },
  { label: 'Can I Run It', value: '/can-i-run-it', icon: <SpeedIcon sx={{ fontSize: 22 }} /> },
  { label: 'Benchmarks', value: '/benchmarks', icon: <BarChartIcon sx={{ fontSize: 22 }} /> },
  { label: 'Community', value: '/community', icon: <ForumIcon sx={{ fontSize: 22 }} /> },
  { label: 'Calculators', value: '/calculators', icon: <CalculateIcon sx={{ fontSize: 22 }} /> },
];

export function MobileBottomBar({ sx }) {
  const router = useRouter();
  const pathname = usePathname();

  // Find active value based on current pathname prefix
  const activeValue =
    BOTTOM_NAV_ITEMS.find(
      (item) => pathname === item.value || (item.value !== '/' && pathname.startsWith(item.value))
    )?.value || (pathname === '/' ? '/games' : '');

  const handleChange = (_, newValue) => {
    if (newValue && newValue !== pathname) {
      router.push(newValue);
    }
  };

  return (
    <Paper
      elevation={6}
      sx={{
        display: { xs: 'flex', md: 'none' },
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        borderRadius: 0,
        borderTop: (theme) => `1px solid ${varAlpha(theme.vars.palette.grey['500Channel'], 0.16)}`,
        bgcolor: (theme) => varAlpha(theme.vars.palette.background.defaultChannel, 0.92),
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        boxShadow: (theme) =>
          `0 -4px 20px 0 ${varAlpha(theme.vars.palette.common.blackChannel, 0.08)}`,
        ...sx,
      }}
    >
      <BottomNavigation
        showLabels
        value={activeValue}
        onChange={handleChange}
        sx={{
          width: '100%',
          bgcolor: 'transparent',
          height: 62,
          '& .MuiBottomNavigationAction-root': {
            minWidth: 0,
            padding: '6px 0',
            color: 'text.secondary',
            transition: 'color 0.2s, transform 0.15s',
            '&.Mui-selected': {
              color: 'primary.main',
              fontWeight: 800,
            },
            '& .MuiBottomNavigationAction-label': {
              fontSize: 10.5,
              fontWeight: 600,
              mt: 0.25,
              '&.Mui-selected': {
                fontSize: 10.5,
                fontWeight: 800,
              },
            },
          },
        }}
      >
        {BOTTOM_NAV_ITEMS.map((item) => (
          <BottomNavigationAction
            key={item.value}
            label={item.label}
            value={item.value}
            icon={item.icon}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
