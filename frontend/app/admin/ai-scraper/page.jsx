import { CONFIG } from 'src/config-global';

import { AdminAiScraperView } from 'src/sections/admin/admin-ai-scraper-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: `AI Web Scraper & Content Rewriter | Admin - ${CONFIG.site.name}`,
};

export default function AdminAiScraperPage() {
  return <AdminAiScraperView />;
}
