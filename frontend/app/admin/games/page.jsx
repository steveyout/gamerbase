import { CONFIG } from 'src/config-global';
import { AdminOverviewView } from 'src/sections/dashboard/admin-overview-view';

export const metadata = { title: `Game Catalog & IGDB Sync - Admin - ${CONFIG.site.name}` };

export default function AdminGamesPage() {
  return <AdminOverviewView defaultTab="games" />;
}
