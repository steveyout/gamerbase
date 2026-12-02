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
const AdsAndAiScraperController = () => import('#controllers/ads_and_ai_scraper_controller')
const UserPortalController = () => import('#controllers/user_portal_controller')
const CrackSubmissionsController = () => import('#controllers/crack_submissions_controller')
const TelemetrySeoController = () => import('#controllers/telemetry_seo_controller')
const ProfileController = () => import('#controllers/profile_controller')
const SquadRoomsController = () => import('#controllers/squad_rooms_controller')
const GameImdbController = () => import('#controllers/game_imdb_controller')
const VoiceActorsController = () => import('#controllers/voice_actors_controller')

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
        router
          .post('register', [AuthController, 'register'])
          .use(middleware.rateLimit({ maxRequests: 10, windowSeconds: 60 }))
        router
          .post('login', [AuthController, 'login'])
          .use(middleware.rateLimit({ maxRequests: 15, windowSeconds: 60 }))
        router.get('me', [AuthController, 'me']).use(middleware.auth())
        router.post('hardware-profile', [AuthController, 'updateHardwareProfile']).use(middleware.auth())
        router.post('logout', [AuthController, 'logout']).use(middleware.auth())
      })
      .prefix('auth')

    // ---------------- PUBLIC GAMER PROFILES & PLATFORM STATS ----------------
    router.get('users/:identifier/public-profile', [ProfileController, 'showPublic']).as('users.public_profile')
    router.get('users/:identifier/watchlist', [GameImdbController, 'getPublicWatchlist']).as('users.watchlist')
    router.get('platform-stats', [ProfileController, 'platformStats']).as('platform.stats')

    // ---------------- PUBLIC ADS & SPONSORSHIPS ----------------
    router.get('ads', [AdsAndAiScraperController, 'publicListAds']).as('public.ads.list')
    router.post('ads/:id/click', [AdsAndAiScraperController, 'trackAdClick']).as('public.ads.click')

    // ---------------- AI GAMING CONTENT GUARDRAIL & REWRITE HELPER ----------------
    router
      .post('ai/check-post', [CommunityController, 'checkAndPolishPost'])
      .use(middleware.rateLimit({ maxRequests: 30, windowSeconds: 60 }))
      .as('public.ai.check_post')

    // ---------------- GAMES & SPECS ROUTES (INCLUDING IMDB SUITE) ----------------
    router
      .group(() => {
        router.get('/', [GamesController, 'index'])
        router.get('featured', [GamesController, 'featured'])
        router.get('cracked', [GamesController, 'crackedGames'])
        router.get('recommendations', [GameImdbController, 'getPersonalizedRecommendations']).as('games.recommendations')
        router.get('top-rated', [GameImdbController, 'getTopRatedGames']).as('games.top_rated')
        router.get(':slug/similar', [GameImdbController, 'getSimilarGames']).as('games.similar')
        router.get(':slug/parents-guide', [GameImdbController, 'getParentsGuide']).as('games.parents_guide')
        router.get(':id/reviews', [GameImdbController, 'getGameReviews']).as('games.reviews.list')
        router.get(':id/watchlist', [GameImdbController, 'getWatchlistStatus']).as('games.watchlist.get')
        router.get(':id/watchlist-status', [GameImdbController, 'getWatchlistStatus']).as('games.watchlist.status')
        router.get(':id/trivia', [GameImdbController, 'getGameTrivia']).as('games.trivia.list')

        // Authenticated user actions on games
        router.post(':id/watchlist', [GameImdbController, 'setWatchlist']).use(middleware.auth()).as('games.watchlist.set')
        router.delete(':id/watchlist', [GameImdbController, 'removeWatchlist']).use(middleware.auth()).as('games.watchlist.remove')
        router.post(':id/reviews', [GameImdbController, 'createOrUpdateReview']).use(middleware.auth()).as('games.reviews.create')
        router.post('reviews/:reviewId/vote', [GameImdbController, 'voteReview']).use(middleware.auth()).as('games.reviews.vote')
        router.delete('reviews/:reviewId', [GameImdbController, 'deleteReview']).use(middleware.auth()).as('games.reviews.delete')
        router.post(':id/trivia', [GameImdbController, 'submitTrivia']).use(middleware.auth()).as('games.trivia.submit')

        router.get(':slug', [GamesController, 'show'])
        router.post(':slug/contribute', [GamesController, 'contributeIntel'])
      })
      .prefix('games')

    // ---------------- DRM & CRACKS TRACKER PUBLIC ROUTE ----------------
    router.get('cracks', [AdminController, 'listCracks']).as('public.cracks.list')

    // ---------------- VOICE ACTORS & BIOGRAPHY SEO ROUTES ----------------
    router.get('voice-actors', [VoiceActorsController, 'index']).as('public.voice_actors.index')
    router.get('voice-actors/:slug', [VoiceActorsController, 'show']).as('public.voice_actors.show')

    // ---------------- PLATFORM & DROPDOWN OPTIONS PUBLIC ROUTE ----------------
    router.get('dropdown-options', [AdminController, 'getPublicDropdownOptions']).as('public.dropdown_options')

    // ---------------- GAMERBASE WATCHLIST & BACKLOG ----------------
    router.get('watchlist/me', [GameImdbController, 'getMyWatchlist']).use(middleware.auth()).as('watchlist.me')
    router.get('watchlist', [GameImdbController, 'getMyWatchlist']).use(middleware.auth()).as('watchlist.index')
    router.get('watchlist/status/:id', [GameImdbController, 'getWatchlistStatus']).as('watchlist.status')
    router.post('watchlist', [GameImdbController, 'setWatchlist']).use(middleware.auth()).as('watchlist.set')
    router.delete('watchlist/:id', [GameImdbController, 'removeWatchlist']).use(middleware.auth()).as('watchlist.delete')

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
        router.post('watchlist-advisor', [HardwareController, 'watchlistAdvisor'])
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
        router
          .post('ai-check', [CommunityController, 'checkAndPolishPost'])
          .use(middleware.rateLimit({ maxRequests: 30, windowSeconds: 60 }))
        router.get('discussions/latest', [CommunityController, 'latestDiscussions'])
        router.get('leaderboard', [CommunityController, 'topContributors'])
        router.get('games/:gameSlug/discussions', [CommunityController, 'gameDiscussions'])
        router
          .post('games/:gameSlug/discussions', [CommunityController, 'storeGameDiscussion'])
          .use(middleware.rateLimit({ maxRequests: 20, windowSeconds: 60 }))
        router
          .post('posts/:postId/useful', [CommunityController, 'reactHelpful'])
        router.get('boards/:boardSlug/posts', [CommunityController, 'boardPosts'])
        router.get('posts', [CommunityController, 'feed'])
        router.get('posts/:postSlug', [CommunityController, 'postDetail'])
        router
          .post('posts', [CommunityController, 'storePost'])
          .use(middleware.rateLimit({ maxRequests: 20, windowSeconds: 60 }))
          .use(middleware.turnstile())
        router
          .post('posts/:postId/subscribe', [CommunityController, 'toggleThreadSubscription'])
          .use(middleware.auth())
        router.get('posts/:postId/subscription-status', [CommunityController, 'getThreadSubscriptionStatus'])
        router
          .post('posts/:postId/comments', [CommunityController, 'storeComment'])
          .use(middleware.rateLimit({ maxRequests: 30, windowSeconds: 60 }))
          .use(middleware.turnstile())
        router
          .post('vote', [CommunityController, 'vote'])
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
        router.patch('profile', [UserPortalController, 'updateProfile'])
        router
          .post('change-password', [UserPortalController, 'changePassword'])
          .use(middleware.rateLimit({ maxRequests: 10, windowSeconds: 60 }))
        router.get('settings', [UserPortalController, 'getSettings'])
        router.get('watchlist', [GameImdbController, 'getMyWatchlist']).as('user.watchlist')
        router.put('settings', [UserPortalController, 'updateSettings'])
        router.get('port-alerts', [UserPortalController, 'getPortAlerts'])
        router.post('port-alerts/:slug', [UserPortalController, 'togglePortAlert'])
        router.get('subscribed-threads', [UserPortalController, 'getSubscribedThreads'])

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
    router.get('notifications/public', [UserPortalController, 'getPublicNotifications']).as('public.notifications.list')

    // ---------------- SQUAD ROOMS & PLAYMATES (REAL-TIME LOBBIES) ----------------
    router
      .group(() => {
        router.get('rooms', [SquadRoomsController, 'listRooms']).as('squads.rooms.list')
        router.get('rooms/:id', [SquadRoomsController, 'getRoom']).as('squads.rooms.show')
        router.get('playmates', [SquadRoomsController, 'listPlaymates']).as('squads.playmates.list')

        // Creating, joining, leaving, chatting & status updates (supports both authenticated gamers and guests)
        router.post('rooms', [SquadRoomsController, 'createRoom']).as('squads.rooms.create')
        router.patch('rooms/:id/status', [SquadRoomsController, 'updateRoomStatus']).as('squads.rooms.status')
        router.post('rooms/:id/join', [SquadRoomsController, 'joinSlot']).as('squads.rooms.join')
        router.post('rooms/:id/leave', [SquadRoomsController, 'leaveSlot']).as('squads.rooms.leave')
        router.post('rooms/:id/messages', [SquadRoomsController, 'sendMessage']).as('squads.rooms.messages')

        // Authenticated persistent playmate profiles
        router
          .group(() => {
            router.get('profile', [SquadRoomsController, 'getMyPlaymateProfile']).as('squads.profile.get')
            router.post('profile', [SquadRoomsController, 'savePlaymateProfile']).as('squads.profile.save')
          })
          .use(middleware.auth())
      })
      .prefix('squads')

    // ---------------- ADMIN PANEL & ACCESS CONTROL ----------------
    router
      .group(() => {
        // 1. Telemetry & Analytics Graphs
        router.get('stats', [AdminController, 'getStats'])

        // 2. Event Audit Logs
        router.get('audit-logs', [AdminController, 'listAuditLogs'])
        router.post('audit-logs', [AdminController, 'createAuditLog']).use(middleware.role(['admin', 'moderator']))
        router.delete('audit-logs/:id', [AdminController, 'deleteAuditLog']).use(middleware.role(['admin']))

        // 3. Users, ACL Roles & Ban/Unban CRUD
        router.get('users', [AdminController, 'listUsers']).use(middleware.role(['admin', 'moderator']))
        router.post('users', [AdminController, 'createUser']).use(middleware.role(['admin']))
        router.put('users/:id', [AdminController, 'updateUser']).use(middleware.role(['admin']))
        router.patch('users/:id/role', [AdminController, 'updateUserRole']).use(middleware.role(['admin']))
        router.patch('users/:id/ban', [AdminController, 'toggleBanUser']).use(middleware.role(['admin', 'moderator']))
        router.delete('users/:id', [AdminController, 'deleteUser']).use(middleware.role(['admin']))
        router.post('users/bulk-action', [AdminController, 'bulkUserAction']).use(middleware.role(['admin']))

        // 4. Games Catalog & IGDB CRUD
        router.get('games', [AdminController, 'listGames'])
        router.post('games', [AdminController, 'createGame']).use(middleware.role(['admin', 'moderator']))
        router.put('games/:id', [AdminController, 'updateGame']).use(middleware.role(['admin', 'moderator']))
        router.delete('games/:id', [AdminController, 'deleteGame']).use(middleware.role(['admin']))
        router.post('games/sync-igdb', [AdminController, 'syncIgdb']).use(middleware.role(['admin', 'moderator']))
        router.post('games/repair-covers', [GamesController, 'repairCovers']).use(middleware.role(['admin', 'moderator']))
        router.post('games/repair-cracks', [GamesController, 'repairCracks']).use(middleware.role(['admin', 'moderator']))

        // 5. Benchmarks Auditing & CRUD
        router.get('benchmarks', [AdminController, 'listBenchmarks'])
        router.patch('benchmarks/:id/verify', [AdminController, 'verifyBenchmark']).use(middleware.role(['admin', 'moderator']))
        router.put('benchmarks/:id', [AdminController, 'updateBenchmark']).use(middleware.role(['admin', 'moderator']))
        router.delete('benchmarks/:id', [AdminController, 'deleteBenchmark']).use(middleware.role(['admin', 'moderator']))

        // 6. DRM & Cracks CRUD + Moderation
        router.get('cracks', [AdminController, 'listCracks']).as('admin.cracks.list')
        router.post('cracks', [AdminController, 'upsertCrack']).use(middleware.role(['admin', 'moderator']))
        router.put('cracks/:id', [AdminController, 'updateCrack']).use(middleware.role(['admin', 'moderator']))
        router.delete('cracks/:id', [AdminController, 'deleteCrack']).use(middleware.role(['admin']))
        router.get('crack-submissions', [CrackSubmissionsController, 'adminList']).as('admin.crack_submissions.list')
        router.patch('crack-submissions/:id/moderate', [CrackSubmissionsController, 'moderate']).as('admin.crack_submissions.moderate').use(middleware.role(['admin', 'moderator']))
        router.patch('crack-submissions/:id/status', [CrackSubmissionsController, 'adminReview']).use(middleware.role(['admin', 'moderator']))
        router.delete('crack-submissions/:id', [CrackSubmissionsController, 'destroy']).use(middleware.role(['admin', 'moderator']))
        router.post('crack-submissions/bulk-action', [AdminController, 'bulkCrackSubmissionsAction']).use(middleware.role(['admin', 'moderator']))

        // 7. Mass Communications, Queued Emails, SMTP Config & Notifications
        router.get('notifications', [AdminController, 'listNotifications'])
        router.post('notifications', [AdminController, 'createNotification']).use(middleware.role(['admin', 'moderator']))
        router.delete('notifications/:id', [AdminController, 'deleteNotification']).use(middleware.role(['admin']))
        router.get('communications/campaigns', [AdminController, 'listEmailCampaigns'])
        router.post('communications/campaigns', [AdminController, 'dispatchEmailCampaign']).use(middleware.role(['admin', 'moderator']))
        router.delete('communications/campaigns/:id', [AdminController, 'deleteEmailCampaign']).use(middleware.role(['admin']))
        router.get('communications/queue-stats', [AdminController, 'getQueueStats'])
        router.get('communications/smtp-config', [AdsAndAiScraperController, 'getSmtpConfig'])
        router.post('communications/smtp-config', [AdsAndAiScraperController, 'updateSmtpConfig']).use(middleware.role(['admin']))
        router.post('communications/resend-welcome', [AdsAndAiScraperController, 'resendWelcomeEmail']).use(middleware.role(['admin', 'moderator']))

        // 8. Dropdown & System Options CRUD
        router.get('dropdown-options', [AdminController, 'listDropdownOptions'])
        router.post('dropdown-options', [AdminController, 'createDropdownOption']).use(middleware.role(['admin', 'moderator']))
        router.put('dropdown-options/:id', [AdminController, 'updateDropdownOption']).use(middleware.role(['admin', 'moderator']))
        router.delete('dropdown-options/:id', [AdminController, 'deleteDropdownOption']).use(middleware.role(['admin', 'moderator']))

        // 9. Gaming Community Threads (Boards) & Posts Moderation CRUD
        router.get('threads', [AdminController, 'listThreads'])
        router.post('threads', [AdminController, 'createThread']).use(middleware.role(['admin', 'moderator']))
        router.put('threads/:id', [AdminController, 'updateThread']).use(middleware.role(['admin', 'moderator']))
        router.delete('threads/:id', [AdminController, 'deleteThread']).use(middleware.role(['admin']))
        router.get('posts', [AdminController, 'listCommunityPosts'])
        router.patch('posts/:id', [AdminController, 'moderateCommunityPost']).use(middleware.role(['admin', 'moderator']))
        router.delete('posts/:id', [AdminController, 'deleteCommunityPost']).use(middleware.role(['admin', 'moderator']))

        // 10. Database Backups & Snapshots CRUD
        router.get('backups', [AdminController, 'listBackups'])
        router.post('backups', [AdminController, 'createBackup']).use(middleware.role(['admin']))
        router.get('backups/:id/download', [AdminController, 'downloadBackup']).use(middleware.role(['admin']))
        router.post('backups/:id/restore', [AdminController, 'restoreBackup']).use(middleware.role(['admin']))
        router.delete('backups/:id', [AdminController, 'deleteBackup']).use(middleware.role(['admin']))

        // 11. SEO & Indexing Trigger
        router.post('seo/reindex', [AdminController, 'reindexSeo']).use(middleware.role(['admin', 'moderator']))

        // 12. Ad Placements & Sponsorships Management CRUD
        router.get('ads', [AdsAndAiScraperController, 'adminListAds'])
        router.post('ads', [AdsAndAiScraperController, 'createAd']).use(middleware.role(['admin', 'moderator']))
        router.put('ads/:id', [AdsAndAiScraperController, 'updateAd']).use(middleware.role(['admin', 'moderator']))
        router.patch('ads/:id/toggle', [AdsAndAiScraperController, 'toggleAd']).use(middleware.role(['admin', 'moderator']))
        router.delete('ads/:id', [AdsAndAiScraperController, 'deleteAd']).use(middleware.role(['admin']))
        router.post('ads/bulk-action', [AdsAndAiScraperController, 'bulkAdAction']).use(middleware.role(['admin', 'moderator']))

        // 13. AI Web Scraper & Automated Cron Feeds
        router.get('ai-scraper/jobs', [AdsAndAiScraperController, 'listScrapeJobs']).as('admin.ai_scraper.jobs.list')
        router.get('ai-scraper/jobs/:id', [AdsAndAiScraperController, 'getScrapeJob']).as('admin.ai_scraper.jobs.show').use(middleware.role(['admin', 'moderator']))
        router.put('ai-scraper/jobs/:id', [AdsAndAiScraperController, 'updateScrapeJob']).as('admin.ai_scraper.jobs.update').use(middleware.role(['admin', 'moderator']))
        router.post('ai-scraper/preview', [AdsAndAiScraperController, 'previewScrapeUrl']).as('admin.ai_scraper.preview').use(middleware.role(['admin', 'moderator']))
        router.post('ai-scraper/publish', [AdsAndAiScraperController, 'publishScrapedContent']).as('admin.ai_scraper.publish').use(middleware.role(['admin', 'moderator']))
        router.delete('ai-scraper/jobs/:id', [AdsAndAiScraperController, 'deleteScrapeJob']).as('admin.ai_scraper.jobs.delete').use(middleware.role(['admin']))
        router.post('ai-scraper/jobs/bulk-delete', [AdsAndAiScraperController, 'bulkDeleteScrapeJobs']).use(middleware.role(['admin']))
        router.get('ai-scraper/cron-feeds', [AdsAndAiScraperController, 'listCronFeeds']).as('admin.ai_scraper.cron_feeds.list')
        router.post('ai-scraper/cron-feeds', [AdsAndAiScraperController, 'createOrUpdateCronFeed']).as('admin.ai_scraper.cron_feeds.create').use(middleware.role(['admin', 'moderator']))
        router.put('ai-scraper/cron-feeds/:id', [AdsAndAiScraperController, 'updateCronFeed']).as('admin.ai_scraper.cron_feeds.update').use(middleware.role(['admin', 'moderator']))
        router.post('ai-scraper/run-core-pipeline', [AdsAndAiScraperController, 'runCorePipeline']).as('admin.ai_scraper.run_core_pipeline').use(middleware.role(['admin', 'moderator']))
        router.post('ai-scraper/cron-feeds/:id/run', [AdsAndAiScraperController, 'runCronFeedNow']).as('admin.ai_scraper.cron_feeds.run').use(middleware.role(['admin', 'moderator']))
        router.patch('ai-scraper/cron-feeds/:id/toggle', [AdsAndAiScraperController, 'toggleCronFeed']).as('admin.ai_scraper.cron_feeds.toggle').use(middleware.role(['admin', 'moderator']))
        router.delete('ai-scraper/cron-feeds/:id', [AdsAndAiScraperController, 'deleteCronFeed']).as('admin.ai_scraper.cron_feeds.delete').use(middleware.role(['admin']))

        // 14. Squad Lobbies & Playmates Admin Management
        router.get('squads', [SquadRoomsController, 'adminListRooms'])
        router.patch('squads/:id', [SquadRoomsController, 'adminUpdateRoom']).use(middleware.role(['admin', 'moderator']))
        router.delete('squads/:id', [SquadRoomsController, 'adminDeleteRoom']).use(middleware.role(['admin', 'moderator']))
        router.post('squads/bulk-action', [SquadRoomsController, 'adminBulkAction']).use(middleware.role(['admin', 'moderator']))
      })
      .prefix('admin')
      .use(middleware.auth())
      .use(middleware.role(['admin', 'moderator']))
  })
  .prefix('/api/v1')
