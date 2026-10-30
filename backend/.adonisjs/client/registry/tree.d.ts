/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    register: typeof routes['auth.register']
    login: typeof routes['auth.login']
    me: typeof routes['auth.me']
    updateHardwareProfile: typeof routes['auth.update_hardware_profile']
    logout: typeof routes['auth.logout']
  }
  users: {
    publicProfile: typeof routes['users.public_profile']
  }
  platform: {
    stats: typeof routes['platform.stats']
  }
  games: {
    index: typeof routes['games.index']
    featured: typeof routes['games.featured']
    crackedGames: typeof routes['games.cracked_games']
    show: typeof routes['games.show']
    searchIgdb: typeof routes['games.search_igdb']
    popularIgdb: typeof routes['games.popular_igdb']
    syncIgdb: typeof routes['games.sync_igdb']
  }
  public: {
    cracks: {
      list: typeof routes['public.cracks.list']
    }
    dropdownOptions: typeof routes['public.dropdown_options']
    crackSubmissions: {
      index: typeof routes['public.crack_submissions.index']
    }
    avatars: {
      list: typeof routes['public.avatars.list']
    }
  }
  hardware: {
    search: typeof routes['hardware.search']
    probeMatch: typeof routes['hardware.probe_match']
    evaluateCompatibility: typeof routes['hardware.evaluate_compatibility']
  }
  benchmarks: {
    index: typeof routes['benchmarks.index']
    gameAggregates: typeof routes['benchmarks.game_aggregates']
    store: typeof routes['benchmarks.store']
  }
  telemetry: {
    gameGpu: typeof routes['telemetry.game_gpu']
    compareGpus: typeof routes['telemetry.compare_gpus']
    stutterFix: typeof routes['telemetry.stutter_fix']
  }
  community: {
    boards: typeof routes['community.boards']
    latestDiscussions: typeof routes['community.latest_discussions']
    topContributors: typeof routes['community.top_contributors']
    gameDiscussions: typeof routes['community.game_discussions']
    storeGameDiscussion: typeof routes['community.store_game_discussion']
    reactHelpful: typeof routes['community.react_helpful']
    boardPosts: typeof routes['community.board_posts']
    feed: typeof routes['community.feed']
    postDetail: typeof routes['community.post_detail']
    storePost: typeof routes['community.store_post']
    storeComment: typeof routes['community.store_comment']
    vote: typeof routes['community.vote']
  }
  calculators: {
    bottleneck: typeof routes['calculators.bottleneck']
    psu: typeof routes['calculators.psu']
    displayBandwidth: typeof routes['calculators.display_bandwidth']
  }
  userPortal: {
    getOverview: typeof routes['user_portal.get_overview']
    getBenchmarks: typeof routes['user_portal.get_benchmarks']
    getDiscussions: typeof routes['user_portal.get_discussions']
    getNotifications: typeof routes['user_portal.get_notifications']
    markNotificationRead: typeof routes['user_portal.mark_notification_read']
    updateRigProfile: typeof routes['user_portal.update_rig_profile']
  }
  user: {
    avatar: {
      update: typeof routes['user.avatar.update']
    }
    crackSubmissions: {
      index: typeof routes['user.crack_submissions.index']
      store: typeof routes['user.crack_submissions.store']
      vote: typeof routes['user.crack_submissions.vote']
    }
  }
  admin: {
    getStats: typeof routes['admin.get_stats']
    listAuditLogs: typeof routes['admin.list_audit_logs']
    listUsers: typeof routes['admin.list_users']
    updateUserRole: typeof routes['admin.update_user_role']
    listGames: typeof routes['admin.list_games']
    syncIgdb: typeof routes['admin.sync_igdb']
    listBenchmarks: typeof routes['admin.list_benchmarks']
    verifyBenchmark: typeof routes['admin.verify_benchmark']
    cracks: {
      list: typeof routes['admin.cracks.list']
    }
    upsertCrack: typeof routes['admin.upsert_crack']
    crackSubmissions: {
      moderate: typeof routes['admin.crack_submissions.moderate']
    }
    listNotifications: typeof routes['admin.list_notifications']
    createNotification: typeof routes['admin.create_notification']
    deleteNotification: typeof routes['admin.delete_notification']
    listDropdownOptions: typeof routes['admin.list_dropdown_options']
    createDropdownOption: typeof routes['admin.create_dropdown_option']
    deleteDropdownOption: typeof routes['admin.delete_dropdown_option']
    listThreads: typeof routes['admin.list_threads']
    createThread: typeof routes['admin.create_thread']
    updateThread: typeof routes['admin.update_thread']
    deleteThread: typeof routes['admin.delete_thread']
  }
}
