import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.me': { paramsTuple?: []; params?: {} }
    'auth.update_hardware_profile': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'users.public_profile': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'platform.stats': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.featured': { paramsTuple?: []; params?: {} }
    'games.cracked_games': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.cracks.list': { paramsTuple?: []; params?: {} }
    'public.dropdown_options': { paramsTuple?: []; params?: {} }
    'games.search_igdb': { paramsTuple?: []; params?: {} }
    'games.popular_igdb': { paramsTuple?: []; params?: {} }
    'games.sync_igdb': { paramsTuple: [ParamValue]; params: {'igdbId': ParamValue} }
    'hardware.search': { paramsTuple?: []; params?: {} }
    'hardware.probe_match': { paramsTuple?: []; params?: {} }
    'hardware.evaluate_compatibility': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'benchmarks.index': { paramsTuple?: []; params?: {} }
    'benchmarks.game_aggregates': { paramsTuple: [ParamValue]; params: {'gameId': ParamValue} }
    'benchmarks.store': { paramsTuple?: []; params?: {} }
    'telemetry.game_gpu': { paramsTuple: [ParamValue,ParamValue]; params: {'gameSlug': ParamValue,'gpuSlug': ParamValue} }
    'telemetry.compare_gpus': { paramsTuple: [ParamValue,ParamValue]; params: {'gpuA': ParamValue,'gpuB': ParamValue} }
    'telemetry.stutter_fix': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'community.boards': { paramsTuple?: []; params?: {} }
    'community.latest_discussions': { paramsTuple?: []; params?: {} }
    'community.top_contributors': { paramsTuple?: []; params?: {} }
    'community.game_discussions': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.store_game_discussion': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.react_helpful': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.board_posts': { paramsTuple: [ParamValue]; params: {'boardSlug': ParamValue} }
    'community.feed': { paramsTuple?: []; params?: {} }
    'community.post_detail': { paramsTuple: [ParamValue]; params: {'postSlug': ParamValue} }
    'community.store_post': { paramsTuple?: []; params?: {} }
    'community.store_comment': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.vote': { paramsTuple?: []; params?: {} }
    'calculators.bottleneck': { paramsTuple?: []; params?: {} }
    'calculators.psu': { paramsTuple?: []; params?: {} }
    'calculators.display_bandwidth': { paramsTuple?: []; params?: {} }
    'user_portal.get_overview': { paramsTuple?: []; params?: {} }
    'user_portal.get_benchmarks': { paramsTuple?: []; params?: {} }
    'user_portal.get_discussions': { paramsTuple?: []; params?: {} }
    'user_portal.get_notifications': { paramsTuple?: []; params?: {} }
    'user_portal.mark_notification_read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'user_portal.update_rig_profile': { paramsTuple?: []; params?: {} }
    'user.avatar.update': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.store': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.vote': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'public.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.avatars.list': { paramsTuple?: []; params?: {} }
    'admin.get_stats': { paramsTuple?: []; params?: {} }
    'admin.list_audit_logs': { paramsTuple?: []; params?: {} }
    'admin.list_users': { paramsTuple?: []; params?: {} }
    'admin.update_user_role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_games': { paramsTuple?: []; params?: {} }
    'admin.sync_igdb': { paramsTuple?: []; params?: {} }
    'admin.list_benchmarks': { paramsTuple?: []; params?: {} }
    'admin.verify_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.cracks.list': { paramsTuple?: []; params?: {} }
    'admin.upsert_crack': { paramsTuple?: []; params?: {} }
    'admin.crack_submissions.moderate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_notifications': { paramsTuple?: []; params?: {} }
    'admin.create_notification': { paramsTuple?: []; params?: {} }
    'admin.delete_notification': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_dropdown_options': { paramsTuple?: []; params?: {} }
    'admin.create_dropdown_option': { paramsTuple?: []; params?: {} }
    'admin.delete_dropdown_option': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_threads': { paramsTuple?: []; params?: {} }
    'admin.create_thread': { paramsTuple?: []; params?: {} }
    'admin.update_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'auth.me': { paramsTuple?: []; params?: {} }
    'users.public_profile': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'platform.stats': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.featured': { paramsTuple?: []; params?: {} }
    'games.cracked_games': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.cracks.list': { paramsTuple?: []; params?: {} }
    'public.dropdown_options': { paramsTuple?: []; params?: {} }
    'games.search_igdb': { paramsTuple?: []; params?: {} }
    'games.popular_igdb': { paramsTuple?: []; params?: {} }
    'hardware.search': { paramsTuple?: []; params?: {} }
    'benchmarks.index': { paramsTuple?: []; params?: {} }
    'benchmarks.game_aggregates': { paramsTuple: [ParamValue]; params: {'gameId': ParamValue} }
    'telemetry.game_gpu': { paramsTuple: [ParamValue,ParamValue]; params: {'gameSlug': ParamValue,'gpuSlug': ParamValue} }
    'telemetry.compare_gpus': { paramsTuple: [ParamValue,ParamValue]; params: {'gpuA': ParamValue,'gpuB': ParamValue} }
    'telemetry.stutter_fix': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'community.boards': { paramsTuple?: []; params?: {} }
    'community.latest_discussions': { paramsTuple?: []; params?: {} }
    'community.top_contributors': { paramsTuple?: []; params?: {} }
    'community.game_discussions': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.board_posts': { paramsTuple: [ParamValue]; params: {'boardSlug': ParamValue} }
    'community.feed': { paramsTuple?: []; params?: {} }
    'community.post_detail': { paramsTuple: [ParamValue]; params: {'postSlug': ParamValue} }
    'user_portal.get_overview': { paramsTuple?: []; params?: {} }
    'user_portal.get_benchmarks': { paramsTuple?: []; params?: {} }
    'user_portal.get_discussions': { paramsTuple?: []; params?: {} }
    'user_portal.get_notifications': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.avatars.list': { paramsTuple?: []; params?: {} }
    'admin.get_stats': { paramsTuple?: []; params?: {} }
    'admin.list_audit_logs': { paramsTuple?: []; params?: {} }
    'admin.list_users': { paramsTuple?: []; params?: {} }
    'admin.list_games': { paramsTuple?: []; params?: {} }
    'admin.list_benchmarks': { paramsTuple?: []; params?: {} }
    'admin.cracks.list': { paramsTuple?: []; params?: {} }
    'admin.list_notifications': { paramsTuple?: []; params?: {} }
    'admin.list_dropdown_options': { paramsTuple?: []; params?: {} }
    'admin.list_threads': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'auth.me': { paramsTuple?: []; params?: {} }
    'users.public_profile': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'platform.stats': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.featured': { paramsTuple?: []; params?: {} }
    'games.cracked_games': { paramsTuple?: []; params?: {} }
    'games.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.cracks.list': { paramsTuple?: []; params?: {} }
    'public.dropdown_options': { paramsTuple?: []; params?: {} }
    'games.search_igdb': { paramsTuple?: []; params?: {} }
    'games.popular_igdb': { paramsTuple?: []; params?: {} }
    'hardware.search': { paramsTuple?: []; params?: {} }
    'benchmarks.index': { paramsTuple?: []; params?: {} }
    'benchmarks.game_aggregates': { paramsTuple: [ParamValue]; params: {'gameId': ParamValue} }
    'telemetry.game_gpu': { paramsTuple: [ParamValue,ParamValue]; params: {'gameSlug': ParamValue,'gpuSlug': ParamValue} }
    'telemetry.compare_gpus': { paramsTuple: [ParamValue,ParamValue]; params: {'gpuA': ParamValue,'gpuB': ParamValue} }
    'telemetry.stutter_fix': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'community.boards': { paramsTuple?: []; params?: {} }
    'community.latest_discussions': { paramsTuple?: []; params?: {} }
    'community.top_contributors': { paramsTuple?: []; params?: {} }
    'community.game_discussions': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.board_posts': { paramsTuple: [ParamValue]; params: {'boardSlug': ParamValue} }
    'community.feed': { paramsTuple?: []; params?: {} }
    'community.post_detail': { paramsTuple: [ParamValue]; params: {'postSlug': ParamValue} }
    'user_portal.get_overview': { paramsTuple?: []; params?: {} }
    'user_portal.get_benchmarks': { paramsTuple?: []; params?: {} }
    'user_portal.get_discussions': { paramsTuple?: []; params?: {} }
    'user_portal.get_notifications': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.avatars.list': { paramsTuple?: []; params?: {} }
    'admin.get_stats': { paramsTuple?: []; params?: {} }
    'admin.list_audit_logs': { paramsTuple?: []; params?: {} }
    'admin.list_users': { paramsTuple?: []; params?: {} }
    'admin.list_games': { paramsTuple?: []; params?: {} }
    'admin.list_benchmarks': { paramsTuple?: []; params?: {} }
    'admin.cracks.list': { paramsTuple?: []; params?: {} }
    'admin.list_notifications': { paramsTuple?: []; params?: {} }
    'admin.list_dropdown_options': { paramsTuple?: []; params?: {} }
    'admin.list_threads': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.update_hardware_profile': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'games.sync_igdb': { paramsTuple: [ParamValue]; params: {'igdbId': ParamValue} }
    'hardware.probe_match': { paramsTuple?: []; params?: {} }
    'hardware.evaluate_compatibility': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'benchmarks.store': { paramsTuple?: []; params?: {} }
    'community.store_game_discussion': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.react_helpful': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.store_post': { paramsTuple?: []; params?: {} }
    'community.store_comment': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.vote': { paramsTuple?: []; params?: {} }
    'calculators.bottleneck': { paramsTuple?: []; params?: {} }
    'calculators.psu': { paramsTuple?: []; params?: {} }
    'calculators.display_bandwidth': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.store': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.vote': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.sync_igdb': { paramsTuple?: []; params?: {} }
    'admin.upsert_crack': { paramsTuple?: []; params?: {} }
    'admin.create_notification': { paramsTuple?: []; params?: {} }
    'admin.create_dropdown_option': { paramsTuple?: []; params?: {} }
    'admin.create_thread': { paramsTuple?: []; params?: {} }
  }
  PATCH: {
    'user_portal.mark_notification_read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'user_portal.update_rig_profile': { paramsTuple?: []; params?: {} }
    'user.avatar.update': { paramsTuple?: []; params?: {} }
    'admin.update_user_role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.verify_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.crack_submissions.moderate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'admin.delete_notification': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_dropdown_option': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'admin.update_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}