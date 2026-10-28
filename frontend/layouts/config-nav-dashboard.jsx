import { paths } from 'src/routes/paths';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const navData = [
  /**
   * Gamer Portal (User Dashboard)
   */
  {
    subheader: 'Gamer Portal',
    items: [
      {
        title: 'Rig HUD & Overview',
        path: paths.dashboard.userPortal.root,
        icon: <Iconify icon="solar:shield-user-bold-duotone" />,
      },
      {
        title: 'My Benchmarks',
        path: paths.dashboard.userPortal.benchmarks,
        icon: <Iconify icon="solar:chart-square-bold-duotone" />,
      },
      {
        title: 'My Discussions & Fixes',
        path: paths.dashboard.userPortal.discussions,
        icon: <Iconify icon="solar:chat-round-dots-bold-duotone" />,
      },
      {
        title: 'Notifications',
        path: paths.dashboard.userPortal.notifications,
        icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
        info: (
          <Label color="info" variant="inverted">
            LIVE
          </Label>
        ),
      },
    ],
  },

  /**
   * Admin Command Center (ACL Protected)
   */
  {
    subheader: 'Admin Command Center',
    items: [
      {
        title: 'Intelligence Overview',
        path: paths.dashboard.admin.root,
        icon: <Iconify icon="solar:server-square-bold-duotone" />,
        roles: ['admin', 'moderator'],
        info: (
          <Label color="primary" variant="filled">
            ADMIN
          </Label>
        ),
      },
      {
        title: 'Game Intel & IGDB Sync',
        path: paths.dashboard.admin.games,
        icon: <Iconify icon="solar:gamepad-bold-duotone" />,
        roles: ['admin', 'moderator'],
      },
      {
        title: 'Benchmark Auditing',
        path: paths.dashboard.admin.benchmarks,
        icon: <Iconify icon="solar:speedometer-low-bold-duotone" />,
        roles: ['admin', 'moderator'],
      },
      {
        title: 'DRM & Crack Manager',
        path: paths.dashboard.admin.cracks,
        icon: <Iconify icon="solar:lock-keyhole-minimalistic-bold-duotone" />,
        roles: ['admin', 'moderator'],
      },
      {
        title: 'Notification Dispatch',
        path: paths.dashboard.admin.notifications,
        icon: <Iconify icon="solar:plain-bold-duotone" />,
        roles: ['admin'],
      },
      {
        title: 'User & Role Access (ACL)',
        path: paths.dashboard.admin.users,
        icon: <Iconify icon="solar:users-group-two-rounded-bold-duotone" />,
        roles: ['admin'],
      },
    ],
  },

  /**
   * Platform Public Hubs
   */
  {
    subheader: 'Platform Quick Hubs',
    items: [
      {
        title: 'Can I Run It? Engine',
        path: paths.canIRunIt,
        icon: <Iconify icon="solar:cpu-bolt-bold-duotone" />,
      },
      {
        title: 'Games Catalog',
        path: paths.games.root,
        icon: <Iconify icon="solar:clapperboard-play-bold-duotone" />,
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
