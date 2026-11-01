'use client';

import { forwardRef } from 'react';
import Box from '@mui/material/Box';
import NoSsr from '@mui/material/NoSsr';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { RouterLink } from 'src/routes/components';
import { varAlpha, stylesMode } from 'src/theme/styles';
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
            background: (theme) =>
              `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.22)} 0%, ${alpha(theme.palette.primary.dark, 0.4)} 100%)`,
            color: 'primary.main',
            flexShrink: 0,
            border: (theme) => `1.5px solid ${varAlpha(theme.vars.palette.primary.mainChannel, 0.4)}`,
            boxShadow: (theme) => `0 0 14px ${varAlpha(theme.vars.palette.primary.mainChannel, 0.35)}`,
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
              transform: 'scale(1.05)',
              boxShadow: (theme) => `0 0 20px ${varAlpha(theme.vars.palette.primary.mainChannel, 0.6)}`,
            },
          }}
        >
          <GamerBaseIconSolid sx={{ width: { xs: 22, sm: width * 0.72 }, height: { xs: 22, sm: height * 0.72 }, color: 'primary.main' }} />
        </Box>

        {!isSingle && (
          <Typography
            component="span"
            sx={(theme) => ({
              fontWeight: 900,
              fontSize: { xs: 18, sm: 20 },
              letterSpacing: -0.5,
              lineHeight: 1,
              display: forceTitle ? 'inline-flex' : { xs: 'none', md: 'inline-flex' },
              alignItems: 'center',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              background: 'linear-gradient(135deg, #091E42 20%, #006C9C 60%, #00B8D9 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.12))',
              transition: 'filter 0.25s ease-in-out',
              '&:hover': {
                filter: 'drop-shadow(0 0 6px rgba(0, 184, 217, 0.5))',
              },
              [stylesMode.dark]: {
                background: 'linear-gradient(135deg, #FFFFFF 15%, #E2F8FF 55%, #00F0FF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: `drop-shadow(0 0 12px ${varAlpha(theme.vars.palette.primary.mainChannel, 0.35)})`,
                '&:hover': {
                  filter: `drop-shadow(0 0 18px ${varAlpha(theme.vars.palette.primary.mainChannel, 0.75)})`,
                },
              },
            })}
          >
            Gamer
            <Box
              component="span"
              sx={(theme) => ({
                ml: 0.35,
                background: `linear-gradient(135deg, ${theme.vars.palette.primary.main} 0%, ${theme.vars.palette.primary.dark} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                [stylesMode.dark]: {
                  background: `linear-gradient(135deg, ${theme.vars.palette.primary.light} 0%, ${theme.vars.palette.primary.main} 50%, #38BDF8 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                },
              })}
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
