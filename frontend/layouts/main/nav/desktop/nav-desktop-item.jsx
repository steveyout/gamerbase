import { m } from 'framer-motion';
import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { alpha, styled } from '@mui/material/styles';
import ButtonBase from '@mui/material/ButtonBase';
import CardActionArea from '@mui/material/CardActionArea';

import { RouterLink } from 'src/routes/components';
import { CONFIG } from 'src/config-global';
import { Iconify } from 'src/components/iconify';
import { useNavItem } from 'src/components/nav-section/hooks';

// ----------------------------------------------------------------------

export const NavItem = forwardRef(
  ({ title, path, open, active, hasChild, externalLink, subItem, icon, ...other }, ref) => {
    const navItem = useNavItem({ path, hasChild, externalLink });

    return (
      <StyledNavItem
        disableRipple={!subItem}
        ref={ref}
        aria-label={title}
        open={open}
        active={active}
        subItem={subItem}
        {...navItem.baseProps}
        {...other}
      >
        {subItem && icon ? (
          <Box
            component="span"
            className="nav-icon-container"
            sx={{
              mr: 1.5,
              width: 32,
              height: 32,
              borderRadius: 1.25,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              bgcolor: active
                ? (theme) => alpha(theme.palette.primary.main, 0.16)
                : (theme) => alpha(theme.palette.text.primary, 0.06),
              color: active ? 'primary.main' : 'text.secondary',
              transition: 'all 0.2s ease',
            }}
          >
            {icon}
          </Box>
        ) : icon ? (
          <Box
            component="span"
            sx={{
              mr: 1,
              width: 18,
              height: 18,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: active ? 'primary.main' : 'text.secondary',
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        ) : null}

        <Box component="span" sx={{ flexGrow: subItem ? 1 : 0, textAlign: subItem ? 'left' : 'center' }}>
          {title}
        </Box>

        {hasChild && <Iconify width={16} icon="eva:arrow-ios-downward-fill" sx={{ ml: 0.75 }} />}
      </StyledNavItem>
    );
  }
);

// ----------------------------------------------------------------------

const StyledNavItem = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'open' && prop !== 'subItem',
})(({ active, open, subItem, theme }) => {
  const rootItem = !subItem;

  const baseStyles = {
    item: {
      ...theme.typography.body2,
      whiteSpace: 'nowrap',
      flexShrink: 0,
      fontSize: theme.typography.pxToRem(13.5),
      fontWeight: theme.typography.fontWeightSemiBold,
      transition: theme.transitions.create(['all'], {
        duration: theme.transitions.duration.shorter,
      }),
    },
    dot: {
      width: 6,
      height: 6,
      left: -10,
      opacity: 0.64,
      content: '""',
      borderRadius: '50%',
      position: 'absolute',
      backgroundColor: theme.vars.palette.text.disabled,
      ...(active && {
        opacity: 1,
        backgroundColor: theme.vars.palette.primary.main,
      }),
    },
  };

  return {
    /**
     * Root item - Reverted to clean original style
     */
    ...(rootItem && {
      ...baseStyles.item,
      height: '100%',
      '&:hover': { opacity: 0.75, '&::before': baseStyles.dot },
      ...(active && {
        color: theme.vars.palette.primary.main,
        fontWeight: theme.typography.fontWeightBold,
        '&::before': baseStyles.dot,
      }),
      ...(open && { opacity: 0.75, '&::before': baseStyles.dot }),
    }),

    /**
     * Sub item - Good Material styling with comfortable click target and refined hover
     */
    ...(subItem && {
      ...baseStyles.item,
      justifyContent: 'flex-start',
      width: '100%',
      minHeight: 44,
      px: 1.5,
      py: 0.85,
      my: 0.25,
      borderRadius: theme.shape.borderRadius * 1.5,
      color: theme.vars.palette.text.primary,
      fontSize: theme.typography.pxToRem(13.5),
      fontWeight: 700,
      letterSpacing: 0.15,
      border: '1px solid transparent',
      transition: theme.transitions.create(['background-color', 'color', 'transform', 'border-color', 'box-shadow'], {
        duration: theme.transitions.duration.shorter,
      }),
      '&:hover': {
        color: theme.vars.palette.text.primary,
        backgroundColor: alpha(theme.palette.primary.main, 0.08),
        borderColor: alpha(theme.palette.primary.main, 0.18),
        transform: 'translateX(3px)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        '& .nav-icon-container': {
          backgroundColor: alpha(theme.palette.primary.main, 0.18),
          color: theme.palette.primary.main,
          transform: 'scale(1.06)',
        },
      },
      ...(active && {
        color: theme.vars.palette.primary.main,
        fontWeight: 800,
        backgroundColor: alpha(theme.palette.primary.main, 0.12),
        borderColor: alpha(theme.palette.primary.main, 0.25),
        '& .nav-icon-container': {
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.primary.contrastText || '#000000',
        },
      }),
    }),
  };
});

// ----------------------------------------------------------------------

export function NavItemDashboard({ path, sx, ...other }) {
  return (
    <Link component={RouterLink} href={path} sx={{ width: 1, height: 1 }} {...other}>
      <CardActionArea
        sx={{
          height: 1,
          minHeight: 360,
          borderRadius: 2,
          color: 'text.disabled',
          bgcolor: 'background.neutral',
          px: { md: 3, lg: 10 },
          ...sx,
        }}
      >
        <Box
          component={m.img}
          whileTap="tap"
          whileHover="hover"
          variants={{
            hover: { scale: 1.02 },
            tap: { scale: 0.98 },
          }}
          src={`${CONFIG.assetsDir}/assets/illustrations/illustration-dashboard.webp`}
          alt="illustration-dashboard"
          sx={{ width: 1, height: 1, objectFit: 'cover' }}
        />
      </CardActionArea>
    </Link>
  );
}
