'use client';

import Box from '@mui/material/Box';
import Portal from '@mui/material/Portal';
import CircularProgress from '@mui/material/CircularProgress';

import { varAlpha } from 'src/theme/styles';
import { Logo } from 'src/components/logo';

// ----------------------------------------------------------------------

export function LoadingScreen({ portal, sx, ...other }) {
  const content = (
    <Box
      sx={{
        px: 5,
        width: 1,
        flexGrow: 1,
        minHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...sx,
      }}
      {...other}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Subtle thin background track ring */}
        <CircularProgress
          variant="determinate"
          value={100}
          size={80}
          thickness={2}
          sx={{
            color: (theme) =>
              theme.palette.mode === 'light'
                ? 'rgba(0, 0, 0, 0.08)'
                : 'rgba(255, 255, 255, 0.08)',
          }}
        />

        {/* Active thin spinning ring */}
        <CircularProgress
          disableShrink
          size={80}
          thickness={2}
          sx={{
            position: 'absolute',
            color: 'primary.main',
            animationDuration: '1100ms',
            filter: (theme) =>
              theme.palette.mode === 'dark'
                ? `drop-shadow(0 0 8px ${varAlpha(theme.vars.palette.primary.mainChannel, 0.5)})`
                : 'none',
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            },
          }}
        />

        {/* Centered Game Logo inside the spinner */}
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <Logo isSingle disableLink width={38} height={38} />
        </Box>
      </Box>
    </Box>
  );

  if (portal) {
    return <Portal>{content}</Portal>;
  }

  return content;
}
