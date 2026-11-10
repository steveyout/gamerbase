export interface SquadMember {
  id: number;
  roomId: number;
  userId: number | null;
  role: 'host' | 'member';
  displayName: string;
  avatarUrl?: string | null;
  inGameId?: string | null;
  discordTag?: string | null;
  micAvailable: boolean;
  status: 'ready' | 'reserved';
  createdAt: string;
}

export interface SquadMessage {
  id: number;
  roomId: number;
  userId: number | null;
  senderName: string;
  senderAvatarUrl?: string | null;
  content: string;
  isSystem: boolean;
  senderRole?: 'host' | 'member' | 'system';
  inGameId?: string | null;
  discordTag?: string | null;
  createdAt: string;
}

export interface SquadRoom {
  id: number;
  creatorUserId: number;
  creatorName: string;
  creatorAvatarUrl?: string | null;
  gameName: string;
  gameSlug?: string | null;
  gameId?: number | null;
  gameCoverUrl?: string | null;
  title: string;
  description?: string | null;
  country: string;
  countryCode: string;
  language: string;
  platform: string;
  maxPlayers: number;
  currentPlayers: number;
  micRequired: boolean;
  voiceChannel: string;
  playstyle: string;
  rankTier?: string | null;
  hostInGameId?: string | null;
  hostDiscordTag?: string | null;
  roomCode?: string | null;
  status: 'open' | 'full' | 'in_game' | 'closed';
  createdAt: string;
  updatedAt?: string | null;
  creator?: {
    id: number;
    fullName: string;
    avatarUrl?: string | null;
    karma: number;
  };
  members?: SquadMember[];
  messages?: SquadMessage[];
}

export interface PlaymateProfile {
  id?: number;
  userId: number;
  displayName: string;
  avatarUrl?: string | null;
  country?: string | null;
  countryCode?: string | null;
  language?: string | null;
  bio?: string | null;
  pubgId?: string | null;
  steamId?: string | null;
  riotId?: string | null;
  discordTag?: string | null;
  epicGamesId?: string | null;
  xboxGamertag?: string | null;
  psnId?: string | null;
  favoriteGames?: string[] | null;
  playstyle?: string;
  micPreferred?: boolean;
  isLookingForSquad?: boolean;
  updatedAt?: string;
  user?: {
    id: number;
    fullName: string;
    avatarUrl?: string | null;
    karma: number;
  };
}
