// GamerBase Theme & Design System
// Mirrors Web App MUI / Material Design 3 Palette (frontend/theme/core/colors.json & palette.js)

export const THEME = {
  colors: {
    // Web Material UI Dark Grey Scale (grey[900], grey[800], neutral)
    background: '#141A21', // grey[900]
    backgroundCard: '#1C252E', // grey[800]
    backgroundElevated: '#222B36', // dark neutral
    backgroundSubtle: '#182029',
    border: 'rgba(145, 158, 171, 0.20)', // web palette divider
    borderHighlight: '#00A76F',

    // Signature Emerald Primary Palette from Web App
    primaryLighter: '#C8FAD6',
    primaryLight: '#5BE49B',
    primary: '#00A76F',
    primaryDark: '#007867',
    primaryDarker: '#004B50',
    primaryMuted: 'rgba(0, 167, 111, 0.16)',

    // Backward-compatible alias mapped to web primary
    cyan: '#00A76F',
    cyanMuted: 'rgba(0, 167, 111, 0.16)',

    // Secondary Emerald Accent
    secondary: '#007867',
    secondaryMuted: 'rgba(0, 167, 111, 0.16)',
    purple: '#007867',
    purpleMuted: 'rgba(0, 167, 111, 0.16)',

    info: '#00B8D9',
    infoMuted: 'rgba(0, 184, 217, 0.16)',

    emerald: '#22C55E',
    emeraldMuted: 'rgba(34, 197, 94, 0.16)',

    amber: '#FFAB00',
    amberMuted: 'rgba(255, 171, 0, 0.16)',

    crimson: '#FF5630',
    crimsonMuted: 'rgba(255, 86, 48, 0.16)',

    // Text hierarchy matching Web Palette
    text: '#FFFFFF',
    textSecondary: '#919EAB', // grey[500]
    textMuted: '#637381', // grey[600]
    textDark: '#141A21',

    // Statuses
    online: '#22C55E',
    inMatch: '#FFAB00',
    full: '#FF5630',
    voiceDiscord: '#5865F2',
  },

  // Gradient configurations for LinearGradient
  gradients: {
    primary: ['#00A76F', '#007867'] as const,
    primaryLight: ['#5BE49B', '#00A76F'] as const,
    primaryDark: ['#007867', '#004B50'] as const,
    greenGlow: ['rgba(0, 167, 111, 0.22)', 'rgba(0, 120, 103, 0.04)'] as const,
    heroGreen: ['#00A76F', '#004B50'] as const,
    cardSurface: ['#1C252E', '#182029'] as const,
    storyRing: ['#5BE49B', '#00A76F', '#007867'] as const,
  },

  // Material Design 3 Elevation & Shadows
  shadows: {
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.28,
      shadowRadius: 10,
      elevation: 4,
    },
    greenGlow: {
      shadowColor: '#00A76F',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 14,
      elevation: 8,
    },
    dialog: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.45,
      shadowRadius: 24,
      elevation: 12,
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
  },

  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },

  typography: {
    fontFamily: {
      regular: 'System',
      bold: 'System',
    },
  },
};

export const POPULAR_GAMES = [
  { id: 1, title: 'PUBG: BATTLEGROUNDS', slug: 'pubg-battlegrounds', tag: 'BR' },
  { id: 2, title: 'Valorant', slug: 'valorant', tag: 'FPS' },
  { id: 3, title: 'Counter-Strike 2', slug: 'cs2', tag: 'FPS' },
  { id: 4, title: 'Apex Legends', slug: 'apex-legends', tag: 'BR' },
  { id: 5, title: 'Call of Duty: Warzone', slug: 'cod-warzone', tag: 'BR' },
  { id: 6, title: 'Rainbow Six Siege', slug: 'r6-siege', tag: 'TACTICAL' },
  { id: 7, title: 'Overwatch 2', slug: 'overwatch-2', tag: 'HERO_FPS' },
  { id: 8, title: 'Helldivers 2', slug: 'helldivers-2', tag: 'COOP' },
  { id: 9, title: 'Cyberpunk 2077', slug: 'cyberpunk-2077', tag: 'RPG' },
  { id: 10, title: 'Black Myth: Wukong', slug: 'black-myth-wukong', tag: 'ACTION' },
];

export const REGIONS: { code: string; label: string; flag: string }[] = [
  { code: 'GLOBAL', label: 'All Regions', flag: '🌐' },
  { code: 'NA', label: 'North America', flag: '🇺🇸' },
  { code: 'EU', label: 'Europe', flag: '🇪🇺' },
  { code: 'ASIA', label: 'Asia', flag: '🇯🇵' },
  { code: 'SA', label: 'South America', flag: '🇧🇷' },
  { code: 'OCE', label: 'Oceania', flag: '🇦🇺' },
  { code: 'ME', label: 'Middle East', flag: '🇦🇪' },
];
