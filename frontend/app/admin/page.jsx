import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Platform Overview - Admin Command Center - ${CONFIG.site.name}` };

export default function AdminPage() {
  return <AdminOverviewView />;
}
