import { CONFIG } from 'src/config-global';
import { AdminEmailsView } from 'src/sections/admin/admin-emails-view';

export const metadata = { title: `Email & Transports - Admin - ${CONFIG.site.name}` };

export default function AdminEmailsPage() {
  return <AdminEmailsView />;
}
