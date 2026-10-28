import { CONFIG } from 'src/config-global';
import { UserPortalView } from 'src/sections/dashboard/user-portal-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Gamer Portal - ${CONFIG.site.name}` };

export default function Page() {
  return <UserPortalView />;
}
