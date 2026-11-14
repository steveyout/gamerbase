import { CONFIG } from 'src/config-global';
import { MainLayout } from 'src/layouts/main';
import { TopRatedView } from './top-rated-view';

export const metadata = {
  title: `Top Rated Games - Top 100 Greatest Games of All Time | ${CONFIG.appName}`,
  description: 'The definitive top 100 video games of all time, ranked by user rating distribution, player review scores, and verified community votes.',
  openGraph: {
    title: `Top Rated Games - ${CONFIG.appName}`,
    description: 'Explore the highest-rated games of all time according to gamers worldwide.',
  },
};

export default function TopRatedPage() {
  return (
    <MainLayout>
      <TopRatedView />
    </MainLayout>
  );
}
