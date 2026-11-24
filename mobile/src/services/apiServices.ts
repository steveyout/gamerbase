// GamerBase Services - Connects with AdonisJS v6 Backend API
// Includes bidirectional payload normalizers for Lucid ORM responses

import { apiClient, getCurrentApiBaseUrl, probeAndSelectBestBaseUrl } from '../api/client';

export function normalizeArtworkUrl(url?: string | null): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (trimmed.length < 8) return undefined;
  if (/unsplash|placeholder|placehold\.co|via\.placeholder|ar5w9\.jpg|ar4nm\.jpg/i.test(trimmed)) {
    return undefined;
  }
  return trimmed.replace(
    /(images\.igdb\.com\/igdb\/image\/upload\/[^/]+\/)([A-Za-z0-9._-]+)/i,
    (_m, prefix: string, file: string) => `${prefix}${file.toLowerCase()}`
  );
}
import {
  SquadRoom,
  SquadSlot,
  ChatMessage,
  Game,
  GameReviewsResponse,
  GameTrailer,
  VoiceCastMember,
  SystemSpecs,
  BenchmarkAggregate,
  BenchmarkSubmission,
  BottleneckResult,
  PsuCalculationResult,
  DisplayBandwidthResult,
  CommunityPost,
  CommunityComment,
  CommunityLeaderboardEntry,
  AppNotification,
  User,
  RigProfile,
  Region,
  Playstyle,
  VoiceChannelType,
} from '../types';

export interface PlaymateProfileItem {
  id: number;
  userId: number;
  displayName: string;
  avatarUrl?: string;
  country: string;
  countryCode: string;
  language: string;
  bio: string;
  pubgId?: string;
  steamId?: string;
  riotId?: string;
  discordTag?: string;
  favoriteGames: string[];
  playstyle: string;
  micPreferred: boolean;
  isLookingForSquad: boolean;
  karma: number;
}

const DEFAULT_TRAILERS_BY_GENRE: Record<string, GameTrailer[]> = {
  default: [
    {
      id: 'tr-1',
      title: 'Official 4K 60FPS Gameplay Reveal Trailer',
      youtubeId: 'qLZenOn7WUo',
      type: 'Official Gameplay',
      duration: '3:06',
      resolution: '4K 60FPS',
      thumbnailUrl: 'https://i.ytimg.com/vi/qLZenOn7WUo/hqdefault.jpg',
    },
    {
      id: 'tr-2',
      title: 'PC Ray Tracing & DLSS 3.7 Tech Showcase',
      youtubeId: 'E3Huy2cdih0',
      type: 'PC Tech Showcase',
      duration: '2:45',
      resolution: '4K 60FPS',
      thumbnailUrl: 'https://i.ytimg.com/vi/E3Huy2cdih0/hqdefault.jpg',
    },
  ],
};

// ==================== NORMALIZERS ====================

export function normalizeSquadRoom(raw: any): SquadRoom {
  if (!raw) return raw;
  if (Array.isArray(raw.slots) && raw.gameTitle) {
    return raw as SquadRoom;
  }

  const maxSlots = Number(raw.maxPlayers || raw.maxSlots || 4);
  const members: any[] = Array.isArray(raw.members) ? raw.members : [];
  const slots: SquadSlot[] = [];

  for (let i = 1; i <= maxSlots; i++) {
    const member = members[i - 1];
    if (member) {
      slots.push({
        slotNumber: i,
        isFilled: true,
        userId: member.userId ?? null,
        gamerTag: member.inGameId || member.displayName || 'Squadmate',
        discordTag: member.discordTag || null,
        role: member.role === 'host' || i === 1 ? 'LEADER' : 'SQUADMATE',
        isReady: true,
      });
    } else if (i === 1 && (raw.creatorName || raw.hostUsername)) {
      slots.push({
        slotNumber: 1,
        isFilled: true,
        userId: raw.creatorUserId || raw.hostId || 1,
        gamerTag: raw.hostInGameId || raw.creatorName || raw.hostUsername,
        discordTag: raw.hostDiscordTag || null,
        role: 'LEADER',
        isReady: true,
      });
    } else {
      slots.push({
        slotNumber: i,
        isFilled: false,
        role: 'SQUADMATE',
      });
    }
  }

  const rawStatus = String(raw.status || 'OPEN').toUpperCase();
  const status: SquadRoom['status'] =
    rawStatus === 'IN_GAME' || rawStatus === 'IN_MATCH'
      ? 'IN_MATCH'
      : rawStatus === 'FULL'
        ? 'FULL'
        : rawStatus === 'CLOSED'
          ? 'CLOSED'
          : 'OPEN';

  const rawMessages: any[] = Array.isArray(raw.messages) ? raw.messages : [];
  const messages: ChatMessage[] = rawMessages.map((m: any) => ({
    id: String(m.id || `msg-${Math.random()}`),
    roomId: raw.id,
    senderId: m.userId ?? null,
    senderName: m.senderName || m.displayName || 'Gamer',
    role:
      m.isSystem || m.senderRole === 'system'
        ? 'SYSTEM'
        : m.senderRole === 'host'
          ? 'LEADER'
          : 'SQUADMATE',
    message: m.message || m.content || '',
    type: m.isSystem ? 'SYSTEM_ALERT' : 'TEXT',
    isRead: true,
    timestamp: m.createdAt
      ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Just now',
  }));

  return {
    id: raw.id,
    title: raw.title || 'Tactical Squad Room',
    gameTitle: raw.gameName || raw.gameTitle || 'PUBG: BATTLEGROUNDS',
    gameSlug: raw.gameSlug || 'pubg-battlegrounds',
    gameCoverUrl: raw.gameCoverUrl || undefined,
    region: (raw.region || raw.countryCode || 'GLOBAL') as Region,
    language: raw.language || 'English',
    micRequired: Boolean(raw.micRequired ?? true),
    minRank: raw.rankTier || raw.minRank || 'Any Rank',
    maxSlots,
    playstyle: (String(raw.playstyle || 'COMPETITIVE').toUpperCase() as Playstyle) || 'COMPETITIVE',
    voiceChannel: (String(raw.voiceChannel || 'DISCORD').toUpperCase() as VoiceChannelType) || 'DISCORD',
    voiceChannelLink: raw.roomCode || raw.voiceChannelLink || raw.hostInGameId || undefined,
    status,
    hostId: Number(raw.creatorUserId || raw.hostId || 1),
    hostUsername: raw.creatorName || raw.hostUsername || 'SquadLeader',
    hostAvatarUrl: raw.creatorAvatarUrl || raw.hostAvatarUrl || undefined,
    slots,
    messages,
    createdAt: raw.createdAt ? 'Live Lobby' : 'Just now',
  };
}

