// GamerBase Mobile TypeScript Definitions
// Strict Compliance: No piracy, crack or DRM references.

export type Region = 'GLOBAL' | 'NA' | 'EU' | 'ASIA' | 'SA' | 'OCE' | 'ME' | 'AF';

export type VoiceChannelType = 'DISCORD' | 'INGAME' | 'NONE';

export type Playstyle = 'CASUAL' | 'COMPETITIVE' | 'RANKED_PUSH' | 'CHILL_GRIND' | 'COOP';

export interface User {
  id: number;
  username: string;
  email?: string;
  avatarUrl?: string;
  karma?: number;
  bio?: string;
  role?: string;
  connectedAccounts?: {
    steam?: string;
    riot?: string;
    discord?: string;
    epic?: string;
    psn?: string;
    xbox?: string;
  };
  rigProfile?: RigProfile;
}

export interface RigProfile {
  cpu?: string;
  gpu?: string;
  ramGb?: number;
  storageType?: string;
  displayResolution?: string;
  refreshRateHz?: number;
}

export interface SquadSlot {
  slotNumber: number;
  isFilled: boolean;
  userId?: number | null;
  guestName?: string | null;
  gamerTag?: string | null;
  discordTag?: string | null;
  role: 'LEADER' | 'SQUADMATE';
  isReady?: boolean;
  joinedAt?: string;
}

export interface SquadRoom {
  id: string | number;
  title: string;
  gameTitle: string;
  gameSlug: string;
  gameCoverUrl?: string;
  region: Region;
  language: string;
  micRequired: boolean;
  minRank?: string;
  maxSlots: number;
  playstyle: Playstyle;
  voiceChannel: VoiceChannelType;
  voiceChannelLink?: string;
  status: 'OPEN' | 'IN_MATCH' | 'FULL' | 'CLOSED';
  hostId: number;
  hostUsername: string;
  hostAvatarUrl?: string;
  slots: SquadSlot[];
  messages?: ChatMessage[];
  createdAt: string;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  userReacted?: boolean;
}

export interface ChatMessage {
  id: string;
  roomId: string | number;
  senderId?: number | null;
  senderName: string;
  senderAvatar?: string;
  role: 'LEADER' | 'SQUADMATE' | 'SYSTEM';
  message: string;
  type?: 'TEXT' | 'QUICK_ACTION' | 'SYSTEM_ALERT' | 'VOICE_NOTE' | 'MEDIA';
  voiceDuration?: string;
  mediaUrl?: string;
  reactions?: MessageReaction[];
  isRead?: boolean;
  timestamp: string;
}

export interface CallParticipant {
  id: string | number;
  name: string;
  avatarText: string;
  avatarUrl?: string;
  role: 'LEADER' | 'SQUADMATE';
  isSpeaking: boolean;
  isMuted: boolean;
  isVideoOn: boolean;
  pingMs: number;
}

export interface DirectConversation {
  id: string;
  participantName: string;
  participantAvatarText: string;
  gameStatus: string;
  isOnline: boolean;
  isInCall?: boolean;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount?: number;
}

export interface GameTrailer {
  id: string;
  title: string;
  youtubeId: string;
  type: string;
  duration: string;
  resolution?: string;
  thumbnailUrl?: string;
}

export interface VoiceCastMember {
  id: string;
  actorName: string;
  characterName: string;
  roleType: string;
  language?: string;
  notableWorks?: string;
  avatarUrl?: string;
}

export interface GameIntelProfile {
  shaderRadar?: {
    status: string;
    score: number;
    engine: string;
    details: string;
    fixAdvice: string;
  };
  vramIndex?: {
    vram1080pMb: number;
    vram1440pMb: number;
    vram4kMb: number;
    safety8gb: string;
    pcieImpact: string;
  };
  handheldIndex?: {
    steamDeckStatus: string;
    deckPreset: string;
    steamDeckPreset?: string;
    deckTdpWatts: number;
    deckBatteryHours: number;
    batteryLifeHours?: string;
    rogAllyPreset: string;
  };
  antiCheat?: {
    type: string;
    ringLevel: string;
    linuxProtonStatus: string;
  };
  pcFeatures?: {
    ultrawide: string;
    fovSlider: boolean;
    frameGen: string;
    rayTracing: string;
    hdrSupport: boolean;
  };
  trailers?: GameTrailer[];
  voiceCast?: VoiceCastMember[];
}

export interface Game {
  id: number;
  title: string;
  slug: string;
  description?: string;
  coverUrl?: string;
  bannerUrl?: string;
  genres?: string[];
  platforms?: string[];
  developer?: string;
  publisher?: string;
  releaseDate?: string;
  releaseYear?: number;
  metacriticScore?: number;
  userRating?: number;
  ratingCount?: number;
  isIgdbLive?: boolean;
  steamDeckStatus?: 'Verified' | 'Playable' | 'Unsupported';
  shaderStatus?: 'Pre-cached' | 'PSO Compilation' | 'Smooth';
  vramSafety?: '8GB Safe' | '12GB Rec' | '16GB Ultra';
  minSpecs?: SystemSpecs;
  recSpecs?: SystemSpecs;
  trailers?: GameTrailer[];
  voiceCast?: VoiceCastMember[];
  intel?: GameIntelProfile;
  optimizationIntel?: {
    stutterFixTips?: string[];
    launchParameters?: string[];
    recommendedSettings?: {
      resolution?: string;
      directX?: string;
      antiAliasing?: string;
      dlssFsr?: string;
    };
  };
}

