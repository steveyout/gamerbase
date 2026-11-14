'use client';

import { useState, useEffect } from 'react';
import Fab from '@mui/material/Fab';
import Zoom from '@mui/material/Zoom';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function BackToTop({ threshold = 300, sx, ...other }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShow(window.scrollY > threshold);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  const backToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Zoom in={show}>
      <Tooltip title="Back to top" placement="left" arrow>
        <Fab
          color="primary"
          size="medium"
          aria-label="Back to top"
          onClick={backToTop}
          sx={{
            position: 'fixed',
            right: { xs: 20, md: 32 },
            // Stacks cleanly above the Create Post button on desktop (bottom: 32, height: 48)
            // and above the floating pill dock on mobile (bottom: 12, height: 60)
            bottom: { xs: 80, md: 92 },
            zIndex: (theme) => theme.zIndex.speedDial || 1050,
            boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.primary.main, 0.45)}`,
            '&:hover': {
              transform: 'scale(1.08)',
              boxShadow: (theme) => `0 12px 28px ${alpha(theme.palette.primary.main, 0.6)}`,
            },
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            ...sx,
          }}
          {...other}
        >
          <Iconify width={24} icon="solar:double-alt-arrow-up-bold-duotone" />
        </Fab>
      </Tooltip>
    </Zoom>
  );
}
