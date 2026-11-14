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
        title: t('nav.games_group', 'Games & Watchlist'),
        path: paths.games.root,
        icon: <Iconify width={22} icon="solar:gamepad-bold-duotone" />,
        children: [
          {
            subheader: t('nav.games_sub', 'Games & Watchlist'),
            items: [
              {
                title: t('nav.games', 'Game Catalog & Specs'),
                path: paths.games.root,
                icon: <Iconify width={18} icon="solar:gamepad-bold-duotone" />,
              },
              {
                title: t('nav.top_rated', 'Top Rated Games'),
                path: paths.games.topRated,
                icon: <Iconify width={18} icon="solar:cup-star-bold-duotone" />,
              },
              {
                title: t('nav.watchlist', 'My Watchlist & Backlog'),
                path: paths.dashboard.watchlist,
                icon: <Iconify width={18} icon="solar:bookmark-opened-bold-duotone" />,
              },
              {
                title: t('nav.cracks', 'Crack Status Tracker'),
                path: paths.cracks,
                icon: <Iconify width={18} icon="solar:shield-warning-bold-duotone" />,
              },
            ],
          },
        ],
      },
      {
        title: t('nav.hardware_group', 'Hardware & Tests'),
        path: paths.canIRunIt,
        icon: <Iconify width={22} icon="solar:speedometer-middle-bold-duotone" />,
        children: [
          {
            subheader: t('nav.hardware_sub', 'Rig Intelligence & Tests'),
            items: [
              {
                title: t('nav.can_i_run_it', 'Can I Run It? (Spec Match)'),
                path: paths.canIRunIt,
                icon: <Iconify width={18} icon="solar:speedometer-middle-bold-duotone" />,
              },
              {
                title: t('nav.benchmarks', 'Crowdsourced Benchmarks'),
                path: paths.benchmarks,
                icon: <Iconify width={18} icon="solar:chart-2-bold-duotone" />,
              },
              {
                title: t('nav.calculators', 'Calculators (Bottleneck & PSU)'),
                path: paths.calculators,
                icon: <Iconify width={18} icon="solar:calculator-bold-duotone" />,
              },
            ],
          },
        ],
      },
      {
        title: t('nav.squads', 'Playmates & Squads'),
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
    title: 'Games & Watchlist',
    path: paths.games.root,
    icon: <Iconify width={22} icon="solar:gamepad-bold-duotone" />,
    children: [
      {
        subheader: 'Games & Watchlist',
        items: [
          {
            title: 'Game Catalog & Specs',
            path: paths.games.root,
            icon: <Iconify width={18} icon="solar:gamepad-bold-duotone" />,
          },
          {
            title: 'Top Rated Games',
            path: paths.games.topRated,
            icon: <Iconify width={18} icon="solar:cup-star-bold-duotone" />,
          },
          {
            title: 'My Watchlist & Backlog',
            path: paths.dashboard.watchlist,
            icon: <Iconify width={18} icon="solar:bookmark-opened-bold-duotone" />,
          },
          {
            title: 'Crack Status Tracker',
            path: paths.cracks,
            icon: <Iconify width={18} icon="solar:shield-warning-bold-duotone" />,
          },
        ],
      },
    ],
  },
  {
    title: 'Hardware & Tests',
    path: paths.canIRunIt,
    icon: <Iconify width={22} icon="solar:speedometer-middle-bold-duotone" />,
    children: [
      {
        subheader: 'Rig Intelligence & Tests',
        items: [
          {
            title: 'Can I Run It? (Spec Match)',
            path: paths.canIRunIt,
            icon: <Iconify width={18} icon="solar:speedometer-middle-bold-duotone" />,
          },
          {
            title: 'Crowdsourced Benchmarks',
            path: paths.benchmarks,
            icon: <Iconify width={18} icon="solar:chart-2-bold-duotone" />,
          },
          {
            title: 'Calculators (Bottleneck & PSU)',
            path: paths.calculators,
            icon: <Iconify width={18} icon="solar:calculator-bold-duotone" />,
          },
        ],
      },
    ],
  },
  {
    title: 'Playmates & Squads',
    path: paths.squads.root,
    icon: <Iconify width={22} icon="solar:user-hand-up-bold-duotone" />,
  },
  {
    title: 'Community',
    path: paths.community.root,
    icon: <Iconify width={22} icon="solar:users-group-two-rounded-bold-duotone" />,
  },
];
