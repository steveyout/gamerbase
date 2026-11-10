import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Squad Lobbies & Playmates Manager - Admin - ${CONFIG.site.name}` };

export default function AdminSquadsPage() {
  return <AdminOverviewView defaultTab="squads" />;
}
