import { CONFIG } from 'src/config-global';

import { UserSettingsView } from 'src/sections/dashboard/user-settings-view';

// ----------------------------------------------------------------------

export const metadata = {
  title: `Account & Security Settings | Dashboard - ${CONFIG.appName}`,
};

export default function UserSettingsPage() {
  return <UserSettingsView />;
}
