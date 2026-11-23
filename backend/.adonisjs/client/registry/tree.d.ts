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
    watchlist: typeof routes['users.watchlist']
  }
  platform: {
    stats: typeof routes['platform.stats']
  }
  public: {
    ads: {
      list: typeof routes['public.ads.list']
      click: typeof routes['public.ads.click']
    }
    ai: {
      checkPost: typeof routes['public.ai.check_post']
    }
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
    notifications: {
      list: typeof routes['public.notifications.list']
    }
  }
  games: {
    index: typeof routes['games.index']
    featured: typeof routes['games.featured']
    crackedGames: typeof routes['games.cracked_games']
    recommendations: typeof routes['games.recommendations']
    topRated: typeof routes['games.top_rated']
    similar: typeof routes['games.similar']
    parentsGuide: typeof routes['games.parents_guide']
    reviews: {
      list: typeof routes['games.reviews.list']
      create: typeof routes['games.reviews.create']
      vote: typeof routes['games.reviews.vote']
      delete: typeof routes['games.reviews.delete']
    }
    watchlist: {
      get: typeof routes['games.watchlist.get']
      status: typeof routes['games.watchlist.status']
      set: typeof routes['games.watchlist.set']
      remove: typeof routes['games.watchlist.remove']
    }
    trivia: {
      list: typeof routes['games.trivia.list']
      submit: typeof routes['games.trivia.submit']
    }
    show: typeof routes['games.show']
    contributeIntel: typeof routes['games.contribute_intel']
    searchIgdb: typeof routes['games.search_igdb']
    popularIgdb: typeof routes['games.popular_igdb']
    syncIgdb: typeof routes['games.sync_igdb']
    repairCovers: typeof routes['games.repair_covers']
    repairCracks: typeof routes['games.repair_cracks']
  }
  watchlist: {
    me: typeof routes['watchlist.me']
    index: typeof routes['watchlist.index']
    status: typeof routes['watchlist.status']
    set: typeof routes['watchlist.set']
    delete: typeof routes['watchlist.delete']
  }
  hardware: {
    search: typeof routes['hardware.search']
    probeMatch: typeof routes['hardware.probe_match']
    evaluateCompatibility: typeof routes['hardware.evaluate_compatibility']
    watchlistAdvisor: typeof routes['hardware.watchlist_advisor']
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
    checkAndPolishPost: typeof routes['community.check_and_polish_post']
    latestDiscussions: typeof routes['community.latest_discussions']
    topContributors: typeof routes['community.top_contributors']
    gameDiscussions: typeof routes['community.game_discussions']
    storeGameDiscussion: typeof routes['community.store_game_discussion']
    reactHelpful: typeof routes['community.react_helpful']
    boardPosts: typeof routes['community.board_posts']
    feed: typeof routes['community.feed']
    postDetail: typeof routes['community.post_detail']
    storePost: typeof routes['community.store_post']
    toggleThreadSubscription: typeof routes['community.toggle_thread_subscription']
    getThreadSubscriptionStatus: typeof routes['community.get_thread_subscription_status']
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
    updateProfile: typeof routes['user_portal.update_profile']
    changePassword: typeof routes['user_portal.change_password']
    getSettings: typeof routes['user_portal.get_settings']
    updateSettings: typeof routes['user_portal.update_settings']
    getPortAlerts: typeof routes['user_portal.get_port_alerts']
    togglePortAlert: typeof routes['user_portal.toggle_port_alert']
    getSubscribedThreads: typeof routes['user_portal.get_subscribed_threads']
  }
  user: {
    avatar: {
      update: typeof routes['user.avatar.update']
    }
    watchlist: typeof routes['user.watchlist']
    crackSubmissions: {
      index: typeof routes['user.crack_submissions.index']
      store: typeof routes['user.crack_submissions.store']
      vote: typeof routes['user.crack_submissions.vote']
    }
  }
  squads: {
    rooms: {
      list: typeof routes['squads.rooms.list']
      show: typeof routes['squads.rooms.show']
      create: typeof routes['squads.rooms.create']
      status: typeof routes['squads.rooms.status']
      join: typeof routes['squads.rooms.join']
      leave: typeof routes['squads.rooms.leave']
      messages: typeof routes['squads.rooms.messages']
    }
    playmates: {
      list: typeof routes['squads.playmates.list']
    }
    profile: {
      get: typeof routes['squads.profile.get']
      save: typeof routes['squads.profile.save']
    }
  }
  admin: {
    getStats: typeof routes['admin.get_stats']
    listAuditLogs: typeof routes['admin.list_audit_logs']
    createAuditLog: typeof routes['admin.create_audit_log']
    deleteAuditLog: typeof routes['admin.delete_audit_log']
    listUsers: typeof routes['admin.list_users']
    createUser: typeof routes['admin.create_user']
    updateUser: typeof routes['admin.update_user']
    updateUserRole: typeof routes['admin.update_user_role']
    toggleBanUser: typeof routes['admin.toggle_ban_user']
    deleteUser: typeof routes['admin.delete_user']
    bulkUserAction: typeof routes['admin.bulk_user_action']
    listGames: typeof routes['admin.list_games']
    createGame: typeof routes['admin.create_game']
    updateGame: typeof routes['admin.update_game']
    deleteGame: typeof routes['admin.delete_game']
    syncIgdb: typeof routes['admin.sync_igdb']
    listBenchmarks: typeof routes['admin.list_benchmarks']
    verifyBenchmark: typeof routes['admin.verify_benchmark']
    updateBenchmark: typeof routes['admin.update_benchmark']
    deleteBenchmark: typeof routes['admin.delete_benchmark']
    cracks: {
      list: typeof routes['admin.cracks.list']
    }
    upsertCrack: typeof routes['admin.upsert_crack']
    updateCrack: typeof routes['admin.update_crack']
    deleteCrack: typeof routes['admin.delete_crack']
    crackSubmissions: {
      list: typeof routes['admin.crack_submissions.list']
      moderate: typeof routes['admin.crack_submissions.moderate']
    }
    bulkCrackSubmissionsAction: typeof routes['admin.bulk_crack_submissions_action']
    listNotifications: typeof routes['admin.list_notifications']
    createNotification: typeof routes['admin.create_notification']
    deleteNotification: typeof routes['admin.delete_notification']
    listEmailCampaigns: typeof routes['admin.list_email_campaigns']
    dispatchEmailCampaign: typeof routes['admin.dispatch_email_campaign']
    deleteEmailCampaign: typeof routes['admin.delete_email_campaign']
    getQueueStats: typeof routes['admin.get_queue_stats']
    listDropdownOptions: typeof routes['admin.list_dropdown_options']
    createDropdownOption: typeof routes['admin.create_dropdown_option']
    updateDropdownOption: typeof routes['admin.update_dropdown_option']
    deleteDropdownOption: typeof routes['admin.delete_dropdown_option']
    listThreads: typeof routes['admin.list_threads']
    createThread: typeof routes['admin.create_thread']
    updateThread: typeof routes['admin.update_thread']
    deleteThread: typeof routes['admin.delete_thread']
    listCommunityPosts: typeof routes['admin.list_community_posts']
    moderateCommunityPost: typeof routes['admin.moderate_community_post']
    deleteCommunityPost: typeof routes['admin.delete_community_post']
    listBackups: typeof routes['admin.list_backups']
    createBackup: typeof routes['admin.create_backup']
    downloadBackup: typeof routes['admin.download_backup']
    restoreBackup: typeof routes['admin.restore_backup']
    deleteBackup: typeof routes['admin.delete_backup']
    reindexSeo: typeof routes['admin.reindex_seo']
    aiScraper: {
      jobs: {
        list: typeof routes['admin.ai_scraper.jobs.list']
        show: typeof routes['admin.ai_scraper.jobs.show']
        update: typeof routes['admin.ai_scraper.jobs.update']
        delete: typeof routes['admin.ai_scraper.jobs.delete']
      }
      preview: typeof routes['admin.ai_scraper.preview']
      publish: typeof routes['admin.ai_scraper.publish']
      cronFeeds: {
        list: typeof routes['admin.ai_scraper.cron_feeds.list']
        create: typeof routes['admin.ai_scraper.cron_feeds.create']
        update: typeof routes['admin.ai_scraper.cron_feeds.update']
        run: typeof routes['admin.ai_scraper.cron_feeds.run']
        toggle: typeof routes['admin.ai_scraper.cron_feeds.toggle']
        delete: typeof routes['admin.ai_scraper.cron_feeds.delete']
      }
      runCorePipeline: typeof routes['admin.ai_scraper.run_core_pipeline']
    }
  }
  crackSubmissions: {
    adminReview: typeof routes['crack_submissions.admin_review']
    destroy: typeof routes['crack_submissions.destroy']
  }
  adsAndAiScraper: {
    getSmtpConfig: typeof routes['ads_and_ai_scraper.get_smtp_config']
    updateSmtpConfig: typeof routes['ads_and_ai_scraper.update_smtp_config']
    resendWelcomeEmail: typeof routes['ads_and_ai_scraper.resend_welcome_email']
    adminListAds: typeof routes['ads_and_ai_scraper.admin_list_ads']
    createAd: typeof routes['ads_and_ai_scraper.create_ad']
    updateAd: typeof routes['ads_and_ai_scraper.update_ad']
    toggleAd: typeof routes['ads_and_ai_scraper.toggle_ad']
    deleteAd: typeof routes['ads_and_ai_scraper.delete_ad']
    bulkAdAction: typeof routes['ads_and_ai_scraper.bulk_ad_action']
    bulkDeleteScrapeJobs: typeof routes['ads_and_ai_scraper.bulk_delete_scrape_jobs']
  }
  squadRooms: {
    adminListRooms: typeof routes['squad_rooms.admin_list_rooms']
    adminUpdateRoom: typeof routes['squad_rooms.admin_update_room']
    adminDeleteRoom: typeof routes['squad_rooms.admin_delete_room']
    adminBulkAction: typeof routes['squad_rooms.admin_bulk_action']
  }
}
