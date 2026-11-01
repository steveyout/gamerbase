import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import { styled, useTheme } from '@mui/material/styles';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Logo } from 'src/components/logo';

import { HeaderSection } from './header-section';
import { Searchbar } from '../components/searchbar';
import { MenuButton } from '../components/menu-button';
import { SignInButton } from '../components/sign-in-button';
import { SignUpButton } from '../components/sign-up-button';
import { AccountDrawer } from '../components/account-drawer';
import { SettingsButton } from '../components/settings-button';
import { LanguagePopover } from '../components/language-popover';
import { ContactsPopover } from '../components/contacts-popover';
import { WorkspacesPopover } from '../components/workspaces-popover';
import { NotificationsDrawer } from '../components/notifications-drawer';

// ----------------------------------------------------------------------

const StyledDivider = styled('span')(({ theme }) => ({
  width: 1,
  height: 10,
  flexShrink: 0,
  display: 'none',
  position: 'relative',
  alignItems: 'center',
  flexDirection: 'column',
  marginLeft: theme.spacing(2.5),
  marginRight: theme.spacing(2.5),
  backgroundColor: 'currentColor',
  color: theme.vars.palette.divider,
  '&::before, &::after': {
    top: -5,
    width: 3,
    height: 3,
    content: '""',
    flexShrink: 0,
    borderRadius: '50%',
    position: 'absolute',
    backgroundColor: 'currentColor',
  },
  '&::after': { bottom: -5, top: 'auto' },
}));

// ----------------------------------------------------------------------

export function HeaderBase({
  sx,
  data,
  slots,
  slotProps,
  onOpenNav,
  layoutQuery,

  slotsDisplay: {
    signIn = true,
    account = true,
    helpLink = true,
    settings = true,
    purchase = false,
    signUp = true,
    contacts = true,
    searchbar = true,
    workspaces = true,
    menuButton = true,
    localization = true,
    notifications = true,
  } = {},

  ...other
}) {
  const theme = useTheme();

  return (
    <HeaderSection
      sx={sx}
      layoutQuery={layoutQuery}
      slots={{
        ...slots,
        leftAreaStart: slots?.leftAreaStart,
        leftArea: (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              flexWrap: 'nowrap',
              mr: { xs: 0.5, sm: 1.5, md: 2, lg: 3 },
            }}
          >
            {slots?.leftAreaStart}

            {/* -- Menu button -- */}
            {menuButton && (
              <MenuButton
                data-slot="menu-button"
                onClick={onOpenNav}
                sx={{
                  mr: { xs: 0.5, sm: 1 },
                  ml: { xs: -0.5, sm: -1 },
                  [theme.breakpoints.up(layoutQuery)]: { display: 'none' },
                }}
              />
            )}

            {/* -- Logo (Shows compact icon-only on mobile; icon + title on tablet/desktop) -- */}
            <Logo data-slot="logo" sx={{ flexShrink: 0 }} />

            {/* -- Divider -- */}
            <StyledDivider data-slot="divider" />

            {/* -- Workspace popover -- */}
            {workspaces && <WorkspacesPopover data-slot="workspaces" data={data?.workspaces} />}

            {slots?.leftAreaEnd}
          </Box>
        ),
        rightArea: (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
              flexWrap: 'nowrap',
              ml: { xs: 0.5, sm: 1, md: 1.5, lg: 2.5 },
            }}
          >
            {slots?.rightAreaStart}

            <Box
              data-area="right"
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
                flexWrap: 'nowrap',
                gap: { xs: 0.5, sm: 1, lg: 1.5 },
              }}
            >
              {/* -- Help link -- */}
              {helpLink && (
                <Link
                  data-slot="help-link"
                  href={paths.faqs}
                  component={RouterLink}
                  color="inherit"
                  sx={{
                    typography: 'subtitle2',
                    whiteSpace: 'nowrap',
                    display: { xs: 'none', md: 'inline-flex' },
                  }}
                >
                  Need help?
                </Link>
              )}

              {/* -- Searchbar -- */}
              {searchbar && <Searchbar data-slot="searchbar" data={data?.nav} />}

              {/* -- Language popover (Hidden on xs to prevent vertical header wrapping; fully accessible in nav drawer) -- */}
              {localization && (
                <Box sx={{ display: { xs: 'none', sm: 'inline-flex' }, flexShrink: 0 }}>
                  <LanguagePopover data-slot="localization" data={data?.langs} />
                </Box>
              )}

              {/* -- Notifications popover -- */}
              {notifications && (
                <NotificationsDrawer data-slot="notifications" data={data?.notifications} />
              )}

              {/* -- Contacts popover -- */}
              {contacts && (
                <Box sx={{ display: { xs: 'none', md: 'inline-flex' }, flexShrink: 0 }}>
                  <ContactsPopover data-slot="contacts" data={data?.contacts} />
                </Box>
              )}

              {/* -- Settings button (Hidden on xs to prevent navbar crowding; accessible in nav drawer) -- */}
              {settings && (
                <Box sx={{ display: { xs: 'none', sm: 'inline-flex' }, flexShrink: 0 }}>
                  <SettingsButton data-slot="settings" />
                </Box>
              )}

              {/* -- Dashboard shortcut & Account drawer when authenticated -- */}
              {account && (
                <>
                  <Button
                    component={RouterLink}
                    href={paths.dashboard.root}
                    variant="outlined"
                    color="primary"
                    size="small"
                    sx={{
                      display: { xs: 'none', sm: 'inline-flex' },
                      fontWeight: 800,
                      whiteSpace: 'nowrap',
                      textTransform: 'none',
                      borderRadius: 1.25,
                      px: 1.75,
                      py: 0.6,
                    }}
                  >
                    Rig HUD
                  </Button>
                  <AccountDrawer data-slot="account" data={data?.account} />
                </>
              )}

              {/* -- Sign in button -- */}
              {signIn && !account && (
                <SignInButton
                  data-slot="sign-in"
                  sx={{
                    px: { xs: 1.25, sm: 1.75 },
                    py: { xs: 0.5, sm: 0.75 },
                    fontSize: { xs: 12, sm: 13.5 },
                    fontWeight: 800,
                  }}
                />
              )}

              {/* -- Sign up button -- */}
              {signUp && !account && (
                <SignUpButton
                  data-slot="sign-up"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                  }}
                />
              )}
            </Box>

            {slots?.rightAreaEnd}
          </Box>
        ),
      }}
      slotProps={slotProps}
      {...other}
    />
  );
}