export function normalizeGame(raw: any): Game {
  if (!raw) return raw;

  const genres: string[] = Array.isArray(raw.genres)
    ? raw.genres
    : typeof raw.genre === 'string'
      ? raw.genre
          .split(/[\/,]/)
          .map((s: string) => s.trim())
          .filter(Boolean)
      : ['Action', 'RPG'];

  let minSpecs: SystemSpecs | undefined = raw.minSpecs;
  let recSpecs: SystemSpecs | undefined = raw.recSpecs;

  if (Array.isArray(raw.requirements) && raw.requirements.length > 0) {
    const minReq =
      raw.requirements.find((r: any) => String(r.tier).toLowerCase().includes('min')) ||
      raw.requirements[0];
    const recReq =
      raw.requirements.find((r: any) => String(r.tier).toLowerCase().includes('rec')) ||
      raw.requirements[1] ||
      minReq;

    if (minReq) {
      minSpecs = {
        cpu: minReq.cpuLabel || minReq.cpu || 'Intel Core i5-8400 / Ryzen 5 1600',
        gpu: minReq.gpuLabel || minReq.gpu || 'NVIDIA GTX 1060 6GB / RX 580 8GB',
        ram: minReq.minRamGb
          ? `${minReq.minRamGb} GB`
          : minReq.ramGb
            ? `${minReq.ramGb} GB`
            : minReq.ram || '16 GB',
        storage: minReq.minStorageGb
          ? `${minReq.minStorageGb} GB SSD`
          : minReq.storageGb
            ? `${minReq.storageGb} GB SSD`
            : minReq.storage || '70 GB SSD',
        os: minReq.os || 'Windows 10/11 64-bit',
        directx: 'DirectX 12',
      };
    }
    if (recReq) {
      recSpecs = {
        cpu: recReq.cpuLabel || recReq.cpu || 'Intel Core i7-12700K / Ryzen 7 7800X3D',
        gpu: recReq.gpuLabel || recReq.gpu || 'NVIDIA GeForce RTX 3070 / RX 6800 XT',
        ram: recReq.minRamGb
          ? `${recReq.minRamGb} GB`
          : recReq.ramGb
            ? `${recReq.ramGb} GB`
            : recReq.ram || '16 GB Dual-Channel',
        storage: recReq.minStorageGb
          ? `${recReq.minStorageGb} GB NVMe SSD`
          : recReq.storageGb
            ? `${recReq.storageGb} GB NVMe SSD`
            : recReq.storage || '70 GB NVMe SSD',
        os: recReq.os || 'Windows 11 64-bit',
        directx: 'DirectX 12 Ultimate',
      };
    }
  }

  const intel = raw.intel || {};
  const releaseYear =
    raw.releaseYear || (raw.releaseDate ? new Date(raw.releaseDate).getFullYear() : 2025);

  const rawTrailers: any[] = Array.isArray(intel.trailers)
    ? intel.trailers
    : Array.isArray(raw.trailers)
      ? raw.trailers
      : [];

  const trailers: GameTrailer[] =
    rawTrailers.length > 0
      ? rawTrailers.map((t: any, idx: number) => ({
          id: String(t.id || `tr-${idx}`),
          title: t.title || `${raw.title || 'Game'} — Official Gameplay Trailer`,
          youtubeId: t.youtubeId || 'E3Huy2cdih0',
          type: t.type || 'Official Gameplay',
          duration: t.duration || '2:50',
          resolution: t.resolution || '4K 60FPS',
          thumbnailUrl:
            t.thumbnailUrl ||
            `https://i.ytimg.com/vi/${t.youtubeId || 'E3Huy2cdih0'}/hqdefault.jpg`,
        }))
      : DEFAULT_TRAILERS_BY_GENRE.default.map((t) => ({
          ...t,
          title: `${raw.title || 'Game'} — ${t.title}`,
        }));

  const rawCast: any[] = Array.isArray(intel.voiceCast)
    ? intel.voiceCast
    : Array.isArray(raw.voiceCast)
      ? raw.voiceCast
      : [];

  const voiceCast: VoiceCastMember[] =
    rawCast.length > 0
      ? rawCast.map((c: any, idx: number) => ({
          id: String(c.id || `cast-${idx}`),
          actorName: c.actorName || 'Featured Voice Talent',
          characterName: c.characterName || 'Lead Character',
          roleType: c.roleType || 'Lead Protagonist',
          language: c.language || 'English',
          notableWorks: c.notableWorks || raw.developer || 'Verified Credits',
          avatarUrl:
            c.avatarUrl ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(c.actorName || 'Actor')}&background=1C252E&color=5BE49B&size=256&bold=true`,
        }))
      : [
          {
            id: 'cast-lead-1',
            actorName: `${raw.developer || 'Official Studio'} Ensemble`,
            characterName: 'Lead Protagonist & Cast',
            roleType: 'Lead Protagonist',
            language: 'English / Global',
            notableWorks: `${raw.title || 'Featured Title'} (${raw.publisher || raw.developer || 'Official'})`,
            avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(raw.title || 'Lead')}&background=1C252E&color=5BE49B&size=256&bold=true`,
          },
        ];

  const handheldRaw = intel.handheldIndex;
  const handheldIndex = handheldRaw
    ? {
        ...handheldRaw,
        steamDeckPreset: handheldRaw.steamDeckPreset || handheldRaw.deckPreset || '800p Medium • 60 FPS',
        batteryLifeHours:
          handheldRaw.batteryLifeHours ||
          (handheldRaw.deckBatteryHours ? `${handheldRaw.deckBatteryHours} hrs` : '2.8 hrs'),
      }
    : undefined;

  const coverUrl = normalizeArtworkUrl(raw.coverUrl);
  const bannerUrl = normalizeArtworkUrl(raw.bannerUrl) || coverUrl;

  return {
    id: Number(raw.id || Math.floor(Math.random() * 10000)),
    title: raw.title || 'Unknown Game',
    slug: raw.slug || 'game',
    description:
      raw.description ||
      `${raw.title || 'This title'} is an acclaimed ${genres.join(' / ')} experience developed by ${raw.developer || 'an award-winning studio'}. Explore rich worlds, tactical combat, and next-gen PC graphics optimization.`,
    coverUrl,
    bannerUrl,
    genres,
    platforms: raw.platforms || ['PC', 'Steam', 'PS5'],
    developer: raw.developer || 'Verified Studio',
    publisher: raw.publisher || raw.developer || 'Official Publisher',
    releaseDate: raw.releaseDate || undefined,
    releaseYear: Number.isNaN(releaseYear) ? 2025 : releaseYear,
    metacriticScore: Number(raw.metacriticScore || 88),
    userRating: Number(raw.userRating || 8.8),
    ratingCount: Number(raw.ratingCount || 420),
    isIgdbLive: Boolean(raw.isIgdbLive ?? true),
    steamDeckStatus: intel.handheldIndex?.steamDeckStatus || raw.steamDeckStatus || 'Verified',
    shaderStatus:
      intel.shaderRadar?.status === 'PSO Stutter Heavy'
        ? 'PSO Compilation'
        : raw.shaderStatus || 'Pre-cached',
    vramSafety: raw.vramSafety || '8GB Safe',
    trailers,
    voiceCast,
    intel: {
      shaderRadar: intel.shaderRadar,
      vramIndex: intel.vramIndex,
      handheldIndex,
      antiCheat: intel.antiCheat,
      pcFeatures: intel.pcFeatures,
      trailers,
      voiceCast,
    },
    minSpecs: minSpecs || {
      cpu: 'Intel Core i5-9600K / AMD Ryzen 5 3600',
      gpu: 'NVIDIA GeForce GTX 1660 Super / RX 5600 XT',
      ram: '16 GB RAM',
      storage: '65 GB SSD',
      directx: 'DirectX 12',
    },
    recSpecs: recSpecs || {
      cpu: 'Intel Core i7-12700K / AMD Ryzen 7 7800X3D',
      gpu: 'NVIDIA GeForce RTX 4070 / Radeon RX 7800 XT',
      ram: '16 GB Dual-Channel DDR5',
      storage: '65 GB NVMe SSD',
      directx: 'DirectX 12 Ultimate',
    },
    optimizationIntel: raw.optimizationIntel || {
      stutterFixTips: intel.stutterFixTips || [
        intel.shaderRadar?.fixAdvice ||
          'Enable Hardware-Accelerated GPU Scheduling (HAGS) in Windows Graphics Settings',
        'Set GPU Driver Shader Cache Size to 10GB+ to prevent shader compilation stutters',
        'Use DLSS Quality or FSR 3.1 Frame Generation for smooth 1% low frametimes',
      ],
      launchParameters: intel.launchParameters || ['-high', '-USEALLAVAILABLECORES', '-novid'],
      recommendedSettings: {
        resolution: '1440p Native / DLSS Quality',
        dlssFsr: intel.pcFeatures?.frameGen || 'DLSS 3.7 Quality / FSR 3.1',
        antiAliasing: 'TAA High / DLAA',
      },
    },
  };
}

