import { paths } from 'src/routes/paths';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const adminNavData = [
  /**
   * Admin Command Center Navigation
   */
  {
    subheader: 'Administration',
    items: [
      {
        title: 'Platform Overview',
        path: paths.admin.root,
        icon: <Iconify icon="solar:server-square-bold-duotone" />,
        info: (
          <Label color="error" variant="filled">
            ADMIN
          </Label>
        ),
      },
      {
        title: 'Game Intel & IGDB Sync',
        path: paths.admin.games,
        icon: <Iconify icon="solar:gamepad-bold-duotone" />,
      },
      {
        title: 'Benchmark Auditing',
        path: paths.admin.benchmarks,
        icon: <Iconify icon="solar:speedometer-low-bold-duotone" />,
      },
      {
        title: 'DRM & Crack Manager',
        path: paths.admin.cracks,
        icon: <Iconify icon="solar:lock-keyhole-minimalistic-bold-duotone" />,
      },
      {
        title: 'Notification Dispatch',
        path: paths.admin.notifications,
        icon: <Iconify icon="solar:plain-bold-duotone" />,
      },
      {
        title: 'User & ACL Roles',
        path: paths.admin.users,
        icon: <Iconify icon="solar:users-group-two-rounded-bold-duotone" />,
      },
    ],
  },
  {
    subheader: 'Navigation',
    items: [
      {
        title: 'Exit to Gamer Dashboard',
        path: paths.dashboard.root,
        icon: <Iconify icon="solar:arrow-left-bold-duotone" />,
      },
      {
        title: 'Public Platform',
        path: '/',
        icon: <Iconify icon="solar:home-angle-bold-duotone" />,
      },
    ],
  },
];
