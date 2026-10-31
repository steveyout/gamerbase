import { paths } from 'src/routes/paths';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const adminNavData = [
  /**
   * Command Center
   */
  {
    subheader: 'Command Center',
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
        title: 'AI Web Scraper & UGC',
        path: paths.admin.aiScraper,
        icon: <Iconify icon="solar:magic-stick-3-bold-duotone" />,
        info: (
          <Label color="info" variant="soft">
            AI
          </Label>
        ),
      },
      {
        title: 'Ads & Sponsorships',
        path: paths.admin.ads,
        icon: <Iconify icon="solar:tag-price-bold-duotone" />,
      },
    ],
  },

  /**
   * Gaming Intelligence & Engine
   */
  {
    subheader: 'Gaming Intelligence',
    items: [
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
        title: 'DRM & Crack Tracker',
        path: paths.admin.cracks,
        icon: <Iconify icon="solar:lock-keyhole-minimalistic-bold-duotone" />,
      },
      {
        title: 'Community Threads & Boards',
        path: paths.admin.threads,
        icon: <Iconify icon="solar:chat-round-line-bold-duotone" />,
      },
    ],
  },

  /**
   * User & Access Control
   */
  {
    subheader: 'User Management',
    items: [
      {
        title: 'Users & ACL Roles',
        path: paths.admin.users,
        icon: <Iconify icon="solar:users-group-two-rounded-bold-duotone" />,
      },
    ],
  },

  /**
   * Communication Hub
   */
  {
    subheader: 'Communication',
    items: [
      {
        title: 'Notification Dispatch',
        path: paths.admin.notifications,
        icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
      },
      {
        title: 'Email & Transports',
        path: paths.admin.emails,
        icon: <Iconify icon="solar:letter-bold-duotone" />,
      },
    ],
  },

  /**
   * System & Operations
   */
  {
    subheader: 'System & Operations',
    items: [
      {
        title: 'SEO & Search Index',
        path: paths.admin.seo,
        icon: <Iconify icon="solar:globus-bold-duotone" />,
      },
      {
        title: 'Database & Backups',
        path: paths.admin.backup,
        icon: <Iconify icon="solar:database-bold-duotone" />,
      },
      {
        title: 'Security & Audit Logs',
        path: paths.admin.auditLogs,
        icon: <Iconify icon="solar:shield-check-bold-duotone" />,
      },
    ],
  },

  /**
   * Quick Shortcuts
   */
  {
    subheader: 'Shortcuts',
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
