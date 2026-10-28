import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `User & ACL Roles Management - Admin - ${CONFIG.site.name}` };

export default function AdminUsersPage() {
  return <AdminOverviewView defaultTab="users" />;
}
