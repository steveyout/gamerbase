import { CONFIG } from 'src/config-global';

import { AdminAdsView } from 'src/sections/admin/admin-ads-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: `Ads & Sponsorships Manager | Admin - ${CONFIG.site.name}`,
};

export default function AdminAdsPage() {
  return <AdminAdsView />;
}
