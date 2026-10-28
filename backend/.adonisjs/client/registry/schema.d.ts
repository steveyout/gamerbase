/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractRawResponse, ExtractResponse } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'auth.register': {
    methods: ["POST"]
    pattern: '/api/v1/auth/register'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').signupValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').signupValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['register']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'auth.login': {
    methods: ["POST"]
    pattern: '/api/v1/auth/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').loginValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').loginValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['login']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'auth.me': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/auth/me'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['me']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['me']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['me']>>>
    }
  }
  'auth.update_hardware_profile': {
    methods: ["POST"]
    pattern: '/api/v1/auth/hardware-profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['updateHardwareProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['updateHardwareProfile']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['updateHardwareProfile']>>>
    }
  }
  'auth.logout': {
    methods: ["POST"]
    pattern: '/api/v1/auth/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
    }
  }
  'games.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['index']>>>
    }
  }
  'games.featured': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/featured'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['featured']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['featured']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['featured']>>>
    }
  }
  'games.cracked_games': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/cracked'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['crackedGames']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['crackedGames']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['crackedGames']>>>
    }
  }
  'games.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:slug'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['show']>>>
    }
  }
  'public.cracks.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/cracks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCracks']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCracks']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCracks']>>>
    }
  }
  'games.search_igdb': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/igdb/search'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['searchIgdb']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['searchIgdb']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['searchIgdb']>>>
    }
  }
  'games.popular_igdb': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/igdb/popular'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['popularIgdb']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['popularIgdb']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['popularIgdb']>>>
    }
  }
  'games.sync_igdb': {
    methods: ["POST"]
    pattern: '/api/v1/igdb/sync/:igdbId'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { igdbId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['syncIgdb']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['syncIgdb']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['syncIgdb']>>>
    }
  }
  'hardware.search': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/hardware/search'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/hardware_validator').hardwareSearchValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['search']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['search']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['search']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'hardware.probe_match': {
    methods: ["POST"]
    pattern: '/api/v1/hardware/probe-match'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['probeMatch']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['probeMatch']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['probeMatch']>>>
    }
  }
  'hardware.evaluate_compatibility': {
    methods: ["POST"]
    pattern: '/api/v1/hardware/compatibility/:slug'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/hardware_validator').compatibilityCheckValidator)>>
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/hardware_validator').compatibilityCheckValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['evaluateCompatibility']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['evaluateCompatibility']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['evaluateCompatibility']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'benchmarks.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/benchmarks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['index']>>>
    }
  }
  'benchmarks.game_aggregates': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/benchmarks/game/:gameId/aggregates'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { gameId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['gameAggregates']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['gameAggregates']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['gameAggregates']>>>
    }
  }
  'benchmarks.store': {
    methods: ["POST"]
    pattern: '/api/v1/benchmarks'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/benchmark_validator').createBenchmarkValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/benchmark_validator').createBenchmarkValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/benchmarks_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'community.boards': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/boards'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['boards']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['boards']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['boards']>>>
    }
  }
  'community.latest_discussions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/discussions/latest'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['latestDiscussions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['latestDiscussions']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['latestDiscussions']>>>
    }
  }
  'community.top_contributors': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/leaderboard'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['topContributors']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['topContributors']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['topContributors']>>>
    }
  }
  'community.game_discussions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/games/:gameSlug/discussions'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { gameSlug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['gameDiscussions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['gameDiscussions']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['gameDiscussions']>>>
    }
  }
  'community.store_game_discussion': {
    methods: ["POST"]
    pattern: '/api/v1/community/games/:gameSlug/discussions'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { gameSlug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storeGameDiscussion']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storeGameDiscussion']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storeGameDiscussion']>>>
    }
  }
  'community.react_helpful': {
    methods: ["POST"]
    pattern: '/api/v1/community/posts/:postId/useful'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { postId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['reactHelpful']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['reactHelpful']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['reactHelpful']>>>
    }
  }
  'community.board_posts': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/boards/:boardSlug/posts'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { boardSlug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['boardPosts']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['boardPosts']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['boardPosts']>>>
    }
  }
  'community.post_detail': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/posts/:postSlug'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { postSlug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['postDetail']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['postDetail']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['postDetail']>>>
    }
  }
  'community.store_post': {
    methods: ["POST"]
    pattern: '/api/v1/community/posts'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/community_validator').createPostValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/community_validator').createPostValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storePost']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storePost']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storePost']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'community.store_comment': {
    methods: ["POST"]
    pattern: '/api/v1/community/posts/:postId/comments'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/community_validator').createCommentValidator)>>
      paramsTuple: [ParamValue]
      params: { postId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/community_validator').createCommentValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storeComment']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storeComment']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['storeComment']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'community.vote': {
    methods: ["POST"]
    pattern: '/api/v1/community/vote'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/community_validator').voteValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/community_validator').voteValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['vote']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['vote']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['vote']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculators.bottleneck': {
    methods: ["POST"]
    pattern: '/api/v1/calculators/bottleneck'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/calculator_validator').bottleneckCalculatorValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/calculator_validator').bottleneckCalculatorValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['bottleneck']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['bottleneck']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['bottleneck']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculators.psu': {
    methods: ["POST"]
    pattern: '/api/v1/calculators/psu'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/calculator_validator').psuCalculatorValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/calculator_validator').psuCalculatorValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['psu']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['psu']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['psu']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculators.display_bandwidth': {
    methods: ["POST"]
    pattern: '/api/v1/calculators/display-bandwidth'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/calculator_validator').displayBandwidthValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/calculator_validator').displayBandwidthValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['displayBandwidth']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['displayBandwidth']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculators_controller').default['displayBandwidth']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'user_portal.get_overview': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/overview'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getOverview']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getOverview']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getOverview']>>>
    }
  }
  'user_portal.get_benchmarks': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/benchmarks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getBenchmarks']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getBenchmarks']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getBenchmarks']>>>
    }
  }
  'user_portal.get_discussions': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/discussions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getDiscussions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getDiscussions']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getDiscussions']>>>
    }
  }
  'user_portal.get_notifications': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/notifications'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getNotifications']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getNotifications']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getNotifications']>>>
    }
  }
  'user_portal.mark_notification_read': {
    methods: ["PATCH"]
    pattern: '/api/v1/user/notifications/:id/read'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['markNotificationRead']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['markNotificationRead']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['markNotificationRead']>>>
    }
  }
  'user_portal.update_rig_profile': {
    methods: ["PATCH"]
    pattern: '/api/v1/user/rig-profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateRigProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateRigProfile']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateRigProfile']>>>
    }
  }
  'admin.get_stats': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/stats'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getStats']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getStats']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getStats']>>>
    }
  }
  'admin.list_users': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/users'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listUsers']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listUsers']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listUsers']>>>
    }
  }
  'admin.update_user_role': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/users/:id/role'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUserRole']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUserRole']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUserRole']>>>
    }
  }
  'admin.list_games': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/games'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listGames']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listGames']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listGames']>>>
    }
  }
  'admin.sync_igdb': {
    methods: ["POST"]
    pattern: '/api/v1/admin/games/sync-igdb'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['syncIgdb']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['syncIgdb']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['syncIgdb']>>>
    }
  }
  'admin.list_benchmarks': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/benchmarks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listBenchmarks']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listBenchmarks']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listBenchmarks']>>>
    }
  }
  'admin.verify_benchmark': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/benchmarks/:id/verify'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['verifyBenchmark']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['verifyBenchmark']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['verifyBenchmark']>>>
    }
  }
  'admin.cracks.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/cracks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCracks']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCracks']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCracks']>>>
    }
  }
  'admin.upsert_crack': {
    methods: ["POST"]
    pattern: '/api/v1/admin/cracks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['upsertCrack']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['upsertCrack']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['upsertCrack']>>>
    }
  }
  'admin.list_notifications': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/notifications'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listNotifications']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listNotifications']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listNotifications']>>>
    }
  }
  'admin.create_notification': {
    methods: ["POST"]
    pattern: '/api/v1/admin/notifications'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createNotification']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createNotification']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createNotification']>>>
    }
  }
  'admin.delete_notification': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/notifications/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteNotification']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteNotification']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteNotification']>>>
    }
  }
}
