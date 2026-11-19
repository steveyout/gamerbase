import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Dropdown Options - Admin - ${CONFIG.site.name}` };

export default function AdminOptionsPage() {
  return <AdminOverviewView defaultTab="options" />;
}
