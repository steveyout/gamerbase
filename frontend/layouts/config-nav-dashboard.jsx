import { paths } from 'src/routes/paths';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const navData = [
  /**
   * Account
   */
  {
    subheader: 'Account',
    items: [
      {
        title: 'Overview',
        path: paths.dashboard.root,
        icon: <Iconify icon="solar:shield-user-bold-duotone" />,
      },
      {
        title: 'Watchlist & Backlog',
        path: paths.dashboard.watchlist,
        icon: <Iconify icon="solar:bookmark-opened-bold-duotone" />,
      },
      {
        title: 'My Benchmarks',
        path: paths.dashboard.benchmarks,
        icon: <Iconify icon="solar:chart-square-bold-duotone" />,
      },
      {
        title: 'My Discussions',
        path: paths.dashboard.discussions,
        icon: <Iconify icon="solar:chat-round-dots-bold-duotone" />,
      },
      {
        title: 'PC Specs',
        path: paths.dashboard.rig,
        icon: <Iconify icon="solar:cpu-bolt-bold-duotone" />,
      },
      {
        title: 'Notifications',
        path: paths.dashboard.notifications,
        icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
      },
    ],
  },

  /**
   * Explore
   */
  {
    subheader: 'Explore',
    items: [
      {
        title: 'Can I Run It?',
        path: paths.canIRunIt,
        icon: <Iconify icon="solar:speedometer-middle-bold-duotone" />,
      },
      {
        title: 'Game Catalog',
        path: paths.games.root,
        icon: <Iconify icon="solar:clapperboard-play-bold-duotone" />,
      },
      {
        title: 'Top Rated',
        path: paths.games.topRated,
        icon: <Iconify icon="solar:cup-star-bold-duotone" />,
      },
      {
        title: 'Benchmarks',
        path: paths.benchmarks,
        icon: <Iconify icon="solar:graph-up-bold-duotone" />,
      },
      {
        title: 'DRM & Anti-Cheat',
        path: paths.drmTracker,
        icon: <Iconify icon="solar:shield-check-bold-duotone" />,
      },
      {
        title: 'Community',
        path: paths.community.root,
        icon: <Iconify icon="solar:users-group-rounded-bold-duotone" />,
      },
      {
        title: 'Calculators',
        path: paths.calculators,
        icon: <Iconify icon="solar:calculator-minimalistic-bold-duotone" />,
      },
    ],
  },
];
