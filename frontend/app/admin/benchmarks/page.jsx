import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Benchmark Auditing - Admin - ${CONFIG.site.name}` };

export default function AdminBenchmarksPage() {
  return <AdminOverviewView defaultTab="benchmarks" />;
}
