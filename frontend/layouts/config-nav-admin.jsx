import { paths } from 'src/routes/paths';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const adminNavData = [
  /**
   * Administration
   */
  {
    subheader: 'Administration',
    items: [
      {
        title: 'Overview',
        path: paths.admin.root,
        icon: <Iconify icon="solar:server-square-bold-duotone" />,
        info: (
          <Label color="error" variant="filled">
            Admin
          </Label>
        ),
      },
      {
        title: 'Content Feeds',
        path: paths.admin.aiScraper,
        icon: <Iconify icon="solar:magic-stick-3-bold-duotone" />,
        info: (
          <Label color="info" variant="soft">
            Feeds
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
   * Catalog & Community
   */
  {
    subheader: 'Catalog & Community',
    items: [
      {
        title: 'Games & IGDB Sync',
        path: paths.admin.games,
        icon: <Iconify icon="solar:gamepad-bold-duotone" />,
      },
      {
        title: 'Benchmark Auditing',
        path: paths.admin.benchmarks,
        icon: <Iconify icon="solar:speedometer-low-bold-duotone" />,
      },
      {
        title: 'DRM & Crack Status',
        path: paths.admin.cracks,
        icon: <Iconify icon="solar:lock-keyhole-minimalistic-bold-duotone" />,
      },
      {
        title: 'Squads & Players',
        path: paths.admin.squads,
        icon: <Iconify icon="solar:user-hand-up-bold-duotone" />,
      },
      {
        title: 'Community Threads',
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
        title: 'In-App Broadcasts',
        path: paths.admin.notifications,
        icon: <Iconify icon="solar:bell-bing-bold-duotone" />,
      },
      {
        title: 'Email Campaigns & SMTP',
        path: paths.admin.emails,
        icon: <Iconify icon="solar:letter-bold-duotone" />,
      },
      {
        title: 'Dropdown Options',
        path: paths.admin.options,
        icon: <Iconify icon="solar:list-check-bold-duotone" />,
      },
    ],
  },

  /**
   * Platform Operations & Integrity
   */
  {
    subheader: 'Operations & SEO',
    items: [
      {
        title: 'SEO & Search Indexing',
        path: paths.admin.seo,
        icon: <Iconify icon="solar:globus-bold-duotone" />,
      },
      {
        title: 'Database Snapshots & Backups',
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
];
