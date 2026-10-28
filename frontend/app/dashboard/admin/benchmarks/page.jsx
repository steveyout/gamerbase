import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Benchmark Telemetry Auditing - ${CONFIG.site.name}` };

export default function Page() {
  return <AdminOverviewView />;
}
