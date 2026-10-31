import crypto from 'node:crypto'

export interface GameAvatar {
  id: string
  name: string
  game: string
  gameSlug: string
  category: string
  imageUrl: string
  badgeColor: string
  flair: string
}

function gravatar(
  seed: string,
  style: 'robohash' | 'monsterid' | 'retro' | 'wavatar' | 'identicon' = 'robohash'
): string {
  const hash = crypto.createHash('md5').update(seed.trim().toLowerCase()).digest('hex')
  return `https://www.gravatar.com/avatar/${hash}?s=240&d=${style}&r=pg`
}

export const GAME_AVATARS: GameAvatar[] = [
  // Cyberpunk 2077
  {
    id: 'cyberpunk-v',
    name: 'V (Edgerunner)',
    game: 'Cyberpunk 2077',
    gameSlug: 'cyberpunk-2077',
    category: 'Sci-Fi RPG',
    imageUrl: gravatar('cyberpunk-v-edgerunner@gamerbase.co', 'robohash'),
    badgeColor: '#00F0FF',
    flair: 'Night City Legend',
  },
  {
    id: 'cyberpunk-silverhand',
    name: 'Johnny Silverhand',
    game: 'Cyberpunk 2077',
    gameSlug: 'cyberpunk-2077',
    category: 'Sci-Fi RPG',
    imageUrl: gravatar('johnny-silverhand-samurai@gamerbase.co', 'robohash'),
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
    imageUrl: gravatar('elden-tarnished-lord@gamerbase.co', 'monsterid'),
    badgeColor: '#F59E0B',
    flair: 'Elden Lord',
  },
  {
    id: 'elden-ranni',
    name: 'Ranni the Witch',
    game: 'Elden Ring',
    gameSlug: 'elden-ring',
    category: 'Souls / Dark Fantasy',
    imageUrl: gravatar('ranni-the-witch-lunar@gamerbase.co', 'wavatar'),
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
    imageUrl: gravatar('geralt-of-rivia-wolf@gamerbase.co', 'monsterid'),
    badgeColor: '#10B981',
    flair: 'White Wolf',
  },
  {
    id: 'witcher-ciri',
    name: 'Ciri of Cintra',
    game: 'The Witcher 3',
    gameSlug: 'the-witcher-3-wild-hunt',
    category: 'Fantasy RPG',
    imageUrl: gravatar('ciri-elder-blood@gamerbase.co', 'retro'),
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
    imageUrl: gravatar('sun-wukong-destined-one@gamerbase.co', 'monsterid'),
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
    imageUrl: gravatar('jin-sakai-ghost@gamerbase.co', 'retro'),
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
    imageUrl: gravatar('doom-slayer-eternal@gamerbase.co', 'robohash'),
    badgeColor: '#DC2626',
    flair: 'Unchained Predator',
  },
  {
    id: 'half-life-freeman',
    name: 'Gordon Freeman',
    game: 'Half-Life',
    gameSlug: 'half-life',
    category: 'Sci-Fi Classic',
    imageUrl: gravatar('gordon-freeman-black-mesa@gamerbase.co', 'identicon'),
    badgeColor: '#EA580C',
    flair: 'The One Free Man',
  },
  {
    id: 'halo-masterchief',
    name: 'Master Chief (John-117)',
    game: 'Halo Infinite',
    gameSlug: 'halo-infinite',
    category: 'Sci-Fi Shooter',
    imageUrl: gravatar('master-chief-spartan-117@gamerbase.co', 'robohash'),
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
    imageUrl: gravatar('astarion-high-elf@gamerbase.co', 'wavatar'),
    badgeColor: '#EC4899',
    flair: 'Vampire Spawn',
  },
]