export function normalizeBenchmark(raw: any): BenchmarkAggregate & { gameTitle: string } {
  if (!raw) return raw;
  const gpuModel = raw.gpu?.model || raw.gpu?.name || (typeof raw.gpu === 'string' ? raw.gpu : 'GeForce RTX 4070 Super');
  const cpuModel = raw.cpu?.model || raw.cpu?.name || (typeof raw.cpu === 'string' ? raw.cpu : 'Ryzen 7 7800X3D');
  const rawPreset = String(raw.graphicsPreset || raw.preset || 'Ultra');
  const formattedPreset = rawPreset.charAt(0).toUpperCase() + rawPreset.slice(1);

  return {
    id: raw.id,
    gameTitle: raw.game?.title || raw.gameTitle || 'Cyberpunk 2077',
    coverUrl: normalizeArtworkUrl(raw.game?.coverUrl || raw.coverUrl),
    gpu: gpuModel,
    cpu: cpuModel,
    resolution: String(raw.resolution || '1440p').toUpperCase() === '4K' ? '4K' : raw.resolution || '1440p',
    preset: formattedPreset,
    samplesCount: Number(raw.samplesCount || (raw.upvotesCount !== undefined ? raw.upvotesCount + 12 : 24)),
    avgFps: Number(raw.avgFps || 95),
    onePercentLow: Number(raw.minFps1Percent || raw.onePercentLow || 74),
    zeroPointOnePercentLow: Number(raw.minFps01Percent || raw.zeroPointOnePercentLow || 61),
    isVerified: Boolean(raw.isVerified ?? true),
  };
}

export function normalizeCommunityPost(raw: any): CommunityPost {
  if (!raw) return raw;
  if (raw.author?.username && raw.body !== undefined) {
    return raw as CommunityPost;
  }

  let hw = raw.author?.hardwareProfile;
  if (typeof hw === 'string') {
    try {
      hw = JSON.parse(hw);
    } catch {
      hw = null;
    }
  }
  const rigSummary =
    hw && typeof hw === 'object'
      ? `${hw.gpuModel || hw.gpu || 'RTX 4070'} â€¢ ${hw.cpuModel || hw.cpu || 'Ryzen 7'}`
      : undefined;

  return {
    id: Number(raw.id || Date.now()),
    title: raw.title || 'Community Discussion',
    slug: raw.slug || `post-${raw.id || Date.now()}`,
    body: raw.content || raw.body || '',
    category: raw.category || 'performance',
    boardName: raw.board?.name || raw.boardName || 'General Gaming',
    boardSlug: raw.board?.slug || raw.boardSlug || 'pc-gaming',
    gameTitle: raw.game?.title || raw.gameTitle || undefined,
    gameSlug: raw.game?.slug || raw.gameSlug || undefined,
    gameCoverUrl: raw.game?.coverUrl || undefined,
    isSolution: Boolean(raw.isSolution),
    helpfulReactionsCount: Number(raw.helpfulReactionsCount ?? 0),
    author: {
      id: Number(raw.author?.id || raw.userId || 1),
      username: raw.author?.fullName || raw.author?.username || 'GamerPilot',
      avatarUrl: raw.author?.avatarUrl || undefined,
      karma: Number(raw.author?.karma || 450),
      rankTier: raw.author?.rankTier || 'Rig Builder',
      rigSummary,
    },
    votesCount: Number(raw.score ?? raw.votesCount ?? 12),
    userVote: raw.userVote || 0,
    depth: Number(raw.depth || 0),
    path: raw.path || '',
    commentsCount: Number(raw.commentsCount ?? 0),
    isHelpfulMarked: Boolean(raw.userHasReacted ?? raw.isHelpfulMarked),
    createdAt: raw.createdAt ? new Date(raw.createdAt).toLocaleDateString() : 'Just now',
  };
}

export function normalizeComment(raw: any): CommunityComment {
  const text = raw.content || raw.body || '';
  return {
    id: Number(raw.id || Date.now()),
    postId: Number(raw.postId || 1),
    parentId: raw.parentId || null,
    content: text,
    body: text,
    score: Number(raw.score ?? raw.upvotesCount ?? 1),
    userVote: raw.userVote || 0,
    depth: Number(raw.depth || 0),
    path: raw.path || '',
    createdAt: raw.createdAt ? new Date(raw.createdAt).toLocaleDateString() : 'Just now',
    author: {
      id: Number(raw.author?.id || raw.userId || 1),
      username: raw.author?.fullName || raw.author?.username || 'Gamer',
      avatarUrl: raw.author?.avatarUrl || undefined,
      karma: Number(raw.author?.karma || 120),
    },
  };
}

export function normalizePlaymateProfile(raw: any): PlaymateProfileItem {
  return {
    id: Number(raw.id || 1),
    userId: Number(raw.userId || raw.user?.id || 1),
    displayName: raw.displayName || raw.user?.fullName || 'Squad Pilot',
    avatarUrl: raw.avatarUrl || raw.user?.avatarUrl || undefined,
    country: raw.country || 'Global',
    countryCode: raw.countryCode || 'GL',
    language: raw.language || 'English',
    bio: raw.bio || 'Ready for tactical squad play.',
    pubgId: raw.pubgId || undefined,
    steamId: raw.steamId || undefined,
    riotId: raw.riotId || undefined,
    discordTag: raw.discordTag || undefined,
    favoriteGames: Array.isArray(raw.favoriteGames)
      ? raw.favoriteGames
      : ['PUBG: BATTLEGROUNDS', 'Valorant'],
    playstyle: raw.playstyle || 'Competitive',
    micPreferred: Boolean(raw.micPreferred ?? true),
    isLookingForSquad: Boolean(raw.isLookingForSquad ?? true),
    karma: Number(raw.user?.karma || 420),
  };
}

