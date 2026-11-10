import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { SquadsLobbyView } from 'src/sections/squads/squads-lobby-view';

const API_URL = process.env.INTERNAL_API_URL || 'http://127.0.0.1:3333/api/v1';

async function getSquadRoom(id: string) {
  try {
    const res = await fetch(`${API_URL}/squads/rooms/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('Failed to fetch squad room detail:', error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  const room = await getSquadRoom(params.id);
  if (!room) {
    return {
      title: 'Squad Room | GamerBase',
      description: 'Find teammates and squad lobbies on GamerBase.',
    };
  }

  return {
    title: `${room.title} - ${room.gameName} Squad Lobby | GamerBase`,
    description: `Join ${room.creatorName}'s ${room.gameName} squad lobby (${room.country} • ${room.language}). Current slots: ${room.currentPlayers}/${room.maxPlayers}. Real-time chat & gamer tags.`,
    alternates: {
      canonical: `/squads/${params.id}`,
    },
  };
}

export default async function SquadDetailPage({ params }: { params: { id: string } }) {
  const room = await getSquadRoom(params.id);

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Playmates & Squads', url: 'https://gamerbase.co/squads' },
          { name: room ? room.title : `Room #${params.id}`, url: `https://gamerbase.co/squads/${params.id}` },
        ]}
      />

      <SquadsLobbyView
        initialRooms={room ? [room] : []}
        selectedRoomId={params.id}
      />
    </MainLayout>
  );
}
