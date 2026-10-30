/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| Gaming Intelligence Platform API Routes
|
*/

import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const GamesController = () => import('#controllers/games_controller')
const HardwareController = () => import('#controllers/hardware_controller')
const BenchmarksController = () => import('#controllers/benchmarks_controller')
const CommunityController = () => import('#controllers/community_controller')
const CalculatorsController = () => import('#controllers/calculators_controller')
const AdminController = () => import('#controllers/admin_controller')
const UserPortalController = () => import('#controllers/user_portal_controller')
const CrackSubmissionsController = () => import('#controllers/crack_submissions_controller')
const TelemetrySeoController = () => import('#controllers/telemetry_seo_controller')
const ProfileController = () => import('#controllers/profile_controller')

router.get('/', () => {
  return {
    platform: 'GamerBase Gaming Intelligence API',
    version: '1.0.0',
    status: 'ONLINE',
  }
})

router
  .group(() => {
    // ---------------- AUTH ROUTES ----------------
    router
      .group(() => {
        router.post('register', [AuthController, 'register'])
        router.post('login', [AuthController, 'login'])
        router.get('me', [AuthController, 'me']).use(middleware.auth())
        router.post('hardware-profile', [AuthController, 'updateHardwareProfile']).use(middleware.auth())
        router.post('logout', [AuthController, 'logout']).use(middleware.auth())
      })
      .prefix('auth')

    // ---------------- PUBLIC GAMER PROFILES & PLATFORM STATS ----------------
    router.get('users/:identifier/public-profile', [ProfileController, 'showPublic']).as('users.public_profile')
    router.get('platform-stats', [ProfileController, 'platformStats']).as('platform.stats')

    // ---------------- GAMES & SPECS ROUTES ----------------
    router
      .group(() => {
        router.get('/', [GamesController, 'index'])
        router.get('featured', [GamesController, 'featured'])
        router.get('cracked', [GamesController, 'crackedGames'])
        router.get(':slug', [GamesController, 'show'])
      })
      .prefix('games')

    // ---------------- DRM & CRACKS TRACKER PUBLIC ROUTE ----------------
    router.get('cracks', [AdminController, 'listCracks']).as('public.cracks.list')

    // ---------------- PLATFORM & DROPDOWN OPTIONS PUBLIC ROUTE ----------------
    router.get('dropdown-options', [AdminController, 'getPublicDropdownOptions']).as('public.dropdown_options')

    // ---------------- IGDB INTEGRATION ROUTES ----------------
    router
      .group(() => {
        router.get('search', [GamesController, 'searchIgdb'])
        router.get('popular', [GamesController, 'popularIgdb'])
        router.post('sync/:igdbId', [GamesController, 'syncIgdb'])
      })
      .prefix('igdb')

    // ---------------- HARDWARE & COMPATIBILITY ----------------
    router
      .group(() => {
        router.get('search', [HardwareController, 'search'])
        router.post('probe-match', [HardwareController, 'probeMatch'])
        router.post('compatibility/:slug', [HardwareController, 'evaluateCompatibility'])
      })
      .prefix('hardware')

    // ---------------- CROWDSOURCED BENCHMARKS ----------------
    router
      .group(() => {
        router.get('/', [BenchmarksController, 'index'])
        router.get('game/:gameId/aggregates', [BenchmarksController, 'gameAggregates'])
        router
          .post('/', [BenchmarksController, 'store'])
          .use(middleware.rateLimit({ maxRequests: 10, windowSeconds: 60 }))
          .use(middleware.turnstile())
      })
      .prefix('benchmarks')

    // ---------------- PROGRAMMATIC SEO TELEMETRY & COMPARISONS ----------------
    router.get('telemetry/:gameSlug/:gpuSlug', [TelemetrySeoController, 'getGameGpuTelemetry']).as('telemetry.game_gpu')
    router.get('compare/gpus/:gpuA/:gpuB', [TelemetrySeoController, 'compareGpus']).as('telemetry.compare_gpus')
    router.get('games/:slug/stutter-fix', [TelemetrySeoController, 'getStutterFixData']).as('telemetry.stutter_fix')

    // ---------------- UGC COMMUNITY BOARDS & THREADS ----------------
    router
      .group(() => {
        router.get('boards', [CommunityController, 'boards'])
        router.get('discussions/latest', [CommunityController, 'latestDiscussions'])
        router.get('leaderboard', [CommunityController, 'topContributors'])
        router.get('games/:gameSlug/discussions', [CommunityController, 'gameDiscussions'])
        router
          .post('games/:gameSlug/discussions', [CommunityController, 'storeGameDiscussion'])
          .use(middleware.auth())
        router
          .post('posts/:postId/useful', [CommunityController, 'reactHelpful'])
          .use(middleware.auth())
        router.get('boards/:boardSlug/posts', [CommunityController, 'boardPosts'])
        router.get('posts', [CommunityController, 'feed'])
        router.get('posts/:postSlug', [CommunityController, 'postDetail'])
        router
          .post('posts', [CommunityController, 'storePost'])
          .use(middleware.auth())
          .use(middleware.turnstile())
        router
          .post('posts/:postId/comments', [CommunityController, 'storeComment'])
          .use(middleware.auth())
          .use(middleware.turnstile())
        router
          .post('vote', [CommunityController, 'vote'])
          .use(middleware.auth())
          .use(middleware.rateLimit({ maxRequests: 60, windowSeconds: 60 }))
      })
      .prefix('community')

    // ---------------- MULTI-TOOL CALCULATORS ----------------
    router
      .group(() => {
        router.post('bottleneck', [CalculatorsController, 'bottleneck'])
        router.post('psu', [CalculatorsController, 'psu'])
        router.post('display-bandwidth', [CalculatorsController, 'displayBandwidth'])
      })
      .prefix('calculators')

    // ---------------- USER PORTAL & RIG HUD ----------------
    router
      .group(() => {
        router.get('overview', [UserPortalController, 'getOverview'])
        router.get('benchmarks', [UserPortalController, 'getBenchmarks'])
        router.get('discussions', [UserPortalController, 'getDiscussions'])
        router.get('notifications', [UserPortalController, 'getNotifications'])
        router.patch('notifications/:id/read', [UserPortalController, 'markNotificationRead'])
        router.patch('rig-profile', [UserPortalController, 'updateRigProfile'])
        router.patch('avatar', [UserPortalController, 'updateAvatar']).as('user.avatar.update')

        // Crack Submissions & Peer Validation for authenticated users
        router.get('crack-submissions', [CrackSubmissionsController, 'index']).as('user.crack_submissions.index')
        router.post('crack-submissions', [CrackSubmissionsController, 'store']).as('user.crack_submissions.store')
        router.post('crack-submissions/:id/vote', [CrackSubmissionsController, 'vote']).as('user.crack_submissions.vote')
      })
      .prefix('user')
      .use(middleware.auth())

    // Public / semi-public view of crack submissions for non-logged-in callers
    router.get('crack-submissions/public', [CrackSubmissionsController, 'index']).as('public.crack_submissions.index')
    router.get('avatars', [UserPortalController, 'listAvatars']).as('public.avatars.list')

    // ---------------- ADMIN PANEL & ACCESS CONTROL ----------------
    router
      .group(() => {
        router.get('stats', [AdminController, 'getStats'])
        router.get('audit-logs', [AdminController, 'listAuditLogs'])
        router.get('users', [AdminController, 'listUsers']).use(middleware.role(['admin']))
        router.patch('users/:id/role', [AdminController, 'updateUserRole']).use(middleware.role(['admin']))
        router.get('games', [AdminController, 'listGames'])
        router.post('games/sync-igdb', [AdminController, 'syncIgdb'])
        router.get('benchmarks', [AdminController, 'listBenchmarks'])
        router.patch('benchmarks/:id/verify', [AdminController, 'verifyBenchmark']).use(middleware.role(['admin', 'moderator']))
        router.get('cracks', [AdminController, 'listCracks']).as('admin.cracks.list')
        router.post('cracks', [AdminController, 'upsertCrack']).use(middleware.role(['admin', 'moderator']))
        router.patch('crack-submissions/:id/moderate', [CrackSubmissionsController, 'moderate']).as('admin.crack_submissions.moderate').use(middleware.role(['admin', 'moderator']))
        router.get('notifications', [AdminController, 'listNotifications'])
        router.post('notifications', [AdminController, 'createNotification']).use(middleware.role(['admin']))
        router.delete('notifications/:id', [AdminController, 'deleteNotification']).use(middleware.role(['admin']))

        // Dropdown & Platform Options Management
        router.get('dropdown-options', [AdminController, 'listDropdownOptions'])
        router.post('dropdown-options', [AdminController, 'createDropdownOption']).use(middleware.role(['admin', 'moderator']))
        router.delete('dropdown-options/:id', [AdminController, 'deleteDropdownOption']).use(middleware.role(['admin', 'moderator']))

        // Gaming Community Threads & Boards Management
        router.get('threads', [AdminController, 'listThreads'])
        router.post('threads', [AdminController, 'createThread']).use(middleware.role(['admin', 'moderator']))
        router.put('threads/:id', [AdminController, 'updateThread']).use(middleware.role(['admin', 'moderator']))
        router.delete('threads/:id', [AdminController, 'deleteThread']).use(middleware.role(['admin']))
      })
      .prefix('admin')
      .use(middleware.auth())
  })
  .prefix('/api/v1')
