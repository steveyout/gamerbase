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
      body: ExtractBody<InferInput<(typeof import('#validators/user').hardwareProfileValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').hardwareProfileValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['updateHardwareProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['updateHardwareProfile']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['updateHardwareProfile']>>> | { status: 422; response: { errors: SimpleError[] } }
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
  'users.public_profile': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/users/:identifier/public-profile'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['showPublic']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['showPublic']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['showPublic']>>>
    }
  }
  'users.watchlist': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/users/:identifier/watchlist'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { identifier: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getPublicWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getPublicWatchlist']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getPublicWatchlist']>>>
    }
  }
  'platform.stats': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/platform-stats'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['platformStats']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['platformStats']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['platformStats']>>>
    }
  }
  'public.ads.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/ads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['publicListAds']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['publicListAds']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['publicListAds']>>>
    }
  }
  'public.ads.click': {
    methods: ["POST"]
    pattern: '/api/v1/ads/:id/click'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['trackAdClick']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['trackAdClick']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['trackAdClick']>>>
    }
  }
  'public.ai.check_post': {
    methods: ["POST"]
    pattern: '/api/v1/ai/check-post'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['checkAndPolishPost']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['checkAndPolishPost']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['checkAndPolishPost']>>>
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
  'games.recommendations': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/recommendations'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getPersonalizedRecommendations']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getPersonalizedRecommendations']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getPersonalizedRecommendations']>>>
    }
  }
  'games.top_rated': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/top-rated'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getTopRatedGames']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getTopRatedGames']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getTopRatedGames']>>>
    }
  }
  'games.similar': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:slug/similar'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getSimilarGames']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getSimilarGames']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getSimilarGames']>>>
    }
  }
  'games.parents_guide': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:slug/parents-guide'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getParentsGuide']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getParentsGuide']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getParentsGuide']>>>
    }
  }
  'games.reviews.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:id/reviews'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getGameReviews']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getGameReviews']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getGameReviews']>>>
    }
  }
  'games.watchlist.get': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:id/watchlist'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
    }
  }
  'games.watchlist.status': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:id/watchlist-status'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
    }
  }
  'games.trivia.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:id/trivia'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getGameTrivia']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getGameTrivia']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getGameTrivia']>>>
    }
  }
  'games.watchlist.set': {
    methods: ["POST"]
    pattern: '/api/v1/games/:id/watchlist'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/game_imdb_validator').setWatchlistValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/game_imdb_validator').setWatchlistValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['setWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['setWatchlist']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['setWatchlist']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.watchlist.remove': {
    methods: ["DELETE"]
    pattern: '/api/v1/games/:id/watchlist'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['removeWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['removeWatchlist']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['removeWatchlist']>>>
    }
  }
  'games.reviews.create': {
    methods: ["POST"]
    pattern: '/api/v1/games/:id/reviews'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/game_imdb_validator').createReviewValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/game_imdb_validator').createReviewValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['createOrUpdateReview']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['createOrUpdateReview']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['createOrUpdateReview']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.reviews.vote': {
    methods: ["POST"]
    pattern: '/api/v1/games/reviews/:reviewId/vote'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/game_imdb_validator').reviewVoteValidator)>>
      paramsTuple: [ParamValue]
      params: { reviewId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/game_imdb_validator').reviewVoteValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['voteReview']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['voteReview']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['voteReview']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.reviews.delete': {
    methods: ["DELETE"]
    pattern: '/api/v1/games/reviews/:reviewId'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { reviewId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['deleteReview']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['deleteReview']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['deleteReview']>>>
    }
  }
  'games.trivia.submit': {
    methods: ["POST"]
    pattern: '/api/v1/games/:id/trivia'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/game_imdb_validator').createTriviaValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/game_imdb_validator').createTriviaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['submitTrivia']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['submitTrivia']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['submitTrivia']>>> | { status: 422; response: { errors: SimpleError[] } }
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
  'games.contribute_intel': {
    methods: ["POST"]
    pattern: '/api/v1/games/:slug/contribute'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['contributeIntel']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['contributeIntel']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['contributeIntel']>>>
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
  'public.dropdown_options': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/dropdown-options'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getPublicDropdownOptions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getPublicDropdownOptions']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getPublicDropdownOptions']>>>
    }
  }
  'watchlist.me': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/watchlist/me'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
    }
  }
  'watchlist.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/watchlist'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
    }
  }
  'watchlist.status': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/watchlist/status/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getWatchlistStatus']>>>
    }
  }
  'watchlist.set': {
    methods: ["POST"]
    pattern: '/api/v1/watchlist'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/game_imdb_validator').setWatchlistValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/game_imdb_validator').setWatchlistValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['setWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['setWatchlist']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['setWatchlist']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'watchlist.delete': {
    methods: ["DELETE"]
    pattern: '/api/v1/watchlist/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['removeWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['removeWatchlist']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['removeWatchlist']>>>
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
  'hardware.watchlist_advisor': {
    methods: ["POST"]
    pattern: '/api/v1/hardware/watchlist-advisor'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/hardware_validator').compatibilityCheckValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/hardware_validator').compatibilityCheckValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['watchlistAdvisor']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['watchlistAdvisor']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/hardware_controller').default['watchlistAdvisor']>>> | { status: 422; response: { errors: SimpleError[] } }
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
  'telemetry.game_gpu': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/telemetry/:gameSlug/:gpuSlug'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { gameSlug: ParamValue; gpuSlug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['getGameGpuTelemetry']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['getGameGpuTelemetry']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['getGameGpuTelemetry']>>>
    }
  }
  'telemetry.compare_gpus': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/compare/gpus/:gpuA/:gpuB'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { gpuA: ParamValue; gpuB: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['compareGpus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['compareGpus']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['compareGpus']>>>
    }
  }
  'telemetry.stutter_fix': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/games/:slug/stutter-fix'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['getStutterFixData']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['getStutterFixData']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/telemetry_seo_controller').default['getStutterFixData']>>>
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
  'community.check_and_polish_post': {
    methods: ["POST"]
    pattern: '/api/v1/community/ai-check'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['checkAndPolishPost']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['checkAndPolishPost']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['checkAndPolishPost']>>>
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
  'community.feed': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/posts'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['feed']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['feed']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['feed']>>>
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
  'community.toggle_thread_subscription': {
    methods: ["POST"]
    pattern: '/api/v1/community/posts/:postId/subscribe'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { postId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['toggleThreadSubscription']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['toggleThreadSubscription']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['toggleThreadSubscription']>>>
    }
  }
  'community.get_thread_subscription_status': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/community/posts/:postId/subscription-status'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { postId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/community_controller').default['getThreadSubscriptionStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/community_controller').default['getThreadSubscriptionStatus']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/community_controller').default['getThreadSubscriptionStatus']>>>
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
      body: ExtractBody<InferInput<(typeof import('#validators/user_portal_validator').updateRigProfileValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user_portal_validator').updateRigProfileValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateRigProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateRigProfile']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateRigProfile']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'user.avatar.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/user/avatar'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateAvatar']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateAvatar']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateAvatar']>>>
    }
  }
  'user_portal.update_profile': {
    methods: ["PATCH"]
    pattern: '/api/v1/user/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateProfile']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateProfile']>>>
    }
  }
  'user_portal.change_password': {
    methods: ["POST"]
    pattern: '/api/v1/user/change-password'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['changePassword']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['changePassword']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['changePassword']>>>
    }
  }
  'user_portal.get_settings': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/settings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getSettings']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getSettings']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getSettings']>>>
    }
  }
  'user.watchlist': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/watchlist'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/game_imdb_controller').default['getMyWatchlist']>>>
    }
  }
  'user_portal.update_settings': {
    methods: ["PUT"]
    pattern: '/api/v1/user/settings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateSettings']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateSettings']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['updateSettings']>>>
    }
  }
  'user_portal.get_port_alerts': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/port-alerts'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getPortAlerts']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getPortAlerts']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getPortAlerts']>>>
    }
  }
  'user_portal.toggle_port_alert': {
    methods: ["POST"]
    pattern: '/api/v1/user/port-alerts/:slug'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { slug: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['togglePortAlert']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['togglePortAlert']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['togglePortAlert']>>>
    }
  }
  'user_portal.get_subscribed_threads': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/subscribed-threads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getSubscribedThreads']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getSubscribedThreads']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getSubscribedThreads']>>>
    }
  }
  'user.crack_submissions.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/user/crack-submissions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['index']>>>
    }
  }
  'user.crack_submissions.store': {
    methods: ["POST"]
    pattern: '/api/v1/user/crack-submissions'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/crack_submission_validator').createCrackSubmissionValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/crack_submission_validator').createCrackSubmissionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'user.crack_submissions.vote': {
    methods: ["POST"]
    pattern: '/api/v1/user/crack-submissions/:id/vote'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/crack_submission_validator').voteCrackSubmissionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/crack_submission_validator').voteCrackSubmissionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['vote']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['vote']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['vote']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'public.crack_submissions.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/crack-submissions/public'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['index']>>>
    }
  }
  'public.avatars.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/avatars'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['listAvatars']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['listAvatars']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['listAvatars']>>>
    }
  }
  'public.notifications.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/notifications/public'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getPublicNotifications']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getPublicNotifications']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/user_portal_controller').default['getPublicNotifications']>>>
    }
  }
  'squads.rooms.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/squads/rooms'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['listRooms']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['listRooms']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['listRooms']>>>
    }
  }
  'squads.rooms.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/squads/rooms/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['getRoom']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['getRoom']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['getRoom']>>>
    }
  }
  'squads.playmates.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/squads/playmates'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['listPlaymates']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['listPlaymates']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['listPlaymates']>>>
    }
  }
  'squads.rooms.create': {
    methods: ["POST"]
    pattern: '/api/v1/squads/rooms'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/squad_validator').createSquadRoomValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/squad_validator').createSquadRoomValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['createRoom']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['createRoom']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['createRoom']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'squads.rooms.status': {
    methods: ["PATCH"]
    pattern: '/api/v1/squads/rooms/:id/status'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['updateRoomStatus']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['updateRoomStatus']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['updateRoomStatus']>>>
    }
  }
  'squads.rooms.join': {
    methods: ["POST"]
    pattern: '/api/v1/squads/rooms/:id/join'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/squad_validator').joinSquadRoomValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/squad_validator').joinSquadRoomValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['joinSlot']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['joinSlot']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['joinSlot']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'squads.rooms.leave': {
    methods: ["POST"]
    pattern: '/api/v1/squads/rooms/:id/leave'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['leaveSlot']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['leaveSlot']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['leaveSlot']>>>
    }
  }
  'squads.rooms.messages': {
    methods: ["POST"]
    pattern: '/api/v1/squads/rooms/:id/messages'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/squad_validator').sendSquadMessageValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/squad_validator').sendSquadMessageValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['sendMessage']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['sendMessage']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['sendMessage']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'squads.profile.get': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/squads/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['getMyPlaymateProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['getMyPlaymateProfile']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['getMyPlaymateProfile']>>>
    }
  }
  'squads.profile.save': {
    methods: ["POST"]
    pattern: '/api/v1/squads/profile'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/squad_validator').savePlaymateProfileValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/squad_validator').savePlaymateProfileValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['savePlaymateProfile']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['savePlaymateProfile']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['savePlaymateProfile']>>> | { status: 422; response: { errors: SimpleError[] } }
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
  'admin.list_audit_logs': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/audit-logs'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listAuditLogs']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listAuditLogs']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listAuditLogs']>>>
    }
  }
  'admin.create_audit_log': {
    methods: ["POST"]
    pattern: '/api/v1/admin/audit-logs'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createAuditLog']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createAuditLog']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createAuditLog']>>>
    }
  }
  'admin.delete_audit_log': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/audit-logs/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteAuditLog']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteAuditLog']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteAuditLog']>>>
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
  'admin.create_user': {
    methods: ["POST"]
    pattern: '/api/v1/admin/users'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createUser']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createUser']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createUser']>>>
    }
  }
  'admin.update_user': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUser']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUser']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUser']>>>
    }
  }
  'admin.update_user_role': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/users/:id/role'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').updateUserRoleValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').updateUserRoleValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUserRole']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUserRole']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateUserRole']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.toggle_ban_user': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/users/:id/ban'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').banUserValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').banUserValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['toggleBanUser']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['toggleBanUser']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['toggleBanUser']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.delete_user': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteUser']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteUser']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteUser']>>>
    }
  }
  'admin.bulk_user_action': {
    methods: ["POST"]
    pattern: '/api/v1/admin/users/bulk-action'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['bulkUserAction']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['bulkUserAction']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['bulkUserAction']>>>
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
  'admin.create_game': {
    methods: ["POST"]
    pattern: '/api/v1/admin/games'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createGame']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createGame']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createGame']>>>
    }
  }
  'admin.update_game': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/games/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateGame']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateGame']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateGame']>>>
    }
  }
  'admin.delete_game': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/games/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteGame']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteGame']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteGame']>>>
    }
  }
  'admin.sync_igdb': {
    methods: ["POST"]
    pattern: '/api/v1/admin/games/sync-igdb'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').syncIgdbValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').syncIgdbValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['syncIgdb']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['syncIgdb']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['syncIgdb']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'games.repair_covers': {
    methods: ["POST"]
    pattern: '/api/v1/admin/games/repair-covers'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['repairCovers']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['repairCovers']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['repairCovers']>>>
    }
  }
  'games.repair_cracks': {
    methods: ["POST"]
    pattern: '/api/v1/admin/games/repair-cracks'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/games_controller').default['repairCracks']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/games_controller').default['repairCracks']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/games_controller').default['repairCracks']>>>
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
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').verifyBenchmarkValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').verifyBenchmarkValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['verifyBenchmark']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['verifyBenchmark']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['verifyBenchmark']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.update_benchmark': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/benchmarks/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateBenchmark']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateBenchmark']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateBenchmark']>>>
    }
  }
  'admin.delete_benchmark': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/benchmarks/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteBenchmark']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteBenchmark']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteBenchmark']>>>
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
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').upsertCrackValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').upsertCrackValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['upsertCrack']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['upsertCrack']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['upsertCrack']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.update_crack': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/cracks/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateCrack']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateCrack']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateCrack']>>>
    }
  }
  'admin.delete_crack': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/cracks/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteCrack']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteCrack']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteCrack']>>>
    }
  }
  'admin.crack_submissions.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/crack-submissions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['adminList']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['adminList']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['adminList']>>>
    }
  }
  'admin.crack_submissions.moderate': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/crack-submissions/:id/moderate'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['moderate']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['moderate']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['moderate']>>>
    }
  }
  'crack_submissions.admin_review': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/crack-submissions/:id/status'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['adminReview']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['adminReview']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['adminReview']>>>
    }
  }
  'crack_submissions.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/crack-submissions/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/crack_submissions_controller').default['destroy']>>>
    }
  }
  'admin.bulk_crack_submissions_action': {
    methods: ["POST"]
    pattern: '/api/v1/admin/crack-submissions/bulk-action'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['bulkCrackSubmissionsAction']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['bulkCrackSubmissionsAction']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['bulkCrackSubmissionsAction']>>>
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
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').createNotificationValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').createNotificationValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createNotification']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createNotification']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createNotification']>>> | { status: 422; response: { errors: SimpleError[] } }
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
  'admin.list_email_campaigns': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/communications/campaigns'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listEmailCampaigns']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listEmailCampaigns']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listEmailCampaigns']>>>
    }
  }
  'admin.dispatch_email_campaign': {
    methods: ["POST"]
    pattern: '/api/v1/admin/communications/campaigns'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin_validator').createMassCampaignValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin_validator').createMassCampaignValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['dispatchEmailCampaign']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['dispatchEmailCampaign']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['dispatchEmailCampaign']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.delete_email_campaign': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/communications/campaigns/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteEmailCampaign']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteEmailCampaign']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteEmailCampaign']>>>
    }
  }
  'admin.get_queue_stats': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/communications/queue-stats'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getQueueStats']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getQueueStats']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['getQueueStats']>>>
    }
  }
  'ads_and_ai_scraper.get_smtp_config': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/communications/smtp-config'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['getSmtpConfig']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['getSmtpConfig']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['getSmtpConfig']>>>
    }
  }
  'ads_and_ai_scraper.update_smtp_config': {
    methods: ["POST"]
    pattern: '/api/v1/admin/communications/smtp-config'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateSmtpConfig']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateSmtpConfig']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateSmtpConfig']>>>
    }
  }
  'ads_and_ai_scraper.resend_welcome_email': {
    methods: ["POST"]
    pattern: '/api/v1/admin/communications/resend-welcome'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['resendWelcomeEmail']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['resendWelcomeEmail']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['resendWelcomeEmail']>>>
    }
  }
  'admin.list_dropdown_options': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/dropdown-options'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listDropdownOptions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listDropdownOptions']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listDropdownOptions']>>>
    }
  }
  'admin.create_dropdown_option': {
    methods: ["POST"]
    pattern: '/api/v1/admin/dropdown-options'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createDropdownOption']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createDropdownOption']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createDropdownOption']>>>
    }
  }
  'admin.update_dropdown_option': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/dropdown-options/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateDropdownOption']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateDropdownOption']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateDropdownOption']>>>
    }
  }
  'admin.delete_dropdown_option': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/dropdown-options/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteDropdownOption']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteDropdownOption']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteDropdownOption']>>>
    }
  }
  'admin.list_threads': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/threads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listThreads']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listThreads']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listThreads']>>>
    }
  }
  'admin.create_thread': {
    methods: ["POST"]
    pattern: '/api/v1/admin/threads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createThread']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createThread']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createThread']>>>
    }
  }
  'admin.update_thread': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/threads/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateThread']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateThread']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['updateThread']>>>
    }
  }
  'admin.delete_thread': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/threads/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteThread']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteThread']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteThread']>>>
    }
  }
  'admin.list_community_posts': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/posts'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCommunityPosts']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCommunityPosts']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listCommunityPosts']>>>
    }
  }
  'admin.moderate_community_post': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/posts/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['moderateCommunityPost']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['moderateCommunityPost']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['moderateCommunityPost']>>>
    }
  }
  'admin.delete_community_post': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/posts/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteCommunityPost']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteCommunityPost']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteCommunityPost']>>>
    }
  }
  'admin.list_backups': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/backups'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listBackups']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listBackups']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['listBackups']>>>
    }
  }
  'admin.create_backup': {
    methods: ["POST"]
    pattern: '/api/v1/admin/backups'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createBackup']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createBackup']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['createBackup']>>>
    }
  }
  'admin.download_backup': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/backups/:id/download'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['downloadBackup']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['downloadBackup']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['downloadBackup']>>>
    }
  }
  'admin.restore_backup': {
    methods: ["POST"]
    pattern: '/api/v1/admin/backups/:id/restore'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['restoreBackup']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['restoreBackup']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['restoreBackup']>>>
    }
  }
  'admin.delete_backup': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/backups/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteBackup']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteBackup']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['deleteBackup']>>>
    }
  }
  'admin.reindex_seo': {
    methods: ["POST"]
    pattern: '/api/v1/admin/seo/reindex'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['reindexSeo']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['reindexSeo']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/admin_controller').default['reindexSeo']>>>
    }
  }
  'ads_and_ai_scraper.admin_list_ads': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/ads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['adminListAds']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['adminListAds']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['adminListAds']>>>
    }
  }
  'ads_and_ai_scraper.create_ad': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['createAd']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['createAd']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['createAd']>>>
    }
  }
  'ads_and_ai_scraper.update_ad': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/ads/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateAd']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateAd']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateAd']>>>
    }
  }
  'ads_and_ai_scraper.toggle_ad': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/ads/:id/toggle'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['toggleAd']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['toggleAd']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['toggleAd']>>>
    }
  }
  'ads_and_ai_scraper.delete_ad': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/ads/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteAd']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteAd']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteAd']>>>
    }
  }
  'ads_and_ai_scraper.bulk_ad_action': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ads/bulk-action'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['bulkAdAction']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['bulkAdAction']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['bulkAdAction']>>>
    }
  }
  'admin.ai_scraper.jobs.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/ai-scraper/jobs'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['listScrapeJobs']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['listScrapeJobs']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['listScrapeJobs']>>>
    }
  }
  'admin.ai_scraper.jobs.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/ai-scraper/jobs/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['getScrapeJob']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['getScrapeJob']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['getScrapeJob']>>>
    }
  }
  'admin.ai_scraper.jobs.update': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/ai-scraper/jobs/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateScrapeJob']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateScrapeJob']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateScrapeJob']>>>
    }
  }
  'admin.ai_scraper.preview': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ai-scraper/preview'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['previewScrapeUrl']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['previewScrapeUrl']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['previewScrapeUrl']>>>
    }
  }
  'admin.ai_scraper.publish': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ai-scraper/publish'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['publishScrapedContent']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['publishScrapedContent']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['publishScrapedContent']>>>
    }
  }
  'admin.ai_scraper.jobs.delete': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/ai-scraper/jobs/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteScrapeJob']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteScrapeJob']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteScrapeJob']>>>
    }
  }
  'ads_and_ai_scraper.bulk_delete_scrape_jobs': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ai-scraper/jobs/bulk-delete'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['bulkDeleteScrapeJobs']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['bulkDeleteScrapeJobs']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['bulkDeleteScrapeJobs']>>>
    }
  }
  'admin.ai_scraper.cron_feeds.list': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/ai-scraper/cron-feeds'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['listCronFeeds']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['listCronFeeds']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['listCronFeeds']>>>
    }
  }
  'admin.ai_scraper.cron_feeds.create': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ai-scraper/cron-feeds'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['createOrUpdateCronFeed']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['createOrUpdateCronFeed']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['createOrUpdateCronFeed']>>>
    }
  }
  'admin.ai_scraper.cron_feeds.update': {
    methods: ["PUT"]
    pattern: '/api/v1/admin/ai-scraper/cron-feeds/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateCronFeed']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateCronFeed']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['updateCronFeed']>>>
    }
  }
  'admin.ai_scraper.run_core_pipeline': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ai-scraper/run-core-pipeline'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['runCorePipeline']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['runCorePipeline']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['runCorePipeline']>>>
    }
  }
  'admin.ai_scraper.cron_feeds.run': {
    methods: ["POST"]
    pattern: '/api/v1/admin/ai-scraper/cron-feeds/:id/run'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['runCronFeedNow']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['runCronFeedNow']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['runCronFeedNow']>>>
    }
  }
  'admin.ai_scraper.cron_feeds.toggle': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/ai-scraper/cron-feeds/:id/toggle'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['toggleCronFeed']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['toggleCronFeed']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['toggleCronFeed']>>>
    }
  }
  'admin.ai_scraper.cron_feeds.delete': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/ai-scraper/cron-feeds/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteCronFeed']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteCronFeed']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/ads_and_ai_scraper_controller').default['deleteCronFeed']>>>
    }
  }
  'squad_rooms.admin_list_rooms': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/admin/squads'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminListRooms']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminListRooms']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminListRooms']>>>
    }
  }
  'squad_rooms.admin_update_room': {
    methods: ["PATCH"]
    pattern: '/api/v1/admin/squads/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminUpdateRoom']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminUpdateRoom']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminUpdateRoom']>>>
    }
  }
  'squad_rooms.admin_delete_room': {
    methods: ["DELETE"]
    pattern: '/api/v1/admin/squads/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminDeleteRoom']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminDeleteRoom']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminDeleteRoom']>>>
    }
  }
  'squad_rooms.admin_bulk_action': {
    methods: ["POST"]
    pattern: '/api/v1/admin/squads/bulk-action'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminBulkAction']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminBulkAction']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/squad_rooms_controller').default['adminBulkAction']>>>
    }
  }
}