export interface SystemSpecs {
  cpu: string;
  gpu: string;
  ram: string;
  vram?: string;
  storage: string;
  os?: string;
  directx?: string;
}

export interface BenchmarkSubmission {
  gameId: number;
  gameTitle?: string;
  cpu: string;
  gpu: string;
  ramGb: number;
  resolution: '1080p' | '1440p' | '4K';
  preset: 'Low' | 'Medium' | 'High' | 'Ultra';
  avgFps: number;
  onePercentLowFps: number;
  zeroPointOnePercentLowFps?: number;
  dlssEnabled?: boolean;
  fsrEnabled?: boolean;
  driverVersion?: string;
}

export interface BenchmarkAggregate {
  id?: number | string;
  gameTitle?: string;
  coverUrl?: string;
  resolution: string;
  preset: string;
  gpu: string;
  cpu: string;
  samplesCount: number;
  avgFps: number;
  onePercentLow: number;
  zeroPointOnePercentLow?: number;
  isVerified?: boolean;
}

export interface BottleneckResult {
  cpuBottleneckPercentage: number;
  gpuBottleneckPercentage: number;
  resolution: string;
  workload: 'General' | 'CPU_Intensive' | 'GPU_Intensive';
  status: 'BALANCED' | 'CPU_HEAVY' | 'GPU_HEAVY';
  analysis: string;
  upgradeSuggestions: string[];
}

export interface PsuCalculationResult {
  estimatedWattage: number;
  recommendedPsuWattage: number;
  efficiencyTier: '80+ Bronze' | '80+ Gold' | '80+ Platinum';
  breakdown: {
    cpuWattage: number;
    gpuWattage: number;
    otherWattage: number;
    transientHeadroom: number;
  };
}

export interface DisplayBandwidthResult {
  resolution: string;
  refreshRate: number;
  colorDepth: number; // e.g. 8, 10, 12 bit
  hdr: boolean;
  requiredGbps: number;
  interfaces: {
    name: string;
    version: string;
    maxBandwidthGbps: number;
    supported: boolean;
    requiresDSC: boolean; // Display Stream Compression
  }[];
}

export interface CommunityComment {
  id: number;
  postId: number;
  parentId?: number | null;
  content: string;
  body: string;
  score: number;
  userVote?: 1 | -1 | 0;
  depth?: number;
  path?: string;
  createdAt: string;
  author: {
    id: number;
    username: string;
    avatarUrl?: string;
    karma?: number;
  };
}

export interface CommunityLeaderboardEntry {
  rank: number;
  id: number;
  username: string;
  avatarUrl?: string;
  karma: number;
  benchmarkCount: number;
  postCount: number;
  contributorScore: number;
  rankTier: string;
  isVerifiedBenchmarker: boolean;
}

export interface CommunityPost {
  id: number;
  title: string;
  slug: string;
  body: string;
  category?: string;
  boardName: string;
  boardSlug?: string;
  gameTitle?: string;
  gameSlug?: string;
  gameCoverUrl?: string;
  isSolution?: boolean;
  helpfulReactionsCount?: number;
  author: {
    id: number;
    username: string;
    avatarUrl?: string;
    karma?: number;
    rankTier?: string;
    rigSummary?: string;
  };
  votesCount: number;
  userVote?: 1 | -1 | 0;
  depth?: number;
  path?: string;
  commentsCount: number;
  comments?: CommunityComment[];
  isHelpfulMarked?: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: number | string;
  userId?: number | null;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface BenchmarkReport {
  id: number;
  gameId?: number;
  gameTitle: string;
  gpuName: string;
  cpuName: string;
  ramGb?: number;
  resolution: string;
  preset: string;
  avgFps: number;
  onePercentLowFps?: number;
  notes?: string;
  createdAt: string;
}

export interface PresetAvatar {
  id: string;
  label: string;
  url: string;
  game?: string;
  category?: string;
  flair?: string;
  badgeColor?: string;
}

export interface GameReviewUser {
  id: number;
  fullName?: string;
  username?: string;
  avatarUrl?: string;
  karma?: number;
}

export interface GameReviewItem {
  id: number;
  userId: number;
  gameId: number;
  rating: number;
  title?: string | null;
  content: string;
  isSpoiler?: boolean;
  platform?: string | null;
  hoursPlayed?: number | null;
  helpfulCount: number;
  unhelpfulCount: number;
  userVote?: 'helpful' | 'unhelpful' | null;
  createdAt: string;
  updatedAt?: string;
  user?: GameReviewUser;
}

export interface GameReviewsResponse {
  stats: {
    averageRating: number;
    totalRatings: number;
    metacriticScore: number | null;
  };
  histogram: {
    distribution: Array<{ star: number; count: number; percentage: number }>;
    totalVotes: number;
  };
  reviews: GameReviewItem[];
}

export interface UserPortalOverview {
  user: User;
  rig: RigProfile;
  karma: number;
  compatibilityRadar?: Array<{
    title: string;
    slug: string;
    clearance: number;
    tier: string;
    color: string;
  }>;
  recentBenchmarks?: any[];
  recentDiscussions?: any[];
}
