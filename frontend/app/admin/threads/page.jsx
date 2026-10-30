import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Community Threads & Boards - Admin - ${CONFIG.site.name}` };

export default function AdminThreadsPage() {
  return <AdminOverviewView defaultTab="threads" />;
}
