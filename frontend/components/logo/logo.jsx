'use client';

import { forwardRef } from 'react';
import Box from '@mui/material/Box';
import NoSsr from '@mui/material/NoSsr';
import Typography from '@mui/material/Typography';
import { RouterLink } from 'src/routes/components';
import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export const Logo = forwardRef(
  ({ width = 36, height = 36, isSingle = false, disableLink = false, className, href = '/', sx, ...other }, ref) => {
    const brandElement = (
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1.25,
          userSelect: 'none',
        }}
      >
        <Box
          component="img"
          src="/assets/gamerbase-app-icon.jpg"
          alt="GamerBase Logo"
          sx={{
            width,
            height,
            borderRadius: 1.5,
            objectFit: 'cover',
            flexShrink: 0,
            border: '1.5px solid rgba(0, 240, 255, 0.4)',
            boxShadow: '0 0 14px rgba(0, 240, 255, 0.35)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
              transform: 'scale(1.05)',
              boxShadow: '0 0 20px rgba(0, 240, 255, 0.6)',
            },
          }}
        />

        {!isSingle && (
          <Typography
            component="span"
            sx={{
              fontWeight: 900,
              fontSize: 18,
              letterSpacing: -0.5,
              lineHeight: 1,
              display: 'inline-flex',
              alignItems: 'center',
              color: 'text.primary',
            }}
          >
            Gamer
            <Box component="span" sx={{ color: 'primary.main', ml: 0.25 }}>
              Base
            </Box>
          </Typography>
        )}
      </Box>
    );

    return (
      <NoSsr
        fallback={
          <Box
            width={width}
            height={height}
            className={logoClasses.root.concat(className ? ` ${className}` : '')}
            sx={{
              flexShrink: 0,
              display: 'inline-flex',
              verticalAlign: 'middle',
              ...sx,
            }}
          />
        }
      >
        <Box
          ref={ref}
          component={RouterLink}
          href={href}
          className={logoClasses.root.concat(className ? ` ${className}` : '')}
          aria-label="GamerBase"
          sx={{
            flexShrink: 0,
            display: 'inline-flex',
            alignItems: 'center',
            textDecoration: 'none',
            verticalAlign: 'middle',
            ...(disableLink && { pointerEvents: 'none' }),
            ...sx,
          }}
          {...other}
        >
          {brandElement}
        </Box>
      </NoSsr>
    );
  }
);
