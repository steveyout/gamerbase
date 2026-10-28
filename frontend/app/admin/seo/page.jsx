import { CONFIG } from 'src/config-global';
import { AdminSeoView } from 'src/sections/admin/admin-seo-view';

export const metadata = { title: `SEO & Search Indexing - Admin - ${CONFIG.site.name}` };

export default function AdminSeoPage() {
  return <AdminSeoView />;
}
