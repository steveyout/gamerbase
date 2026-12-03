'use client';

import dynamic from 'next/dynamic';
import Alert from '@mui/material/Alert';
import { useTheme } from '@mui/material/styles';

import { usePathname } from 'src/routes/hooks';
import { useBoolean } from 'src/hooks/use-boolean';
import { useAuthContext } from 'src/auth/hooks';
import { allLangs } from 'src/locales';

import { Main } from './main';
import { NavDesktop } from './nav/desktop';
import { Footer } from './footer';
import { HeaderBase } from '../core/header-base';
import { LayoutSection } from '../core/layout-section';
import { useNavData } from '../config-nav-main';

const NavMobile = dynamic(() => import('./nav/mobile').then((m) => m.NavMobile), {
  ssr: false,
});
const MobileBottomBar = dynamic(
  () => import('../components/mobile-bottom-bar').then((m) => m.MobileBottomBar),
  { ssr: false }
);
const BackToTop = dynamic(
  () => import('src/components/animate/back-to-top').then((m) => m.BackToTop),
  { ssr: false }
);
const FestivalEffects = dynamic(
  () => import('src/components/seasonal/festival-effects').then((m) => m.FestivalEffects),
  { ssr: false }
);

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
              centerArea: (
                <NavDesktop
                  data={navData}
                  sx={{
                    display: 'none',
                    [theme.breakpoints.up(layoutQuery)]: {
                      mx: { md: 2, lg: 3 },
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

      {/* Floating Back to Top Button */}
      <BackToTop />

      {/* Mobile bottom navigation bar paired with top header */}
      <MobileBottomBar />

      {/* Automatic seasonal festival effects (Halloween & Christmas) */}
      <FestivalEffects />
    </>
  );
}
