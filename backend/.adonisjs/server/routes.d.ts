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
    'users.watchlist': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'platform.stats': { paramsTuple?: []; params?: {} }
    'public.ads.list': { paramsTuple?: []; params?: {} }
    'public.ads.click': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'public.ai.check_post': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.featured': { paramsTuple?: []; params?: {} }
    'games.cracked_games': { paramsTuple?: []; params?: {} }
    'games.recommendations': { paramsTuple?: []; params?: {} }
    'games.top_rated': { paramsTuple?: []; params?: {} }
    'games.similar': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.parents_guide': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.reviews.list': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.get': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.trivia.list': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.set': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.remove': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.reviews.create': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.reviews.vote': { paramsTuple: [ParamValue]; params: {'reviewId': ParamValue} }
    'games.reviews.delete': { paramsTuple: [ParamValue]; params: {'reviewId': ParamValue} }
    'games.trivia.submit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.contribute_intel': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.cracks.list': { paramsTuple?: []; params?: {} }
    'public.dropdown_options': { paramsTuple?: []; params?: {} }
    'watchlist.me': { paramsTuple?: []; params?: {} }
    'watchlist.index': { paramsTuple?: []; params?: {} }
    'watchlist.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'watchlist.set': { paramsTuple?: []; params?: {} }
    'watchlist.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.search_igdb': { paramsTuple?: []; params?: {} }
    'games.popular_igdb': { paramsTuple?: []; params?: {} }
    'games.sync_igdb': { paramsTuple: [ParamValue]; params: {'igdbId': ParamValue} }
    'hardware.search': { paramsTuple?: []; params?: {} }
    'hardware.probe_match': { paramsTuple?: []; params?: {} }
    'hardware.evaluate_compatibility': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'hardware.watchlist_advisor': { paramsTuple?: []; params?: {} }
    'benchmarks.index': { paramsTuple?: []; params?: {} }
    'benchmarks.game_aggregates': { paramsTuple: [ParamValue]; params: {'gameId': ParamValue} }
    'benchmarks.store': { paramsTuple?: []; params?: {} }
    'telemetry.game_gpu': { paramsTuple: [ParamValue,ParamValue]; params: {'gameSlug': ParamValue,'gpuSlug': ParamValue} }
    'telemetry.compare_gpus': { paramsTuple: [ParamValue,ParamValue]; params: {'gpuA': ParamValue,'gpuB': ParamValue} }
    'telemetry.stutter_fix': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'community.boards': { paramsTuple?: []; params?: {} }
    'community.check_and_polish_post': { paramsTuple?: []; params?: {} }
    'community.latest_discussions': { paramsTuple?: []; params?: {} }
    'community.top_contributors': { paramsTuple?: []; params?: {} }
    'community.game_discussions': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.store_game_discussion': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.react_helpful': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.board_posts': { paramsTuple: [ParamValue]; params: {'boardSlug': ParamValue} }
    'community.feed': { paramsTuple?: []; params?: {} }
    'community.post_detail': { paramsTuple: [ParamValue]; params: {'postSlug': ParamValue} }
    'community.store_post': { paramsTuple?: []; params?: {} }
    'community.toggle_thread_subscription': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.get_thread_subscription_status': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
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
    'user_portal.update_profile': { paramsTuple?: []; params?: {} }
    'user_portal.change_password': { paramsTuple?: []; params?: {} }
    'user_portal.get_settings': { paramsTuple?: []; params?: {} }
    'user.watchlist': { paramsTuple?: []; params?: {} }
    'user_portal.update_settings': { paramsTuple?: []; params?: {} }
    'user_portal.get_port_alerts': { paramsTuple?: []; params?: {} }
    'user_portal.toggle_port_alert': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'user_portal.get_subscribed_threads': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.store': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.vote': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'public.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.avatars.list': { paramsTuple?: []; params?: {} }
    'public.notifications.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.playmates.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.create': { paramsTuple?: []; params?: {} }
    'squads.rooms.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.rooms.join': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.rooms.leave': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.rooms.messages': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.profile.get': { paramsTuple?: []; params?: {} }
    'squads.profile.save': { paramsTuple?: []; params?: {} }
    'admin.get_stats': { paramsTuple?: []; params?: {} }
    'admin.list_audit_logs': { paramsTuple?: []; params?: {} }
    'admin.create_audit_log': { paramsTuple?: []; params?: {} }
    'admin.delete_audit_log': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_users': { paramsTuple?: []; params?: {} }
    'admin.create_user': { paramsTuple?: []; params?: {} }
    'admin.update_user': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_user_role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.toggle_ban_user': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_user': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.bulk_user_action': { paramsTuple?: []; params?: {} }
    'admin.list_games': { paramsTuple?: []; params?: {} }
    'admin.create_game': { paramsTuple?: []; params?: {} }
    'admin.update_game': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_game': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.sync_igdb': { paramsTuple?: []; params?: {} }
    'games.repair_covers': { paramsTuple?: []; params?: {} }
    'games.repair_cracks': { paramsTuple?: []; params?: {} }
    'admin.list_benchmarks': { paramsTuple?: []; params?: {} }
    'admin.verify_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.cracks.list': { paramsTuple?: []; params?: {} }
    'admin.upsert_crack': { paramsTuple?: []; params?: {} }
    'admin.update_crack': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_crack': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.crack_submissions.list': { paramsTuple?: []; params?: {} }
    'admin.crack_submissions.moderate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crack_submissions.admin_review': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crack_submissions.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.bulk_crack_submissions_action': { paramsTuple?: []; params?: {} }
    'admin.list_notifications': { paramsTuple?: []; params?: {} }
    'admin.create_notification': { paramsTuple?: []; params?: {} }
    'admin.delete_notification': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_email_campaigns': { paramsTuple?: []; params?: {} }
    'admin.dispatch_email_campaign': { paramsTuple?: []; params?: {} }
    'admin.delete_email_campaign': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.get_queue_stats': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.get_smtp_config': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.update_smtp_config': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.resend_welcome_email': { paramsTuple?: []; params?: {} }
    'admin.list_dropdown_options': { paramsTuple?: []; params?: {} }
    'admin.create_dropdown_option': { paramsTuple?: []; params?: {} }
    'admin.update_dropdown_option': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_dropdown_option': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_threads': { paramsTuple?: []; params?: {} }
    'admin.create_thread': { paramsTuple?: []; params?: {} }
    'admin.update_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_community_posts': { paramsTuple?: []; params?: {} }
    'admin.moderate_community_post': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_community_post': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.list_backups': { paramsTuple?: []; params?: {} }
    'admin.create_backup': { paramsTuple?: []; params?: {} }
    'admin.download_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.restore_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.reindex_seo': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.admin_list_ads': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.create_ad': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.update_ad': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.toggle_ad': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.delete_ad': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.bulk_ad_action': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.list': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.jobs.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.preview': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.publish': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.bulk_delete_scrape_jobs': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.cron_feeds.list': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.cron_feeds.create': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.cron_feeds.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.run_core_pipeline': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.cron_feeds.run': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squad_rooms.admin_list_rooms': { paramsTuple?: []; params?: {} }
    'squad_rooms.admin_update_room': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squad_rooms.admin_delete_room': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squad_rooms.admin_bulk_action': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'auth.me': { paramsTuple?: []; params?: {} }
    'users.public_profile': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'users.watchlist': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'platform.stats': { paramsTuple?: []; params?: {} }
    'public.ads.list': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.featured': { paramsTuple?: []; params?: {} }
    'games.cracked_games': { paramsTuple?: []; params?: {} }
    'games.recommendations': { paramsTuple?: []; params?: {} }
    'games.top_rated': { paramsTuple?: []; params?: {} }
    'games.similar': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.parents_guide': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.reviews.list': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.get': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.trivia.list': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.cracks.list': { paramsTuple?: []; params?: {} }
    'public.dropdown_options': { paramsTuple?: []; params?: {} }
    'watchlist.me': { paramsTuple?: []; params?: {} }
    'watchlist.index': { paramsTuple?: []; params?: {} }
    'watchlist.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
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
    'community.get_thread_subscription_status': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'user_portal.get_overview': { paramsTuple?: []; params?: {} }
    'user_portal.get_benchmarks': { paramsTuple?: []; params?: {} }
    'user_portal.get_discussions': { paramsTuple?: []; params?: {} }
    'user_portal.get_notifications': { paramsTuple?: []; params?: {} }
    'user_portal.get_settings': { paramsTuple?: []; params?: {} }
    'user.watchlist': { paramsTuple?: []; params?: {} }
    'user_portal.get_port_alerts': { paramsTuple?: []; params?: {} }
    'user_portal.get_subscribed_threads': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.avatars.list': { paramsTuple?: []; params?: {} }
    'public.notifications.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.playmates.list': { paramsTuple?: []; params?: {} }
    'squads.profile.get': { paramsTuple?: []; params?: {} }
    'admin.get_stats': { paramsTuple?: []; params?: {} }
    'admin.list_audit_logs': { paramsTuple?: []; params?: {} }
    'admin.list_users': { paramsTuple?: []; params?: {} }
    'admin.list_games': { paramsTuple?: []; params?: {} }
    'admin.list_benchmarks': { paramsTuple?: []; params?: {} }
    'admin.cracks.list': { paramsTuple?: []; params?: {} }
    'admin.crack_submissions.list': { paramsTuple?: []; params?: {} }
    'admin.list_notifications': { paramsTuple?: []; params?: {} }
    'admin.list_email_campaigns': { paramsTuple?: []; params?: {} }
    'admin.get_queue_stats': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.get_smtp_config': { paramsTuple?: []; params?: {} }
    'admin.list_dropdown_options': { paramsTuple?: []; params?: {} }
    'admin.list_threads': { paramsTuple?: []; params?: {} }
    'admin.list_community_posts': { paramsTuple?: []; params?: {} }
    'admin.list_backups': { paramsTuple?: []; params?: {} }
    'admin.download_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.admin_list_ads': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.list': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.list': { paramsTuple?: []; params?: {} }
    'squad_rooms.admin_list_rooms': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'auth.me': { paramsTuple?: []; params?: {} }
    'users.public_profile': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'users.watchlist': { paramsTuple: [ParamValue]; params: {'identifier': ParamValue} }
    'platform.stats': { paramsTuple?: []; params?: {} }
    'public.ads.list': { paramsTuple?: []; params?: {} }
    'games.index': { paramsTuple?: []; params?: {} }
    'games.featured': { paramsTuple?: []; params?: {} }
    'games.cracked_games': { paramsTuple?: []; params?: {} }
    'games.recommendations': { paramsTuple?: []; params?: {} }
    'games.top_rated': { paramsTuple?: []; params?: {} }
    'games.similar': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.parents_guide': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'games.reviews.list': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.get': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.watchlist.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.trivia.list': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.show': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'public.cracks.list': { paramsTuple?: []; params?: {} }
    'public.dropdown_options': { paramsTuple?: []; params?: {} }
    'watchlist.me': { paramsTuple?: []; params?: {} }
    'watchlist.index': { paramsTuple?: []; params?: {} }
    'watchlist.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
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
    'community.get_thread_subscription_status': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'user_portal.get_overview': { paramsTuple?: []; params?: {} }
    'user_portal.get_benchmarks': { paramsTuple?: []; params?: {} }
    'user_portal.get_discussions': { paramsTuple?: []; params?: {} }
    'user_portal.get_notifications': { paramsTuple?: []; params?: {} }
    'user_portal.get_settings': { paramsTuple?: []; params?: {} }
    'user.watchlist': { paramsTuple?: []; params?: {} }
    'user_portal.get_port_alerts': { paramsTuple?: []; params?: {} }
    'user_portal.get_subscribed_threads': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.crack_submissions.index': { paramsTuple?: []; params?: {} }
    'public.avatars.list': { paramsTuple?: []; params?: {} }
    'public.notifications.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.list': { paramsTuple?: []; params?: {} }
    'squads.rooms.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.playmates.list': { paramsTuple?: []; params?: {} }
    'squads.profile.get': { paramsTuple?: []; params?: {} }
    'admin.get_stats': { paramsTuple?: []; params?: {} }
    'admin.list_audit_logs': { paramsTuple?: []; params?: {} }
    'admin.list_users': { paramsTuple?: []; params?: {} }
    'admin.list_games': { paramsTuple?: []; params?: {} }
    'admin.list_benchmarks': { paramsTuple?: []; params?: {} }
    'admin.cracks.list': { paramsTuple?: []; params?: {} }
    'admin.crack_submissions.list': { paramsTuple?: []; params?: {} }
    'admin.list_notifications': { paramsTuple?: []; params?: {} }
    'admin.list_email_campaigns': { paramsTuple?: []; params?: {} }
    'admin.get_queue_stats': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.get_smtp_config': { paramsTuple?: []; params?: {} }
    'admin.list_dropdown_options': { paramsTuple?: []; params?: {} }
    'admin.list_threads': { paramsTuple?: []; params?: {} }
    'admin.list_community_posts': { paramsTuple?: []; params?: {} }
    'admin.list_backups': { paramsTuple?: []; params?: {} }
    'admin.download_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.admin_list_ads': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.list': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.jobs.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.list': { paramsTuple?: []; params?: {} }
    'squad_rooms.admin_list_rooms': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.register': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'auth.update_hardware_profile': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'public.ads.click': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'public.ai.check_post': { paramsTuple?: []; params?: {} }
    'games.watchlist.set': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.reviews.create': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.reviews.vote': { paramsTuple: [ParamValue]; params: {'reviewId': ParamValue} }
    'games.trivia.submit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.contribute_intel': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'watchlist.set': { paramsTuple?: []; params?: {} }
    'games.sync_igdb': { paramsTuple: [ParamValue]; params: {'igdbId': ParamValue} }
    'hardware.probe_match': { paramsTuple?: []; params?: {} }
    'hardware.evaluate_compatibility': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'hardware.watchlist_advisor': { paramsTuple?: []; params?: {} }
    'benchmarks.store': { paramsTuple?: []; params?: {} }
    'community.check_and_polish_post': { paramsTuple?: []; params?: {} }
    'community.store_game_discussion': { paramsTuple: [ParamValue]; params: {'gameSlug': ParamValue} }
    'community.react_helpful': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.store_post': { paramsTuple?: []; params?: {} }
    'community.toggle_thread_subscription': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.store_comment': { paramsTuple: [ParamValue]; params: {'postId': ParamValue} }
    'community.vote': { paramsTuple?: []; params?: {} }
    'calculators.bottleneck': { paramsTuple?: []; params?: {} }
    'calculators.psu': { paramsTuple?: []; params?: {} }
    'calculators.display_bandwidth': { paramsTuple?: []; params?: {} }
    'user_portal.change_password': { paramsTuple?: []; params?: {} }
    'user_portal.toggle_port_alert': { paramsTuple: [ParamValue]; params: {'slug': ParamValue} }
    'user.crack_submissions.store': { paramsTuple?: []; params?: {} }
    'user.crack_submissions.vote': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.rooms.create': { paramsTuple?: []; params?: {} }
    'squads.rooms.join': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.rooms.leave': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.rooms.messages': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squads.profile.save': { paramsTuple?: []; params?: {} }
    'admin.create_audit_log': { paramsTuple?: []; params?: {} }
    'admin.create_user': { paramsTuple?: []; params?: {} }
    'admin.bulk_user_action': { paramsTuple?: []; params?: {} }
    'admin.create_game': { paramsTuple?: []; params?: {} }
    'admin.sync_igdb': { paramsTuple?: []; params?: {} }
    'games.repair_covers': { paramsTuple?: []; params?: {} }
    'games.repair_cracks': { paramsTuple?: []; params?: {} }
    'admin.upsert_crack': { paramsTuple?: []; params?: {} }
    'admin.bulk_crack_submissions_action': { paramsTuple?: []; params?: {} }
    'admin.create_notification': { paramsTuple?: []; params?: {} }
    'admin.dispatch_email_campaign': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.update_smtp_config': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.resend_welcome_email': { paramsTuple?: []; params?: {} }
    'admin.create_dropdown_option': { paramsTuple?: []; params?: {} }
    'admin.create_thread': { paramsTuple?: []; params?: {} }
    'admin.create_backup': { paramsTuple?: []; params?: {} }
    'admin.restore_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.reindex_seo': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.create_ad': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.bulk_ad_action': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.preview': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.publish': { paramsTuple?: []; params?: {} }
    'ads_and_ai_scraper.bulk_delete_scrape_jobs': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.cron_feeds.create': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.run_core_pipeline': { paramsTuple?: []; params?: {} }
    'admin.ai_scraper.cron_feeds.run': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squad_rooms.admin_bulk_action': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'games.watchlist.remove': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'games.reviews.delete': { paramsTuple: [ParamValue]; params: {'reviewId': ParamValue} }
    'watchlist.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_audit_log': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_user': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_game': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_crack': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crack_submissions.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_notification': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_email_campaign': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_dropdown_option': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_community_post': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.delete_backup': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.delete_ad': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.jobs.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.delete': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squad_rooms.admin_delete_room': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'user_portal.mark_notification_read': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'user_portal.update_rig_profile': { paramsTuple?: []; params?: {} }
    'user.avatar.update': { paramsTuple?: []; params?: {} }
    'user_portal.update_profile': { paramsTuple?: []; params?: {} }
    'squads.rooms.status': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_user_role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.toggle_ban_user': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.verify_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.crack_submissions.moderate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'crack_submissions.admin_review': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.moderate_community_post': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.toggle_ad': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.toggle': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'squad_rooms.admin_update_room': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'user_portal.update_settings': { paramsTuple?: []; params?: {} }
    'admin.update_user': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_game': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_benchmark': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_crack': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_dropdown_option': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.update_thread': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'ads_and_ai_scraper.update_ad': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.jobs.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.ai_scraper.cron_feeds.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}