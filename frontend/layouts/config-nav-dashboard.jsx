import { paths } from 'src/routes/paths';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const navData = [
  /**
   * Gamer User Dashboard (Personal Telemetry & Rig HUD)
   */
  {
    subheader: 'Gamer Portal',
    items: [
      {
        title: 'Rig HUD & Overview',
        path: paths.dashboard.root,
        icon: <Iconify icon="solar:shield-user-bold-duotone" />,
      },
      {
        title: 'My Watchlist & Backlog',
        path: paths.dashboard.watchlist,
        icon: <Iconify icon="solar:bookmark-opened-bold-duotone" />,
      },
      {
        title: 'My Benchmarks',
        path: paths.dashboard.benchmarks,
        icon: <Iconify icon="solar:chart-square-bold-duotone" />,
      },
      {
        title: 'My Discussions & Fixes',
        path: paths.dashboard.discussions,
        icon: <Iconify icon="solar:chat-round-dots-bold-duotone" />,
      },
      {
        title: 'Hardware Profile & Specs',
        path: paths.dashboard.rig,
        icon: <Iconify icon="solar:cpu-bolt-bold-duotone" />,
      },
      {
        title: 'Notifications & Alerts',
        path: paths.dashboard.notifications,
        icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
      },
    ],
  },

  /**
   * Platform Intelligence Engine Hubs
   */
  {
    subheader: 'Platform Engine',
    items: [
      {
        title: 'Can I Run It? Engine',
        path: paths.canIRunIt,
        icon: <Iconify icon="solar:speedometer-middle-bold-duotone" />,
      },
      {
        title: 'Games Catalog',
        path: paths.games.root,
        icon: <Iconify icon="solar:clapperboard-play-bold-duotone" />,
      },
      {
        title: 'Top Rated Games',
        path: paths.games.topRated,
        icon: <Iconify icon="solar:cup-star-bold-duotone" />,
      },
      {
        title: 'Crowdsourced Benchmarks',
        path: paths.benchmarks,
        icon: <Iconify icon="solar:graph-up-bold-duotone" />,
      },
      {
        title: 'DRM Crack Tracker',
        path: paths.cracks,
        icon: <Iconify icon="solar:shield-warning-bold-duotone" />,
      },
      {
        title: 'Community Discussions',
        path: paths.community.root,
        icon: <Iconify icon="solar:users-group-rounded-bold-duotone" />,
      },
      {
        title: 'Multi-Tool Calculators',
        path: paths.calculators,
        icon: <Iconify icon="solar:calculator-minimalistic-bold-duotone" />,
      },
    ],
  },
];
