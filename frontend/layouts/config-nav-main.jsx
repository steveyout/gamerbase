'use client';

import { useMemo } from 'react';
import { paths } from 'src/routes/paths';
import { Iconify } from 'src/components/iconify';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export function useNavData() {
  const { t } = useTranslate('common');

  const data = useMemo(
    () => [
      {
        title: t('nav.games_group', 'Games'),
        path: paths.games.root,
        icon: <Iconify width={22} icon="solar:gamepad-bold-duotone" />,
        children: [
          {
            subheader: t('nav.games_sub', 'Games'),
            items: [
              {
                title: t('nav.games', 'Game Catalog'),
                path: paths.games.root,
                icon: <Iconify width={18} icon="solar:gamepad-bold-duotone" />,
              },
              {
                title: t('nav.top_rated', 'Top Rated'),
                path: paths.games.topRated,
                icon: <Iconify width={18} icon="solar:cup-star-bold-duotone" />,
              },
              {
                title: t('nav.watchlist', 'Watchlist'),
                path: paths.dashboard.watchlist,
                icon: <Iconify width={18} icon="solar:bookmark-opened-bold-duotone" />,
              },
              {
                title: t('nav.drm_tracker', 'DRM & Anti-Cheat'),
                path: paths.drmTracker,
                icon: <Iconify width={18} icon="solar:shield-check-bold-duotone" />,
              },
            ],
          },
        ],
      },
      {
        title: t('nav.hardware_group', 'Hardware'),
        path: paths.canIRunIt,
        icon: <Iconify width={22} icon="solar:speedometer-middle-bold-duotone" />,
        children: [
          {
            subheader: t('nav.hardware_sub', 'Hardware & Benchmarks'),
            items: [
              {
                title: t('nav.can_i_run_it', 'Can I Run It?'),
                path: paths.canIRunIt,
                icon: <Iconify width={18} icon="solar:speedometer-middle-bold-duotone" />,
              },
              {
                title: t('nav.benchmarks', 'Benchmarks'),
                path: paths.benchmarks,
                icon: <Iconify width={18} icon="solar:chart-2-bold-duotone" />,
              },
              {
                title: t('nav.calculators', 'Calculators'),
                path: paths.calculators,
                icon: <Iconify width={18} icon="solar:calculator-bold-duotone" />,
              },
            ],
          },
        ],
      },
      {
        title: t('nav.squads', 'Squads'),
        path: paths.squads.root,
        icon: <Iconify width={22} icon="solar:user-hand-up-bold-duotone" />,
      },
      {
        title: t('nav.community', 'Community'),
        path: paths.community.root,
        icon: <Iconify width={22} icon="solar:users-group-two-rounded-bold-duotone" />,
      },
    ],
    [t]
  );

  return data;
}

export const navData = [
  {
    title: 'Games',
    path: paths.games.root,
    icon: <Iconify width={22} icon="solar:gamepad-bold-duotone" />,
    children: [
      {
        subheader: 'Games',
        items: [
          {
            title: 'Game Catalog',
            path: paths.games.root,
            icon: <Iconify width={18} icon="solar:gamepad-bold-duotone" />,
          },
          {
            title: 'Top Rated',
            path: paths.games.topRated,
            icon: <Iconify width={18} icon="solar:cup-star-bold-duotone" />,
          },
          {
            title: 'Watchlist',
            path: paths.dashboard.watchlist,
            icon: <Iconify width={18} icon="solar:bookmark-opened-bold-duotone" />,
          },
          {
            title: 'DRM & Anti-Cheat',
            path: paths.drmTracker,
            icon: <Iconify width={18} icon="solar:shield-check-bold-duotone" />,
          },
        ],
      },
    ],
  },
  {
    title: 'Hardware',
    path: paths.canIRunIt,
    icon: <Iconify width={22} icon="solar:speedometer-middle-bold-duotone" />,
    children: [
      {
        subheader: 'Hardware & Benchmarks',
        items: [
          {
            title: 'Can I Run It?',
            path: paths.canIRunIt,
            icon: <Iconify width={18} icon="solar:speedometer-middle-bold-duotone" />,
          },
          {
            title: 'Benchmarks',
            path: paths.benchmarks,
            icon: <Iconify width={18} icon="solar:chart-2-bold-duotone" />,
          },
          {
            title: 'Calculators',
            path: paths.calculators,
            icon: <Iconify width={18} icon="solar:calculator-bold-duotone" />,
          },
        ],
      },
    ],
  },
  {
    title: 'Squads',
    path: paths.squads.root,
    icon: <Iconify width={22} icon="solar:user-hand-up-bold-duotone" />,
  },
  {
    title: 'Community',
    path: paths.community.root,
    icon: <Iconify width={22} icon="solar:users-group-two-rounded-bold-duotone" />,
  },
];
