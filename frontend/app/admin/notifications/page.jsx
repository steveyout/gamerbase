import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Notification Dispatch - Admin - ${CONFIG.site.name}` };

export default function AdminNotificationsPage() {
  return <AdminOverviewView defaultTab="notifications" />;
}
