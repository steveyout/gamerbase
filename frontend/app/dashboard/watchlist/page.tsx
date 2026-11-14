import { CONFIG } from 'src/config-global';
import { WatchlistView } from './watchlist-view';

export const metadata = {
  title: `My Game Watchlist & Backlog | Dashboard - ${CONFIG.appName}`,
  description: 'Manage your personal gaming backlog, track games currently playing, completed runs, hours logged, and favorites.',
};

export default function WatchlistPage() {
  return <WatchlistView />;
}