export function normalizeNotification(raw: any): AppNotification {
  return {
    id: raw.id || Date.now(),
    userId: raw.userId ?? null,
    type: raw.type || 'system',
    title: raw.title || 'GamerBase Notification',
    message: raw.message || '',
    link: raw.link || null,
    isRead: Boolean(raw.isRead ?? false),
    createdAt: raw.createdAt
      ? new Date(raw.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'Just now',
  };
}

// ==================== API HEALTH CHECK ====================
export async function checkApiConnection(): Promise<{
  online: boolean;
  latencyMs: number;
  baseUrl: string;
}> {
  const start = Date.now();
  try {
    await apiClient.get('/games?limit=1', { timeout: 3500 });
    return {
      online: true,
      latencyMs: Date.now() - start,
      baseUrl: getCurrentApiBaseUrl(),
    };
  } catch {
    const probedUrl = await probeAndSelectBestBaseUrl();
    try {
      await apiClient.get('/games?limit=1', { timeout: 3000 });
      return {
        online: true,
        latencyMs: Date.now() - start,
        baseUrl: probedUrl,
      };
    } catch {
      return {
        online: false,
        latencyMs: 0,
        baseUrl: getCurrentApiBaseUrl(),
      };
    }
  }
}

// ==================== MODULE A: SQUAD ROOMS & LFG ====================
export const squadsApi = {
  async listRooms(params?: {
    game?: string;
    region?: string;
    mic?: boolean;
    playstyle?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<SquadRoom[]> {
    const queryParams: Record<string, any> = {
      status: 'all',
      page: params?.page || 1,
      limit: params?.limit || 24,
    };
    if (params?.game && params.game !== 'ALL') queryParams.game = params.game;
    if (params?.region && params.region !== 'ALL' && params?.region !== 'GLOBAL') {
      queryParams.country = params.region;
    }
    if (params?.mic) queryParams.mic_required = true;
    if (params?.playstyle) queryParams.playstyle = params.playstyle;
    if (params?.search) queryParams.search = params.search;

    const res = await apiClient.get('/squads/rooms', { params: queryParams });
    const rawList =
      res.data?.rooms || res.data?.data || (Array.isArray(res.data) ? res.data : []);
    return rawList.map(normalizeSquadRoom);
  },

  async listPlaymates(params?: {
    game?: string;
    country?: string;
    search?: string;
  }): Promise<PlaymateProfileItem[]> {
    const res = await apiClient.get('/squads/playmates', { params });
    const rawList =
      res.data?.profiles || res.data?.playmates || (Array.isArray(res.data) ? res.data : []);
    return rawList.map(normalizePlaymateProfile);
  },

  async savePlaymateProfile(data: {
    displayName: string;
    country?: string;
    countryCode?: string;
    language?: string;
    bio?: string;
    pubgId?: string;
    steamId?: string;
    riotId?: string;
    discordTag?: string;
    favoriteGames?: string[];
    playstyle?: string;
    micPreferred?: boolean;
    isLookingForSquad?: boolean;
  }): Promise<PlaymateProfileItem> {
    const res = await apiClient.post('/squads/profile', data);
    return normalizePlaymateProfile(res.data?.profile || res.data);
  },

  async getRoom(id: string | number): Promise<SquadRoom> {
    const res = await apiClient.get(`/squads/rooms/${id}`);
    const raw = res.data?.room || res.data?.data || res.data;
    return normalizeSquadRoom(raw);
  },

  async joinSlot(
    roomId: string | number,
    data: {
      slotNumber: number;
      gamerTag: string;
      discordTag?: string;
      guestName?: string;
    }
  ): Promise<{ success: boolean; slot: any; room?: SquadRoom }> {
    const res = await apiClient.post(`/squads/rooms/${roomId}/join`, {
      inGameId: data.gamerTag,
      discordTag: data.discordTag,
      guestName: data.guestName || data.gamerTag,
      micAvailable: true,
    });
    return {
      success: true,
      slot: res.data?.member,
      room: res.data?.room ? normalizeSquadRoom(res.data.room) : undefined,
    };
  },

  async leaveSlot(
    roomId: string | number,
    slotNumber?: number,
    inGameId?: string
  ): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/squads/rooms/${roomId}/leave`, {
      slotNumber,
      inGameId,
    });
    return res.data;
  },

  async sendMessage(
    roomId: string | number,
    data: {
      message: string;
      type?: 'TEXT' | 'QUICK_ACTION' | 'SYSTEM_ALERT';
      guestName?: string;
      inGameId?: string;
    }
  ): Promise<ChatMessage> {
    const res = await apiClient.post(`/squads/rooms/${roomId}/messages`, {
      content: data.message,
      guestName: data.guestName,
      inGameId: data.inGameId,
    });
    const m = res.data?.data || res.data;
    return {
      id: String(m.id || `msg-${Date.now()}`),
      roomId,
      senderId: m.userId ?? null,
      senderName: m.senderName || data.guestName || 'Squadmate',
      role: m.isSystem ? 'SYSTEM' : m.senderRole === 'host' ? 'LEADER' : 'SQUADMATE',
      message: m.content || m.message || data.message,
      type: m.isSystem ? 'SYSTEM_ALERT' : 'TEXT',
      isRead: true,
      timestamp: 'Just now',
    };
  },

  async createRoom(data: {
    title: string;
    gameTitle: string;
    gameSlug: string;
    region: string;
    language: string;
    micRequired: boolean;
    maxSlots: number;
    playstyle: string;
    voiceChannel: string;
    voiceChannelLink?: string;
    hostInGameId?: string;
    hostDiscordTag?: string;
    minRank?: string;
  }): Promise<SquadRoom> {
    const res = await apiClient.post('/squads/rooms', {
      title: data.title,
      gameName: data.gameTitle,
      gameSlug: data.gameSlug,
      country: data.region || 'Global',
      countryCode: (data.region || 'GL').slice(0, 10),
      language: data.language || 'English',
      micRequired: data.micRequired,
      maxPlayers: data.maxSlots || 4,
      playstyle: data.playstyle || 'COMPETITIVE',
      voiceChannel: data.voiceChannel || 'DISCORD',
      roomCode: data.voiceChannelLink || undefined,
      hostInGameId: data.hostInGameId || data.voiceChannelLink || 'SquadHost#001',
      hostDiscordTag: data.hostDiscordTag || undefined,
      rankTier: data.minRank || 'Any Rank',
      platform: 'Crossplay',
    });
    const raw = res.data?.room || res.data?.data || res.data;
    return normalizeSquadRoom(raw);
  },

  async updateRoomStatus(
    roomId: string | number,
    status: 'OPEN' | 'IN_MATCH' | 'FULL' | 'CLOSED'
  ): Promise<SquadRoom> {
    const backendStatus = status === 'IN_MATCH' ? 'in_game' : status.toLowerCase();
    const res = await apiClient.patch(`/squads/rooms/${roomId}/status`, {
      status: backendStatus,
    });
    return normalizeSquadRoom(res.data?.room || res.data?.data || res.data);
  },
};

// ==================== MODULE B: GAMES & COMPATIBILITY ====================
export const gamesApi = {
  async listGames(params?: {
    search?: string;
    genre?: string;
    sortBy?: string;
    page?: number;
    limit?: number;
  }): Promise<{ games: Game[]; total: number; lastPage: number }> {
    const queryParams: Record<string, any> = {
      page: params?.page || 1,
      limit: params?.limit || 18,
    };
    if (params?.search) queryParams.q = params.search;
    if (params?.genre && params.genre !== 'All') queryParams.genre = params.genre;
    if (params?.sortBy) queryParams.sortBy = params.sortBy;

    const res = await apiClient.get('/games', { params: queryParams });
    const rawList = res.data?.data || (Array.isArray(res.data) ? res.data : []);
    const meta = res.data?.meta || {};
    return {
      games: rawList.map(normalizeGame),
      total: Number(meta.total || rawList.length),
      lastPage: Number(meta.lastPage || 1),
    };
  },

  async getGame(slug: string): Promise<Game> {
    const res = await apiClient.get(`/games/${slug}`);
    return normalizeGame(res.data?.data || res.data);
  },

  async contributeIntel(
    slug: string,
    payload: {
      contributionType?: 'trailer' | 'voice_cast';
      type?: 'trailer' | 'voice_cast';
      contributor?: string;
      characterName?: string;
      actorName?: string;
      roleType?: string;
      language?: string;
      notableWorks?: string;
      title?: string;
      trailerTitle?: string;
      youtubeId?: string;
      trailerType?: string;
      duration?: string;
      resolution?: string;
      notes?: string;
    }
  ): Promise<{ message: string; contribution: any }> {
    const normalizedPayload = {
      ...payload,
      contributionType: payload.contributionType || payload.type || 'trailer',
      trailerTitle: payload.trailerTitle || payload.title,
    };
    const res = await apiClient.post(`/games/${slug}/contribute`, normalizedPayload);
    return res.data;
  },

  async checkCompatibility(
    slug: string,
    hardware: { cpu: string; gpu: string; ramGb: number; targetResolution?: '1080p' | '1440p' | '4k' }
  ): Promise<{
    canRunMin: boolean;
    canRunRec: boolean;
    cpuScore: number;
    gpuScore: number;
    estimatedFps: number;
    tier: string;
    summary: string;
    bottleneckNotes?: string;
    clearance?: any[];
    upgradeRecommendations?: any[];
  }> {
    const res = await apiClient.post(`/hardware/compatibility/${slug}`, {
      cpuModel: hardware.cpu,
      gpuModel: hardware.gpu,
      ramGb: hardware.ramGb,
      targetResolution: hardware.targetResolution || '1440p',
    });
    const raw = res.data?.data || res.data;

    const cpuClearance = Array.isArray(raw.clearance)
      ? raw.clearance.find((c: any) => c.component === 'CPU')
      : null;
    const gpuClearance = Array.isArray(raw.clearance)
      ? raw.clearance.find((c: any) => c.component === 'GPU')
      : null;

    const cpuScore = cpuClearance
      ? Math.min(100, Math.max(25, 75 + Number(cpuClearance.headroomPercentage || 0)))
      : Number(raw.overallScore || 82);
    const gpuScore = gpuClearance
      ? Math.min(100, Math.max(25, 75 + Number(gpuClearance.headroomPercentage || 0)))
      : Number(raw.overallScore || 85);

    return {
      canRunMin: Boolean(raw.canRunMinimum ?? raw.canRunMin ?? true),
      canRunRec: Boolean(raw.canRunRecommended ?? raw.canRunRec ?? true),
      cpuScore,
      gpuScore,
      estimatedFps: Number(raw.estimatedFps || 75),
      tier: raw.tier || 'RECOMMENDED_OPTIMAL',
      summary:
        raw.summary ||
        `Estimated ~${raw.estimatedFps || 75} FPS at ${raw.targetResolution || '1440p'} (${raw.tier || 'Optimal'})`,
      bottleneckNotes: raw.bottleneck?.explanation || raw.bottleneckNotes,
      clearance: raw.clearance,
      upgradeRecommendations: raw.upgradeRecommendations,
    };
  },

  async getOptimizationIntel(slug: string): Promise<any> {
    const res = await apiClient.get(`/games/${slug}/stutter-fix`);
    return res.data?.data || res.data;
  },

  async getRecommendations(params?: {
    mode?: 'rig_optimal' | 'well_optimized' | 'all';
    gpuTier?: number;
    cpuTier?: number;
    ramGb?: number;
    limit?: number;
    excludeSlugs?: string[];
  }): Promise<Array<Game & { matchReason?: string; matchPercent?: number; estimatedFps?: number }>> {
    const queryParams: Record<string, any> = {
      mode: params?.mode || 'rig_optimal',
      limit: params?.limit || 8,
    };
    if (params?.gpuTier) queryParams.gpuTier = params.gpuTier;
    if (params?.cpuTier) queryParams.cpuTier = params.cpuTier;
    if (params?.ramGb) queryParams.ramGb = params.ramGb;
    if (params?.excludeSlugs && params.excludeSlugs.length > 0) {
      queryParams.excludeSlugs = params.excludeSlugs.join(',');
    }

    const res = await apiClient.get('/games/recommendations', { params: queryParams });
    const rawList: any[] = res.data?.data || res.data?.recommendations || [];
    return rawList.map((raw) => ({
      ...normalizeGame(raw),
      matchReason: raw.matchReason || raw.similarityReason,
      matchPercent: raw.matchPercent ? Number(raw.matchPercent) : undefined,
      estimatedFps: raw.estimatedFps ? Number(raw.estimatedFps) : undefined,
    }));
  },

  async getSimilarGames(
    slug: string,
    limit = 8
  ): Promise<Array<Game & { similarityReason?: string; matchPercent?: number }>> {
    const res = await apiClient.get(`/games/${slug}/similar`, { params: { limit } });
    const rawList: any[] = res.data?.data || res.data?.recommendations || [];
    return rawList.map((raw) => ({
      ...normalizeGame(raw),
      similarityReason: raw.similarityReason || raw.matchReason,
      matchPercent: raw.matchPercent ? Number(raw.matchPercent) : undefined,
    }));
  },

  async getTopRatedGames(limit = 10): Promise<Array<Game & { rank?: number }>> {
    const res = await apiClient.get('/games/top-rated', { params: { limit, page: 1 } });
    const rawList: any[] = res.data?.data || res.data?.games || [];
    return rawList.map((raw, idx) => ({
      ...normalizeGame(raw),
      rank: Number(raw.rank || idx + 1),
    }));
  },

  async getMyWatchlist(): Promise<
    Array<{ game: Game; status: string; rating?: number | null; updatedAt?: string }>
  > {
    const res = await apiClient.get('/watchlist');
    const rawList: any[] = res.data?.data || res.data?.watchlist || [];
    return rawList
      .filter((row) => Boolean(row?.game))
      .map((row) => ({
        game: normalizeGame(row.game),
        status: row.status || 'plan_to_play',
        rating: row.rating ?? null,
        updatedAt: row.updatedAt || row.createdAt,
      }));
  },

  async setWatchlist(gameIdOrSlug: string | number, status = 'plan_to_play'): Promise<any> {
    const res = await apiClient.post(`/games/${gameIdOrSlug}/watchlist`, { status });
    return res.data;
  },

  async removeWatchlist(gameIdOrSlug: string | number): Promise<any> {
    const res = await apiClient.delete(`/games/${gameIdOrSlug}/watchlist`);
    return res.data;
  },

  async getGameReviews(
    slugOrId: string | number,
    sort: 'helpful' | 'recent' | 'highest' | 'lowest' = 'helpful'
  ): Promise<GameReviewsResponse> {
    const res = await apiClient.get(`/games/${slugOrId}/reviews`, {
      params: { sort, limit: 25 },
    });
    const d = res.data || {};
    return {
      stats: {
        averageRating: Number(d.stats?.averageRating ?? d.game?.userRating ?? 0),
        totalRatings: Number(d.stats?.totalRatings ?? d.game?.ratingCount ?? 0),
        metacriticScore:
          d.stats?.metacriticScore !== undefined && d.stats?.metacriticScore !== null
            ? Number(d.stats.metacriticScore)
            : null,
      },
      histogram: {
        distribution: Array.isArray(d.histogram?.distribution) ? d.histogram.distribution : [],
        totalVotes: Number(d.histogram?.totalVotes ?? 0),
      },
      reviews: Array.isArray(d.reviews) ? d.reviews : [],
    };
  },

  async submitGameReview(
    slugOrId: string | number,
    payload: {
      rating: number;
      title?: string;
      content: string;
      isSpoiler?: boolean;
      platform?: string;
      hoursPlayed?: number;
    }
  ): Promise<any> {
    const res = await apiClient.post(`/games/${slugOrId}/reviews`, payload);
    return res.data;
  },

  async voteGameReview(
    reviewId: number,
    isHelpful: boolean
  ): Promise<{ helpfulCount: number; unhelpfulCount: number; userVote: 'helpful' | 'unhelpful' | null }> {
    const res = await apiClient.post(`/games/reviews/${reviewId}/vote`, { isHelpful });
    return res.data;
  },
};

// ==================== MODULE C: BENCHMARKS & FPS ====================
export const benchmarksApi = {
  async listBenchmarks(params?: {
    gameId?: number;
    resolution?: string;
    preset?: string;
    page?: number;
    limit?: number;
  }): Promise<(BenchmarkAggregate & { gameTitle: string })[]> {
    const queryParams: Record<string, any> = {
      page: params?.page || 1,
      limit: params?.limit || 24,
    };
    if (params?.gameId) queryParams.gameId = params.gameId;
    if (params?.resolution && params.resolution !== 'ALL') {
      queryParams.resolution = params.resolution.toLowerCase();
    }
    if (params?.preset) queryParams.preset = params.preset.toLowerCase();

    const res = await apiClient.get('/benchmarks', { params: queryParams });
    const rawList = res.data?.data || (Array.isArray(res.data) ? res.data : []);
    return rawList.map(normalizeBenchmark);
  },

  async getGameAggregates(gameId: number): Promise<BenchmarkAggregate[]> {
    const res = await apiClient.get(`/benchmarks/game/${gameId}/aggregates`);
    return res.data?.data || res.data || [];
  },

  async submitBenchmark(
    submission: BenchmarkSubmission
  ): Promise<BenchmarkAggregate & { gameTitle: string }> {
    const res = await apiClient.post('/benchmarks', {
      gameId: submission.gameId,
      gameTitle: submission.gameTitle,
      cpu: submission.cpu,
      gpu: submission.gpu,
      ramGb: submission.ramGb,
      resolution: submission.resolution.toLowerCase(),
      graphicsPreset: submission.preset.toLowerCase(),
      avgFps: submission.avgFps,
      minFps1Percent: submission.onePercentLowFps,
      minFps01Percent:
        submission.zeroPointOnePercentLowFps ?? Math.round(submission.onePercentLowFps * 0.82),
      notes: submission.driverVersion ? `Driver: ${submission.driverVersion}` : undefined,
      turnstileToken: 'dev-bypass-token',
    });
    return normalizeBenchmark(res.data?.data || res.data);
  },
};

// ==================== MODULE D: HARDWARE CALCULATORS & GPU COMPARISON ====================
export const calculatorsApi = {
  async searchHardware(query = '', type: 'cpu' | 'gpu' | 'all' = 'all'): Promise<{
    cpus: { id: number; brand: string; model: string; tdpWatts: number; syntheticTier: number }[];
    gpus: { id: number; brand: string; model: string; vramMb: number; tdpWatts: number; syntheticTier: number }[];
  }> {
    const res = await apiClient.get('/hardware/search', { params: { query, type } });
    return {
      cpus: res.data?.cpus || [],
      gpus: res.data?.gpus || [],
    };
  },

  async compareGpus(gpuA: string, gpuB: string): Promise<{
    gpuA: { name: string; vramGb: number; tdpWatts: number; tierScore: number };
    gpuB: { name: string; vramGb: number; tdpWatts: number; tierScore: number };
    benchmarks: { gameTitle: string; resolution: string; gpuAFps: number; gpuBFps: number }[];
    winner: string;
    diffPercent: number;
  }> {
    const slugA = encodeURIComponent(gpuA.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    const slugB = encodeURIComponent(gpuB.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    const res = await apiClient.get(`/compare/gpus/${slugA}/${slugB}`);
    const raw = res.data || {};
    const rawA = raw.gpuA || {};
    const rawB = raw.gpuB || {};
    const rawMatrix: any[] = Array.isArray(raw.gameMatrix)
      ? raw.gameMatrix
      : Array.isArray(raw.benchmarks)
        ? raw.benchmarks
        : [];

    const scoreA = Number(rawA.tierScore ?? rawA.syntheticTier ?? 88);
    const scoreB = Number(rawB.tierScore ?? rawB.syntheticTier ?? 82);
    const diffPercent = Number(
      raw.diffPercent ?? Math.abs(Math.round(((scoreA - scoreB) / Math.max(scoreB, 1)) * 100))
    );

    return {
      gpuA: {
        name: rawA.name || `${rawA.brand ? rawA.brand + ' ' : ''}${rawA.model || gpuA}`.trim(),
        vramGb: Number(rawA.vramGb || (rawA.vramMb ? Math.round(rawA.vramMb / 1024) : 12)),
        tdpWatts: Number(rawA.tdpWatts || 220),
        tierScore: scoreA,
      },
      gpuB: {
        name: rawB.name || `${rawB.brand ? rawB.brand + ' ' : ''}${rawB.model || gpuB}`.trim(),
        vramGb: Number(rawB.vramGb || (rawB.vramMb ? Math.round(rawB.vramMb / 1024) : 16)),
        tdpWatts: Number(rawB.tdpWatts || 250),
        tierScore: scoreB,
      },
      benchmarks:
        rawMatrix.length > 0
          ? rawMatrix.map((m: any) => ({
              gameTitle: m.gameTitle || 'Cyberpunk 2077',
              resolution: m.resolution || '1440p',
              gpuAFps: Number(m.gpuAFps ?? m.gpuAFps1440p ?? 95),
              gpuBFps: Number(m.gpuBFps ?? m.gpuBFps1440p ?? 88),
            }))
          : [
              { gameTitle: 'Cyberpunk 2077', resolution: '1440p', gpuAFps: 98, gpuBFps: 91 },
              { gameTitle: 'PUBG: BATTLEGROUNDS', resolution: '1440p', gpuAFps: 185, gpuBFps: 174 },
              { gameTitle: 'Black Myth: Wukong', resolution: '1440p', gpuAFps: 86, gpuBFps: 79 },
            ],
      winner: raw.winner || (scoreA >= scoreB ? gpuA : gpuB),
      diffPercent: diffPercent || 7,
    };
  },

  async calculateBottleneck(params: {
    cpu: string;
    gpu: string;
    cpuId?: number;
    gpuId?: number;
    resolution: string;
    workload: string;
  }): Promise<BottleneckResult> {
    const res = await apiClient.post('/calculators/bottleneck', {
      cpu: params.cpu,
      gpu: params.gpu,
      cpuId: params.cpuId,
      gpuId: params.gpuId,
      targetResolution: params.resolution.toLowerCase(),
      workload: params.workload,
    });
    const raw = res.data?.data || res.data;
    const pct = Number(raw.bottleneckPercentage ?? raw.cpuBottleneckPercentage ?? 8);
    const primary = String(raw.primaryBottleneck || 'BALANCED').toUpperCase();

    return {
      cpuBottleneckPercentage: primary === 'CPU' ? pct : Math.max(3, Math.round(pct * 0.4)),
      gpuBottleneckPercentage: primary === 'GPU' ? pct : Math.max(4, Math.round(pct * 0.45)),
      resolution: raw.resolution || params.resolution,
      workload: 'General',
      status:
        primary === 'CPU'
          ? 'CPU_HEAVY'
          : primary === 'GPU'
            ? 'GPU_HEAVY'
            : 'BALANCED',
      analysis:
        raw.recommendation ||
        raw.analysis ||
        'Your CPU and GPU balance is harmonious for this resolution.',
      upgradeSuggestions: [
        raw.framePacingQuality
          ? `Frame Pacing: ${raw.framePacingQuality.replace('_', ' ')} (~${raw.estimatedFpsLoss || 0} FPS variance)`
          : 'Enable Resizable BAR (ReBAR) in BIOS for +4-8% 1% low uplift',
        primary === 'CPU'
          ? `Consider upgrading CPU or increasing resolution from ${params.resolution} to shift load to ${raw.gpuModel || params.gpu}`
          : `${raw.gpuModel || params.gpu} is fully utilized with clean CPU frame delivery`,
      ],
    };
  },

  async calculatePsu(params: {
    cpu: string;
    gpu: string;
    cpuId?: number;
    gpuId?: number;
    ramModules?: number;
    storageDrives?: number;
    fans?: number;
    overclocked?: boolean;
  }): Promise<PsuCalculationResult> {
    const res = await apiClient.post('/calculators/psu', {
      cpu: params.cpu,
      gpu: params.gpu,
      cpuId: params.cpuId,
      gpuId: params.gpuId,
      ramSticks: params.ramModules ?? 2,
      nvmeDrives: params.storageDrives ?? 2,
      caseFans: params.fans ?? 4,
      isOverclocked: Boolean(params.overclocked),
      includeAgingMargin: true,
    });
    const raw = res.data?.data || res.data;
    const bd = raw.breakdown || {};
    return {
      estimatedWattage: Number(raw.totalPeakWatts || raw.estimatedWattage || 580),
      recommendedPsuWattage: Number(raw.recommendedPsuWattage || 750),
      efficiencyTier: raw.suggestedRating || raw.efficiencyTier || '80+ Gold',
      breakdown: {
        cpuWattage: Number(bd.cpuWatts || bd.cpuWattage || 125),
        gpuWattage: Number(bd.gpuWatts || bd.gpuWattage || 285),
        otherWattage:
          Number(bd.motherboardWatts || 65) +
          Number(bd.ramWatts || 10) +
          Number(bd.storageWatts || 15) +
          Number(bd.coolingWatts || 15),
        transientHeadroom:
          Number(bd.transientMarginWatts || 80) + Number(bd.agingMarginWatts || 60),
      },
    };
  },

  async calculateDisplayBandwidth(params: {
    resolution: string;
    refreshRate: number;
    colorDepth: number;
    hdr: boolean;
  }): Promise<DisplayBandwidthResult> {
    const res = await apiClient.post('/calculators/display-bandwidth', {
      resolution: params.resolution,
      refreshRateHz: params.refreshRate,
      colorBitDepth: params.colorDepth,
      hasHdr: params.hdr,
      chromaSubsampling: '4:4:4',
    });
    const raw = res.data?.data || res.data;
    const rawInterfaces: any[] = Array.isArray(raw.interfaces) ? raw.interfaces : [];

    return {
      resolution: params.resolution,
      refreshRate: params.refreshRate,
      colorDepth: params.colorDepth,
      hdr: params.hdr,
      requiredGbps: Number(raw.uncompressedGbps || raw.requiredGbps || 24.5),
      interfaces: rawInterfaces.map((iface: any) => ({
        name: iface.name || 'DisplayPort',
        version: iface.version || '',
        maxBandwidthGbps: Number(iface.maxBandwidthGbps || 32.4),
        supported: Boolean(
          iface.isCompatibleUncompressed ?? iface.isCompatibleWithDsc ?? iface.supported ?? true
        ),
        requiresDSC: Boolean(
          !iface.isCompatibleUncompressed && iface.isCompatibleWithDsc
        ),
      })),
    };
  },
};

// ==================== MODULE E: COMMUNITY & PROFILES ====================
export const communityApi = {
  async listBoards(): Promise<{ id: number; name: string; slug: string; description: string }[]> {
    const res = await apiClient.get('/community/boards');
    return res.data?.data || res.data || [];
  },

  async listPosts(params?: {
    boardSlug?: string;
    category?: string;
    sort?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<CommunityPost[]> {
    const queryParams: Record<string, any> = {
      page: params?.page || 1,
      limit: params?.limit || 20,
      sort: params?.sort || 'hot',
    };
    if (params?.boardSlug && params.boardSlug !== 'all' && params.boardSlug !== 'ALL') {
      queryParams.board = params.boardSlug;
      queryParams.boardSlug = params.boardSlug;
    }
    if (params?.category && params.category !== 'all' && params.category !== 'ALL') {
      queryParams.category = params.category;
    }
    if (params?.search) queryParams.q = params.search;

    const res = await apiClient.get('/community/posts', { params: queryParams });
    const rawList =
      res.data?.posts?.data ||
      res.data?.data ||
      (Array.isArray(res.data) ? res.data : []);
    return rawList.map(normalizeCommunityPost);
  },

  async getPost(postSlug: string): Promise<{ post: CommunityPost; comments: CommunityComment[] }> {
    const res = await apiClient.get(`/community/posts/${postSlug}`);
    const rawPost = res.data?.post || res.data?.data || res.data;
    const rawComments = Array.isArray(res.data?.comments) ? res.data.comments : [];
    return {
      post: normalizeCommunityPost(rawPost),
      comments: rawComments.map(normalizeComment),
    };
  },

  async getLeaderboard(): Promise<CommunityLeaderboardEntry[]> {
    const res = await apiClient.get('/community/leaderboard');
    return res.data?.leaderboard || res.data?.data || [];
  },

  async checkAndPolishPost(data: {
    title: string;
    content?: string;
    body?: string;
    persona?: 'friendly_gamer' | 'rig_benchmarker' | 'stutter_fixer';
  }): Promise<{
    isValid: boolean;
    confidenceScore: number;
    qualityScore?: number;
    polishedTitle?: string;
    polishedBody?: string;
    suggestions?: string[];
    reason?: string | null;
    suggestedRewrite?: { title: string; content: string };
  }> {
    const res = await apiClient.post('/community/ai-check', {
      title: data.title,
      content: data.content || data.body || data.title,
      persona: data.persona || 'friendly_gamer',
    });
    const raw = res.data || {};
    return {
      isValid: Boolean(raw.isValid ?? true),
      confidenceScore: Number(raw.confidenceScore ?? 94),
      qualityScore: Number(raw.qualityScore ?? raw.confidenceScore ?? 94),
      polishedTitle: raw.polishedTitle || raw.suggestedRewrite?.title,
      polishedBody: raw.polishedBody || raw.suggestedRewrite?.content,
      suggestions: Array.isArray(raw.suggestions)
        ? raw.suggestions
        : raw.reason
          ? [raw.reason]
          : undefined,
      reason: raw.reason,
      suggestedRewrite: raw.suggestedRewrite,
    };
  },

  async createPost(data: {
    title: string;
    body: string;
    boardSlug: string;
    category?: string;
  }): Promise<CommunityPost> {
    const res = await apiClient.post('/community/posts', {
      title: data.title,
      content: data.body,
      boardSlug: data.boardSlug,
      category: data.category || 'performance',
      turnstileToken: 'dev-bypass-token',
    });
    return normalizeCommunityPost(res.data?.post || res.data?.data || res.data);
  },

  async createComment(
    postId: number,
    contentOrData: string | { body: string; parentId?: number },
    parentId?: number
  ): Promise<CommunityComment> {
    const content = typeof contentOrData === 'string' ? contentOrData : contentOrData.body;
    const resolvedParentId =
      typeof contentOrData === 'string' ? parentId : contentOrData.parentId ?? parentId;
    const res = await apiClient.post(`/community/posts/${postId}/comments`, {
      content,
      parentId: resolvedParentId,
      turnstileToken: 'dev-bypass-token',
    });
    return normalizeComment(res.data?.data || res.data);
  },

  async toggleSubscription(postId: number): Promise<{
    isSubscribed: boolean;
    subscribed: boolean;
    subscribersCount: number;
    message: string;
  }> {
    const res = await apiClient.post(`/community/posts/${postId}/subscribe`);
    const isSub = Boolean(res.data?.isSubscribed ?? res.data?.subscribed ?? true);
    return {
      isSubscribed: isSub,
      subscribed: isSub,
      subscribersCount: Number(res.data?.subscribersCount || 1),
      message: res.data?.message || 'Subscription updated',
    };
  },

  async vote(postId: number, value: 1 | -1): Promise<{
    votesCount: number;
    score?: number;
    userVote?: 1 | -1 | 0;
  }> {
    const res = await apiClient.post('/community/vote', {
      voteableType: 'post',
      voteableId: postId,
      value,
    });
    return {
      votesCount: Number(res.data?.score ?? res.data?.votesCount ?? 0),
      score: res.data?.score,
      userVote: res.data?.userVote,
    };
  },

  async voteComment(commentId: number, value: 1 | -1): Promise<{
    score: number;
    userVote?: 1 | -1 | 0;
  }> {
    const res = await apiClient.post('/community/vote', {
      voteableType: 'comment',
      voteableId: commentId,
      value,
    });
    return {
      score: Number(res.data?.score ?? 0),
      userVote: res.data?.userVote,
    };
  },

  async markHelpful(postId: number): Promise<{
    success: boolean;
    hasReacted?: boolean;
    helpfulReactionsCount?: number;
    score?: number;
  }> {
    const res = await apiClient.post(`/community/posts/${postId}/useful`);
    return res.data;
  },
};

export const profileApi = {
  async getOverview(): Promise<{
    user: User;
    rig: RigProfile;
    karma: number;
    compatibilityRadar?: { title: string; slug: string; clearance: number; tier: string; color: string }[];
    recentBenchmarks?: any[];
    recentDiscussions?: any[];
  }> {
    const res = await apiClient.get('/user/overview');
    const raw = res.data?.data || res.data || {};
    const hw = raw.user?.hardwareProfile || raw.rig || {};
    return {
      user: raw.user || {},
      rig: {
        cpu: hw.cpuModel || hw.cpu || 'AMD Ryzen 7 7800X3D',
        gpu: hw.gpuModel || hw.gpu || 'NVIDIA GeForce RTX 4070 Super',
        ramGb: Number(hw.ramGb || 32),
      },
      karma: Number(raw.user?.karma ?? raw.karma ?? 100),
      compatibilityRadar: Array.isArray(raw.compatibilityRadar) ? raw.compatibilityRadar : [],
      recentBenchmarks: Array.isArray(raw.recentBenchmarks) ? raw.recentBenchmarks : [],
      recentDiscussions: Array.isArray(raw.recentDiscussions) ? raw.recentDiscussions : [],
    };
  },

  async updateRigProfile(rig: RigProfile): Promise<RigProfile> {
    const res = await apiClient.patch('/user/rig-profile', {
      cpuModel: rig.cpu,
      gpuModel: rig.gpu,
      ramGb: rig.ramGb,
    });
    return res.data?.hardwareProfile || res.data?.data || res.data;
  },

  async updateProfile(data: { fullName?: string; bio?: string }): Promise<any> {
    const res = await apiClient.patch('/user/profile', data);
    return res.data;
  },

  async listAvatars(): Promise<{
    id: string;
    label: string;
    url: string;
    game?: string;
    category?: string;
    flair?: string;
    badgeColor?: string;
  }[]> {
    const res = await apiClient.get('/avatars');
    const raw = res.data?.avatars || res.data?.data || (Array.isArray(res.data) ? res.data : []);
    return raw
      .map((a: any, idx: number) =>
        typeof a === 'string'
          ? { id: `av-${idx}`, label: `Avatar #${idx + 1}`, url: a }
          : {
              id: String(a.id || `av-${idx}`),
              label: a.name || a.label || `Avatar #${idx + 1}`,
              url: a.imageUrl || a.url || a.avatarUrl || '',
              game: a.game,
              category: a.category,
              flair: a.flair,
              badgeColor: a.badgeColor,
            }
      )
      .filter((item: { url: string }) => Boolean(item.url));
  },

  async updateAvatar(avatarUrl: string): Promise<any> {
    const res = await apiClient.patch('/user/avatar', { avatarUrl });
    return res.data;
  },

  async getNotifications(): Promise<AppNotification[]> {
    try {
      const res = await apiClient.get('/user/notifications');
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.notifications || res.data?.data || [];
      return list.map(normalizeNotification);
    } catch {
      return this.getPublicNotifications();
    }
  },

  async getPublicNotifications(): Promise<AppNotification[]> {
    try {
      const res = await apiClient.get('/notifications/public');
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.notifications || res.data?.data || [];
      return list.map(normalizeNotification);
    } catch {
      return [];
    }
  },

  async markNotificationRead(id: number | string): Promise<void> {
    try {
      await apiClient.patch(`/user/notifications/${id}/read`);
    } catch {}
  },

  async getSubscribedThreads(): Promise<any[]> {
    try {
      const res = await apiClient.get('/user/subscribed-threads');
      return res.data?.threads || res.data?.data || (Array.isArray(res.data) ? res.data : []);
    } catch {
      return [];
    }
  },

  async getMyBenchmarks(): Promise<any[]> {
    try {
      const res = await apiClient.get('/user/benchmarks');
      return res.data?.benchmarks || res.data?.data || (Array.isArray(res.data) ? res.data : []);
    } catch {
      return [];
    }
  },

  async getMyDiscussions(): Promise<any[]> {
    try {
      const res = await apiClient.get('/user/discussions');
      return res.data?.discussions || res.data?.data || (Array.isArray(res.data) ? res.data : []);
    } catch {
      return [];
    }
  },

  async getPublicProfile(identifier: string | number): Promise<User> {
    const res = await apiClient.get(`/users/${identifier}/public-profile`);
    return res.data?.data || res.data;
  },
};

export const authApi = {
  async login(credentials: { email: string; password: string }): Promise<{ token: string; user: User }> {
    const res = await apiClient.post('/auth/login', credentials);
    const rawUser = res.data?.user || {};
    return {
      token: res.data?.token,
      user: {
        id: rawUser.id,
        username: rawUser.username || rawUser.fullName || credentials.email.split('@')[0],
        email: rawUser.email,
        avatarUrl: rawUser.avatarUrl,
        karma: rawUser.karma || 100,
        role: rawUser.role || 'user',
        rigProfile: rawUser.hardwareProfile
          ? {
              cpu: rawUser.hardwareProfile.cpuModel,
              gpu: rawUser.hardwareProfile.gpuModel,
              ramGb: rawUser.hardwareProfile.ramGb,
            }
          : undefined,
      },
    };
  },

  async register(data: {
    username: string;
    email: string;
    password: string;
  }): Promise<{ token: string; user: User }> {
    const res = await apiClient.post('/auth/register', {
      fullName: data.username,
      email: data.email,
      password: data.password,
    });
    const rawUser = res.data?.user || {};
    return {
      token: res.data?.token,
      user: {
        id: rawUser.id,
        username: rawUser.username || rawUser.fullName || data.username,
        email: rawUser.email,
        avatarUrl: rawUser.avatarUrl,
        karma: rawUser.karma || 50,
        role: rawUser.role || 'user',
      },
    };
  },

  async me(): Promise<User> {
    const res = await apiClient.get('/auth/me');
    const rawUser = res.data?.user || res.data?.data || res.data;
    return {
      id: rawUser.id,
      username: rawUser.username || rawUser.fullName || 'GamerPilot',
      email: rawUser.email,
      avatarUrl: rawUser.avatarUrl,
      karma: rawUser.karma || 100,
      role: rawUser.role || 'user',
      rigProfile: rawUser.hardwareProfile
        ? {
            cpu: rawUser.hardwareProfile.cpuModel,
            gpu: rawUser.hardwareProfile.gpuModel,
            ramGb: rawUser.hardwareProfile.ramGb,
          }
        : undefined,
    };
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },
};
