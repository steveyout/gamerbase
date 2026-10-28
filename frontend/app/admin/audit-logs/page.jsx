import { CONFIG } from 'src/config-global';
import { AdminLogsView } from 'src/sections/admin/admin-logs-view';

export const metadata = { title: `Security & Audit Logs - Admin - ${CONFIG.site.name}` };

export default function AdminLogsPage() {
  return <AdminLogsView />;
}
