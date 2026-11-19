import { CONFIG } from 'src/config-global';
import { AdminSquadsView } from 'src/sections/admin/admin-squads-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: `Squad Lobbies & Playmates | Admin - ${CONFIG.site.name}`,
};

export default function AdminSquadsPage() {
  return <AdminSquadsView />;
}
