/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'auth.register': {
    methods: ["POST"],
    pattern: '/api/v1/auth/register',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"register"]],
    types: placeholder as Registry['auth.register']['types'],
  },
  'auth.login': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.login']['types'],
  },
  'auth.me': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/auth/me',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"me"]],
    types: placeholder as Registry['auth.me']['types'],
  },
  'auth.update_hardware_profile': {
    methods: ["POST"],
    pattern: '/api/v1/auth/hardware-profile',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"hardware-profile"]],
    types: placeholder as Registry['auth.update_hardware_profile']['types'],
  },
  'auth.logout': {
    methods: ["POST"],
    pattern: '/api/v1/auth/logout',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"logout"]],
    types: placeholder as Registry['auth.logout']['types'],
  },
  'users.public_profile': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/users/:identifier/public-profile',
    tokens: [[0,"api"],[0,"v1"],[0,"users"],[1,"identifier"],[0,"public-profile"]],
    types: placeholder as Registry['users.public_profile']['types'],
  },
  'platform.stats': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/platform-stats',
    tokens: [[0,"api"],[0,"v1"],[0,"platform-stats"]],
    types: placeholder as Registry['platform.stats']['types'],
  },
  'games.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games',
    tokens: [[0,"api"],[0,"v1"],[0,"games"]],
    types: placeholder as Registry['games.index']['types'],
  },
  'games.featured': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games/featured',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[0,"featured"]],
    types: placeholder as Registry['games.featured']['types'],
  },
  'games.cracked_games': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games/cracked',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[0,"cracked"]],
    types: placeholder as Registry['games.cracked_games']['types'],
  },
  'games.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games/:slug',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[1,"slug"]],
    types: placeholder as Registry['games.show']['types'],
  },
  'public.cracks.list': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/cracks',
    tokens: [[0,"api"],[0,"v1"],[0,"cracks"]],
    types: placeholder as Registry['public.cracks.list']['types'],
  },
  'public.dropdown_options': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/dropdown-options',
    tokens: [[0,"api"],[0,"v1"],[0,"dropdown-options"]],
    types: placeholder as Registry['public.dropdown_options']['types'],
  },
  'games.search_igdb': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/igdb/search',
    tokens: [[0,"api"],[0,"v1"],[0,"igdb"],[0,"search"]],
    types: placeholder as Registry['games.search_igdb']['types'],
  },
  'games.popular_igdb': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/igdb/popular',
    tokens: [[0,"api"],[0,"v1"],[0,"igdb"],[0,"popular"]],
    types: placeholder as Registry['games.popular_igdb']['types'],
  },
  'games.sync_igdb': {
    methods: ["POST"],
    pattern: '/api/v1/igdb/sync/:igdbId',
    tokens: [[0,"api"],[0,"v1"],[0,"igdb"],[0,"sync"],[1,"igdbId"]],
    types: placeholder as Registry['games.sync_igdb']['types'],
  },
  'hardware.search': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/hardware/search',
    tokens: [[0,"api"],[0,"v1"],[0,"hardware"],[0,"search"]],
    types: placeholder as Registry['hardware.search']['types'],
  },
  'hardware.probe_match': {
    methods: ["POST"],
    pattern: '/api/v1/hardware/probe-match',
    tokens: [[0,"api"],[0,"v1"],[0,"hardware"],[0,"probe-match"]],
    types: placeholder as Registry['hardware.probe_match']['types'],
  },
  'hardware.evaluate_compatibility': {
    methods: ["POST"],
    pattern: '/api/v1/hardware/compatibility/:slug',
    tokens: [[0,"api"],[0,"v1"],[0,"hardware"],[0,"compatibility"],[1,"slug"]],
    types: placeholder as Registry['hardware.evaluate_compatibility']['types'],
  },
  'benchmarks.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/benchmarks',
    tokens: [[0,"api"],[0,"v1"],[0,"benchmarks"]],
    types: placeholder as Registry['benchmarks.index']['types'],
  },
  'benchmarks.game_aggregates': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/benchmarks/game/:gameId/aggregates',
    tokens: [[0,"api"],[0,"v1"],[0,"benchmarks"],[0,"game"],[1,"gameId"],[0,"aggregates"]],
    types: placeholder as Registry['benchmarks.game_aggregates']['types'],
  },
  'benchmarks.store': {
    methods: ["POST"],
    pattern: '/api/v1/benchmarks',
    tokens: [[0,"api"],[0,"v1"],[0,"benchmarks"]],
    types: placeholder as Registry['benchmarks.store']['types'],
  },
  'telemetry.game_gpu': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/telemetry/:gameSlug/:gpuSlug',
    tokens: [[0,"api"],[0,"v1"],[0,"telemetry"],[1,"gameSlug"],[1,"gpuSlug"]],
    types: placeholder as Registry['telemetry.game_gpu']['types'],
  },
  'telemetry.compare_gpus': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/compare/gpus/:gpuA/:gpuB',
    tokens: [[0,"api"],[0,"v1"],[0,"compare"],[0,"gpus"],[1,"gpuA"],[1,"gpuB"]],
    types: placeholder as Registry['telemetry.compare_gpus']['types'],
  },
  'telemetry.stutter_fix': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/games/:slug/stutter-fix',
    tokens: [[0,"api"],[0,"v1"],[0,"games"],[1,"slug"],[0,"stutter-fix"]],
    types: placeholder as Registry['telemetry.stutter_fix']['types'],
  },
  'community.boards': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/boards',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"boards"]],
    types: placeholder as Registry['community.boards']['types'],
  },
  'community.latest_discussions': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/discussions/latest',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"discussions"],[0,"latest"]],
    types: placeholder as Registry['community.latest_discussions']['types'],
  },
  'community.top_contributors': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/leaderboard',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"leaderboard"]],
    types: placeholder as Registry['community.top_contributors']['types'],
  },
  'community.game_discussions': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/games/:gameSlug/discussions',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"games"],[1,"gameSlug"],[0,"discussions"]],
    types: placeholder as Registry['community.game_discussions']['types'],
  },
  'community.store_game_discussion': {
    methods: ["POST"],
    pattern: '/api/v1/community/games/:gameSlug/discussions',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"games"],[1,"gameSlug"],[0,"discussions"]],
    types: placeholder as Registry['community.store_game_discussion']['types'],
  },
  'community.react_helpful': {
    methods: ["POST"],
    pattern: '/api/v1/community/posts/:postId/useful',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"posts"],[1,"postId"],[0,"useful"]],
    types: placeholder as Registry['community.react_helpful']['types'],
  },
  'community.board_posts': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/boards/:boardSlug/posts',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"boards"],[1,"boardSlug"],[0,"posts"]],
    types: placeholder as Registry['community.board_posts']['types'],
  },
  'community.feed': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/posts',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"posts"]],
    types: placeholder as Registry['community.feed']['types'],
  },
  'community.post_detail': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/community/posts/:postSlug',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"posts"],[1,"postSlug"]],
    types: placeholder as Registry['community.post_detail']['types'],
  },
  'community.store_post': {
    methods: ["POST"],
    pattern: '/api/v1/community/posts',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"posts"]],
    types: placeholder as Registry['community.store_post']['types'],
  },
  'community.store_comment': {
    methods: ["POST"],
    pattern: '/api/v1/community/posts/:postId/comments',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"posts"],[1,"postId"],[0,"comments"]],
    types: placeholder as Registry['community.store_comment']['types'],
  },
  'community.vote': {
    methods: ["POST"],
    pattern: '/api/v1/community/vote',
    tokens: [[0,"api"],[0,"v1"],[0,"community"],[0,"vote"]],
    types: placeholder as Registry['community.vote']['types'],
  },
  'calculators.bottleneck': {
    methods: ["POST"],
    pattern: '/api/v1/calculators/bottleneck',
    tokens: [[0,"api"],[0,"v1"],[0,"calculators"],[0,"bottleneck"]],
    types: placeholder as Registry['calculators.bottleneck']['types'],
  },
  'calculators.psu': {
    methods: ["POST"],
    pattern: '/api/v1/calculators/psu',
    tokens: [[0,"api"],[0,"v1"],[0,"calculators"],[0,"psu"]],
    types: placeholder as Registry['calculators.psu']['types'],
  },
  'calculators.display_bandwidth': {
    methods: ["POST"],
    pattern: '/api/v1/calculators/display-bandwidth',
    tokens: [[0,"api"],[0,"v1"],[0,"calculators"],[0,"display-bandwidth"]],
    types: placeholder as Registry['calculators.display_bandwidth']['types'],
  },
  'user_portal.get_overview': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/user/overview',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"overview"]],
    types: placeholder as Registry['user_portal.get_overview']['types'],
  },
  'user_portal.get_benchmarks': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/user/benchmarks',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"benchmarks"]],
    types: placeholder as Registry['user_portal.get_benchmarks']['types'],
  },
  'user_portal.get_discussions': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/user/discussions',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"discussions"]],
    types: placeholder as Registry['user_portal.get_discussions']['types'],
  },
  'user_portal.get_notifications': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/user/notifications',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"notifications"]],
    types: placeholder as Registry['user_portal.get_notifications']['types'],
  },
  'user_portal.mark_notification_read': {
    methods: ["PATCH"],
    pattern: '/api/v1/user/notifications/:id/read',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"notifications"],[1,"id"],[0,"read"]],
    types: placeholder as Registry['user_portal.mark_notification_read']['types'],
  },
  'user_portal.update_rig_profile': {
    methods: ["PATCH"],
    pattern: '/api/v1/user/rig-profile',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"rig-profile"]],
    types: placeholder as Registry['user_portal.update_rig_profile']['types'],
  },
  'user.avatar.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/user/avatar',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"avatar"]],
    types: placeholder as Registry['user.avatar.update']['types'],
  },
  'user.crack_submissions.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/user/crack-submissions',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"crack-submissions"]],
    types: placeholder as Registry['user.crack_submissions.index']['types'],
  },
  'user.crack_submissions.store': {
    methods: ["POST"],
    pattern: '/api/v1/user/crack-submissions',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"crack-submissions"]],
    types: placeholder as Registry['user.crack_submissions.store']['types'],
  },
  'user.crack_submissions.vote': {
    methods: ["POST"],
    pattern: '/api/v1/user/crack-submissions/:id/vote',
    tokens: [[0,"api"],[0,"v1"],[0,"user"],[0,"crack-submissions"],[1,"id"],[0,"vote"]],
    types: placeholder as Registry['user.crack_submissions.vote']['types'],
  },
  'public.crack_submissions.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/crack-submissions/public',
    tokens: [[0,"api"],[0,"v1"],[0,"crack-submissions"],[0,"public"]],
    types: placeholder as Registry['public.crack_submissions.index']['types'],
  },
  'public.avatars.list': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/avatars',
    tokens: [[0,"api"],[0,"v1"],[0,"avatars"]],
    types: placeholder as Registry['public.avatars.list']['types'],
  },
  'admin.get_stats': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/stats',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"stats"]],
    types: placeholder as Registry['admin.get_stats']['types'],
  },
  'admin.list_audit_logs': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/audit-logs',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"audit-logs"]],
    types: placeholder as Registry['admin.list_audit_logs']['types'],
  },
  'admin.list_users': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/users',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"users"]],
    types: placeholder as Registry['admin.list_users']['types'],
  },
  'admin.update_user_role': {
    methods: ["PATCH"],
    pattern: '/api/v1/admin/users/:id/role',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"users"],[1,"id"],[0,"role"]],
    types: placeholder as Registry['admin.update_user_role']['types'],
  },
  'admin.list_games': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/games',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"games"]],
    types: placeholder as Registry['admin.list_games']['types'],
  },
  'admin.sync_igdb': {
    methods: ["POST"],
    pattern: '/api/v1/admin/games/sync-igdb',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"games"],[0,"sync-igdb"]],
    types: placeholder as Registry['admin.sync_igdb']['types'],
  },
  'admin.list_benchmarks': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/benchmarks',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"benchmarks"]],
    types: placeholder as Registry['admin.list_benchmarks']['types'],
  },
  'admin.verify_benchmark': {
    methods: ["PATCH"],
    pattern: '/api/v1/admin/benchmarks/:id/verify',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"benchmarks"],[1,"id"],[0,"verify"]],
    types: placeholder as Registry['admin.verify_benchmark']['types'],
  },
  'admin.cracks.list': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/cracks',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"cracks"]],
    types: placeholder as Registry['admin.cracks.list']['types'],
  },
  'admin.upsert_crack': {
    methods: ["POST"],
    pattern: '/api/v1/admin/cracks',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"cracks"]],
    types: placeholder as Registry['admin.upsert_crack']['types'],
  },
  'admin.crack_submissions.moderate': {
    methods: ["PATCH"],
    pattern: '/api/v1/admin/crack-submissions/:id/moderate',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"crack-submissions"],[1,"id"],[0,"moderate"]],
    types: placeholder as Registry['admin.crack_submissions.moderate']['types'],
  },
  'admin.list_notifications': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/notifications',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"notifications"]],
    types: placeholder as Registry['admin.list_notifications']['types'],
  },
  'admin.create_notification': {
    methods: ["POST"],
    pattern: '/api/v1/admin/notifications',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"notifications"]],
    types: placeholder as Registry['admin.create_notification']['types'],
  },
  'admin.delete_notification': {
    methods: ["DELETE"],
    pattern: '/api/v1/admin/notifications/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"notifications"],[1,"id"]],
    types: placeholder as Registry['admin.delete_notification']['types'],
  },
  'admin.list_dropdown_options': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/dropdown-options',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"dropdown-options"]],
    types: placeholder as Registry['admin.list_dropdown_options']['types'],
  },
  'admin.create_dropdown_option': {
    methods: ["POST"],
    pattern: '/api/v1/admin/dropdown-options',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"dropdown-options"]],
    types: placeholder as Registry['admin.create_dropdown_option']['types'],
  },
  'admin.delete_dropdown_option': {
    methods: ["DELETE"],
    pattern: '/api/v1/admin/dropdown-options/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"dropdown-options"],[1,"id"]],
    types: placeholder as Registry['admin.delete_dropdown_option']['types'],
  },
  'admin.list_threads': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/admin/threads',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"threads"]],
    types: placeholder as Registry['admin.list_threads']['types'],
  },
  'admin.create_thread': {
    methods: ["POST"],
    pattern: '/api/v1/admin/threads',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"threads"]],
    types: placeholder as Registry['admin.create_thread']['types'],
  },
  'admin.update_thread': {
    methods: ["PUT"],
    pattern: '/api/v1/admin/threads/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"threads"],[1,"id"]],
    types: placeholder as Registry['admin.update_thread']['types'],
  },
  'admin.delete_thread': {
    methods: ["DELETE"],
    pattern: '/api/v1/admin/threads/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"admin"],[0,"threads"],[1,"id"]],
    types: placeholder as Registry['admin.delete_thread']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
