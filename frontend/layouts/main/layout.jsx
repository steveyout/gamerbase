'use client';

import Alert from '@mui/material/Alert';
import { useTheme } from '@mui/material/styles';

import { usePathname } from 'src/routes/hooks';
import { useBoolean } from 'src/hooks/use-boolean';
import { useAuthContext } from 'src/auth/hooks';
import { allLangs } from 'src/locales';

import { Main } from './main';
import { NavMobile } from './nav/mobile';
import { NavDesktop } from './nav/desktop';
import { Footer, HomeFooter } from './footer';
import { HeaderBase } from '../core/header-base';
import { LayoutSection } from '../core/layout-section';
import { useNavData, navData as mainNavData } from '../config-nav-main';
import { MobileBottomBar } from '../components/mobile-bottom-bar';

// ----------------------------------------------------------------------

/**
 * @param {Object} [props]
 * @param {any} [props.sx]
 * @param {any} [props.data]
 * @param {any} [props.children]
 * @param {any} [props.cssVars]
 */
export function MainLayout({ sx = undefined, data = undefined, children = null, cssVars = undefined } = {}) {
  const theme = useTheme();

  const pathname = usePathname();

  const mobileNavOpen = useBoolean();

  const homePage = pathname === '/';

  const layoutQuery = 'md';

  const dynamicNavData = useNavData();

  const navData = data?.nav ?? dynamicNavData;

  const { authenticated } = useAuthContext();

  return (
    <>
      <NavMobile data={navData} open={mobileNavOpen.value} onClose={mobileNavOpen.onFalse} />

      <LayoutSection
        /** **************************************
         * Header
         *************************************** */
        headerSection={
          <HeaderBase
            layoutQuery={layoutQuery}
            onOpenNav={mobileNavOpen.onTrue}
            data={{
              langs: allLangs,
              ...data,
            }}
            slotsDisplay={{
              signIn: !authenticated,
              signUp: !authenticated,
              purchase: false,
              account: authenticated,
              notifications: authenticated,
              helpLink: false,
              contacts: false,
              searchbar: false,
              workspaces: false,
              localization: true,
            }}
            slots={{
              topArea: (
                <Alert severity="info" sx={{ display: 'none', borderRadius: 0 }}>
                  This is an info Alert.
                </Alert>
              ),
              rightAreaStart: (
                <NavDesktop
                  data={navData}
                  sx={{
                    display: 'none',
                    [theme.breakpoints.up(layoutQuery)]: {
                      mr: 2.5,
                      display: 'flex',
                    },
                  }}
                />
              ),
            }}
          />
        }
        /** **************************************
         * Footer
         *************************************** */
        footerSection={<Footer layoutQuery={layoutQuery} />}
        /** **************************************
         * Style
         *************************************** */
        cssVars={{
          '--layout-dashboard-content-pt': '40px',
          '--layout-dashboard-content-pb': '64px',
          '--layout-dashboard-content-px': '24px',
          ...cssVars,
        }}
        sx={sx}
      >
        <Main sx={{ pb: { xs: 9, md: 0 } }}>{children}</Main>
      </LayoutSection>

      {/* Mobile bottom navigation bar paired with top header */}
      <MobileBottomBar />
    </>
  );
}
