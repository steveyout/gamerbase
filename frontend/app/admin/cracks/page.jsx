import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `DRM & Crack Manager - Admin - ${CONFIG.site.name}` };

export default function AdminCracksPage() {
  return <AdminOverviewView defaultTab="cracks" />;
}
