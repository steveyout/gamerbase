import { CONFIG } from 'src/config-global';
import { UserPortalView } from 'src/sections/dashboard/user-portal-view';

export const metadata = { title: `My Discussions & Stutter Fixes - ${CONFIG.site.name}` };

export default function Page() {
  return <UserPortalView />;
}
