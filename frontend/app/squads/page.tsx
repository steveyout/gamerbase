import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { SquadsLobbyView } from 'src/sections/squads/squads-lobby-view';

export const revalidate = 30; // ISR: 30 seconds

const API_URL = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

async function getInitialSquadRooms() {
  try {
    const res = await fetch(`${API_URL}/squads/rooms?page=1&limit=24&status=open`, {
      next: { revalidate: 30 },
    });
    if (!res.ok) return { rooms: [], meta: null };
    const json = await res.json();
    return {
      rooms: json.rooms || [],
      meta: json.meta || null,
    };
  } catch (error) {
    console.error('Failed to load initial squad rooms:', error);
    return { rooms: [], meta: null };
  }
}

export const metadata = {
  title: 'Find PUBG & Multiplayer Playmates, Squad Rooms & Realtime Chat | GamerBase',
  description:
    'Find squadmates and gamer IDs for PUBG, Counter-Strike 2, Valorant and multiplayer games. Filter lobbies by country & language, reserve squad slots, and coordinate in real-time chat.',
  alternates: {
    canonical: '/squads',
  },
  openGraph: {
    title: 'Find PUBG & Multiplayer Playmates, Squad Rooms & Realtime Chat | GamerBase',
    description:
      'Search squad rooms by country & language, copy PUBG & Steam IDs, and strategize with teammates in real-time room chat.',
    url: 'https://gamerbase.co/squads',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default async function SquadsPage() {
  const { rooms, meta } = await getInitialSquadRooms();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Playmates & Squads', url: 'https://gamerbase.co/squads' },
        ]}
      />

      <SquadsLobbyView initialRooms={rooms} initialMeta={meta} />
    </MainLayout>
  );
}
