import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Platform Notifications Dispatcher - ${CONFIG.site.name}` };

export default function Page() {
  return <AdminOverviewView />;
}
