export interface GameAvatar {
  id: string;
  name: string;
  game: string;
  gameSlug: string;
  category: string;
  imageUrl: string;
  badgeColor: string;
  flair: string;
}

export const GAME_AVATARS: GameAvatar[] = [
  // Cyberpunk 2077
  {
    id: 'cyberpunk-v',
    name: 'V (Edgerunner)',
    game: 'Cyberpunk 2077',
    gameSlug: 'cyberpunk-2077',
    category: 'Sci-Fi RPG',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150',
    badgeColor: '#00F0FF',
    flair: 'Night City Legend',
  },
  {
    id: 'cyberpunk-silverhand',
    name: 'Johnny Silverhand',
    game: 'Cyberpunk 2077',
    gameSlug: 'cyberpunk-2077',
    category: 'Sci-Fi RPG',
    imageUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150',
    badgeColor: '#EF4444',
    flair: 'Samurai Rockerboy',
  },
  // Elden Ring
  {
    id: 'elden-tarnished',
    name: 'The Tarnished',
    game: 'Elden Ring',
    gameSlug: 'elden-ring',
    category: 'Souls / Dark Fantasy',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=150',
    badgeColor: '#F59E0B',
    flair: 'Elden Lord',
  },
  {
    id: 'elden-ranni',
    name: 'Ranni the Witch',
    game: 'Elden Ring',
    gameSlug: 'elden-ring',
    category: 'Souls / Dark Fantasy',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150',
    badgeColor: '#60A5FA',
    flair: 'Lunar Princess',
  },
  // The Witcher 3
  {
    id: 'witcher-geralt',
    name: 'Geralt of Rivia',
    game: 'The Witcher 3',
    gameSlug: 'the-witcher-3-wild-hunt',
    category: 'Fantasy RPG',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    badgeColor: '#10B981',
    flair: 'White Wolf',
  },
  {
    id: 'witcher-ciri',
    name: 'Ciri of Cintra',
    game: 'The Witcher 3',
    gameSlug: 'the-witcher-3-wild-hunt',
    category: 'Fantasy RPG',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    badgeColor: '#A855F7',
    flair: 'Lady of Space & Time',
  },
  // Black Myth: Wukong
  {
    id: 'wukong-destined',
    name: 'The Destined One',
    game: 'Black Myth: Wukong',
    gameSlug: 'black-myth-wukong',
    category: 'Action Souls',
    imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    badgeColor: '#F97316',
    flair: 'Great Sage Equal to Heaven',
  },
  // Ghost of Tsushima
  {
    id: 'tsushima-jin',
    name: 'Jin Sakai',
    game: 'Ghost of Tsushima',
    gameSlug: 'ghost-of-tsushima',
    category: 'Open World Action',
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    badgeColor: '#E11D48',
    flair: 'The Ghost',
  },
  // Doom & Sci-Fi
  {
    id: 'doom-slayer',
    name: 'Doom Slayer',
    game: 'DOOM Eternal',
    gameSlug: 'doom-eternal',
    category: 'FPS Arena',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=150',
    badgeColor: '#DC2626',
    flair: 'Unchained Predator',
  },
  {
    id: 'half-life-freeman',
    name: 'Gordon Freeman',
    game: 'Half-Life',
    gameSlug: 'half-life',
    category: 'Sci-Fi Classic',
    imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=150',
    badgeColor: '#EA580C',
    flair: 'The One Free Man',
  },
  {
    id: 'halo-masterchief',
    name: 'Master Chief (John-117)',
    game: 'Halo Infinite',
    gameSlug: 'halo-infinite',
    category: 'Sci-Fi Shooter',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
    badgeColor: '#16A34A',
    flair: 'SPARTAN-117',
  },
  // Baldur's Gate 3
  {
    id: 'bg3-astarion',
    name: 'Astarion',
    game: "Baldur's Gate 3",
    gameSlug: 'baldurs-gate-3',
    category: 'Tactical RPG',
    imageUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    badgeColor: '#EC4899',
    flair: 'Vampire Spawn',
  },
];

export function getAvatarByUrl(url?: string | null): GameAvatar | undefined {
  if (!url) return undefined;
  return GAME_AVATARS.find((a) => a.imageUrl === url);
}
