import { CONFIG } from 'src/config-global';
import { AdminBackupView } from 'src/sections/admin/admin-backup-view';

export const metadata = { title: `Database & Backups - Admin - ${CONFIG.site.name}` };

export default function AdminBackupPage() {
  return <AdminBackupView />;
}
