'use client';

import { forwardRef } from 'react';
import Box from '@mui/material/Box';
import NoSsr from '@mui/material/NoSsr';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { RouterLink } from 'src/routes/components';
import { varAlpha } from 'src/theme/styles';
import GamerBaseIconSolid from '../iconify/gamerbase-icon-solid';
import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export const Logo = forwardRef(
  (
    {
      width = 36,
      height = 36,
      isSingle = false,
      forceTitle = false,
      disableLink = false,
      className,
      href = '/',
      sx,
      ...other
    },
    ref
  ) => {
    const brandElement = (
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: { xs: 1, sm: 1.25 },
          userSelect: 'none',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: { xs: 32, sm: width },
            height: { xs: 32, sm: height },
            borderRadius: { xs: 1.25, sm: 1.5 },
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
            color: 'primary.main',
            flexShrink: 0,
            border: (theme) => `1px solid ${varAlpha(theme.vars.palette.primary.mainChannel, 0.28)}`,
            transition: 'background-color 0.2s, border-color 0.2s',
            '&:hover': {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.18),
              borderColor: 'primary.main',
            },
          }}
        >
          <GamerBaseIconSolid sx={{ width: { xs: 22, sm: width * 0.72 }, height: { xs: 22, sm: height * 0.72 }, color: 'primary.main' }} />
        </Box>

        {!isSingle && (
          <Typography
            component="span"
            sx={{
              fontWeight: 800,
              fontSize: { xs: 18, sm: 20 },
              letterSpacing: -0.5,
              lineHeight: 1,
              display: forceTitle ? 'inline-flex' : { xs: 'none', md: 'inline-flex' },
              alignItems: 'center',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              color: 'text.primary',
            }}
          >
            Gamer
            <Box
              component="span"
              sx={{
                color: 'primary.main',
              }}
            >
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
