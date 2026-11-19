// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
  ADMIN: '/admin',
};

// ----------------------------------------------------------------------

export const paths = {
  home: '/',

  // GamerBase Platform Routes
  games: {
    root: '/games',
    topRated: '/games/top-rated',
    details: (slug) => `/games/${slug}`,
  },
  canIRunIt: '/can-i-run-it',
  benchmarks: '/benchmarks',
  drmTracker: '/drm-tracker',
  cracks: '/drm-tracker',
  privacy: '/privacy-policy',
  terms: '/terms',
  squads: {
    root: '/squads',
    room: (id) => `/squads/${id}`,
  },
  community: {
    root: '/community',
    post: (board, slug) => `/community/${board}/${slug}`,
  },
  calculators: '/calculators',

  about: '/about-us',
  contact: '/contact-us',
  faqs: '/faqs',
  page403: '/error/403',
  page404: '/error/404',
  page500: '/error/500',

  // AUTH
  auth: {
    signIn: `${ROOTS.AUTH}/sign-in`,
    signUp: `${ROOTS.AUTH}/sign-up`,
    jwt: {
      signIn: `${ROOTS.AUTH}/sign-in`,
      signUp: `${ROOTS.AUTH}/sign-up`,
    },
    amplify: {
      signIn: `${ROOTS.AUTH}/sign-in`,
      signUp: `${ROOTS.AUTH}/sign-up`,
    },
    auth0: {
      signIn: `${ROOTS.AUTH}/sign-in`,
    },
    firebase: {
      signIn: `${ROOTS.AUTH}/sign-in`,
      signUp: `${ROOTS.AUTH}/sign-up`,
    },
    supabase: {
      signIn: `${ROOTS.AUTH}/sign-in`,
      signUp: `${ROOTS.AUTH}/sign-up`,
      updatePassword: `${ROOTS.AUTH}/sign-in`,
    },
  },

  // GAMERBASE ADMIN COMMAND CENTER (Separate Dedicated Panel)
  admin: {
    root: ROOTS.ADMIN,
    games: `${ROOTS.ADMIN}/games`,
    benchmarks: `${ROOTS.ADMIN}/benchmarks`,
    cracks: `${ROOTS.ADMIN}/cracks`,
    squads: `${ROOTS.ADMIN}/squads`,
    users: `${ROOTS.ADMIN}/users`,
    threads: `${ROOTS.ADMIN}/threads`,
    ads: `${ROOTS.ADMIN}/ads`,
    aiScraper: `${ROOTS.ADMIN}/ai-scraper`,
    // Communication
    notifications: `${ROOTS.ADMIN}/notifications`,
    emails: `${ROOTS.ADMIN}/emails`,
    options: `${ROOTS.ADMIN}/options`,
    // System & Operations
    seo: `${ROOTS.ADMIN}/seo`,
    backup: `${ROOTS.ADMIN}/backup`,
    auditLogs: `${ROOTS.ADMIN}/audit-logs`,
    logs: `${ROOTS.ADMIN}/audit-logs`,
  },

  // GAMERBASE USER DASHBOARD (Personal Gaming Rig Intelligence)
  dashboard: {
    root: ROOTS.DASHBOARD,
    watchlist: `${ROOTS.DASHBOARD}/watchlist`,
    benchmarks: `${ROOTS.DASHBOARD}/benchmarks`,
    discussions: `${ROOTS.DASHBOARD}/discussions`,
    rig: `${ROOTS.DASHBOARD}/rig`,
    notifications: `${ROOTS.DASHBOARD}/notifications`,
    settings: `${ROOTS.DASHBOARD}/settings`,
    // Backward compatibility aliases
    userPortal: {
      root: ROOTS.DASHBOARD,
      watchlist: `${ROOTS.DASHBOARD}/watchlist`,
      benchmarks: `${ROOTS.DASHBOARD}/benchmarks`,
      discussions: `${ROOTS.DASHBOARD}/discussions`,
      notifications: `${ROOTS.DASHBOARD}/notifications`,
      rig: `${ROOTS.DASHBOARD}/rig`,
      settings: `${ROOTS.DASHBOARD}/settings`,
    },
    admin: {
      root: ROOTS.ADMIN,
      games: `${ROOTS.ADMIN}/games`,
      benchmarks: `${ROOTS.ADMIN}/benchmarks`,
      cracks: `${ROOTS.ADMIN}/cracks`,
      squads: `${ROOTS.ADMIN}/squads`,
      users: `${ROOTS.ADMIN}/users`,
      threads: `${ROOTS.ADMIN}/threads`,
      ads: `${ROOTS.ADMIN}/ads`,
      aiScraper: `${ROOTS.ADMIN}/ai-scraper`,
      notifications: `${ROOTS.ADMIN}/notifications`,
      options: `${ROOTS.ADMIN}/options`,
      emails: `${ROOTS.ADMIN}/emails`,
      seo: `${ROOTS.ADMIN}/seo`,
      backup: `${ROOTS.ADMIN}/backup`,
      auditLogs: `${ROOTS.ADMIN}/audit-logs`,
      logs: `${ROOTS.ADMIN}/audit-logs`,
    },
  },
};
