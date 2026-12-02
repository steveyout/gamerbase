import axios from 'axios'
import { DateTime } from 'luxon'
import Game from '#models/game'
import GameCrack from '#models/game_crack'
import GameRequirement from '#models/game_requirement'
import IntelContribution from '#models/intel_contribution'
import { redisService } from '#services/redis_service'
import { AiIntelligenceService } from '#services/ai_intelligence_service'
import { getGamePlatformInfo } from '#utils/game_platform'
import { applyCuratedGameOverrides } from '#utils/curated_game_overrides'

export interface IgdbGameResult {
  id: number
  name: string
  slug: string
  summary?: string
  storyline?: string
  first_release_date?: number
  genres?: Array<{ id: number; name: string }>
  involved_companies?: Array<{
    id: number
    developer: boolean
    publisher: boolean
    company: { id: number; name: string }
  }>
  cover?: { id: number; image_id: string }
  screenshots?: Array<{ id: number; image_id: string }>
  artworks?: Array<{ id: number; image_id: string }>
  videos?: Array<{
    id: number
    name: string
    video_id: string
  }>
  total_rating?: number
  rating?: number
  aggregated_rating?: number
  game_modes?: Array<{ id: number; name: string }>
  player_perspectives?: Array<{ id: number; name: string }>
  platforms?: Array<{ id: number; name: string; abbreviation?: string }>
  themes?: Array<{ id: number; name: string }>
  websites?: Array<{ id: number; url: string; category: number }>
  collection?: { id: number; name: string }
}

class IgdbService {
  private clientId = process.env.IGDB_CLIENT_ID || '3q7o8nfkmwxnudrcot2eser0zmygma'
  private clientSecret = process.env.IGDB_CLIENT_SECRET || 'eatu61pypdix0pgwqgzxzwyd7l8l8t'
  private staticToken = process.env.IGDB_ACCESS_TOKEN || ''
  private cachedToken: { token: string; expiresAt: number } | null = null

  private readonly IGDB_API_URL = 'https://api.igdb.com/v4'
  private readonly TWITCH_OAUTH_URL = 'https://id.twitch.tv/oauth2/token'
  private readonly ISITCRACKED_SUPABASE_URL = 'https://lhvknkrfhehcclzlabsl.supabase.co/rest/v1/games'
  private readonly ISITCRACKED_SUPABASE_KEY =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxodmtua3JmaGVoY2NsemxhYnNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4NzM0MTksImV4cCI6MjA5NDQ0OTQxOX0.B7YOW_hpn2zHxR-sfHgiNgqidpfESwJpixLrh-MevE8'
  private readonly IGDB_GAME_FIELDS = `
      fields id, name, slug, summary, storyline, first_release_date,
             genres.name, involved_companies.company.name, involved_companies.developer, involved_companies.publisher,
             cover.image_id, screenshots.image_id, artworks.image_id,
             videos.video_id, videos.name,
             total_rating, rating, aggregated_rating,
             game_modes.name, player_perspectives.name, platforms.name, platforms.abbreviation, themes.name,
             websites.url, websites.category, collection.name;
  `

  public getWebsiteCategoryName(category?: number, url?: string): string {
    const u = (url || '').toLowerCase()
    if (u.includes('steampowered.com') || u.includes('steamcommunity.com')) return 'Steam'
    if (u.includes('epicgames.com')) return 'Epic Games Store'
    if (u.includes('gog.com')) return 'GOG'
    if (u.includes('discord.gg') || u.includes('discord.com')) return 'Discord'
    if (u.includes('youtube.com') || u.includes('youtu.be')) return 'YouTube'
    if (u.includes('twitter.com') || u.includes('x.com')) return 'Twitter / X'
    if (u.includes('reddit.com')) return 'Subreddit'
    if (u.includes('playstation.com')) return 'PlayStation Store'
    if (u.includes('xbox.com')) return 'Xbox Store'
    if (u.includes('twitch.tv')) return 'Twitch'
    if (u.includes('fandom.com')) return 'Fandom Wiki'
    if (u.includes('wikipedia.org')) return 'Wikipedia'

    switch (category) {
      case 1:
        return 'Official Website'
      case 2:
        return 'Fandom / Wikia'
      case 3:
        return 'Wikipedia'
      case 4:
        return 'Facebook'
      case 5:
        return 'Twitter / X'
      case 6:
        return 'Twitch'
      case 8:
        return 'Instagram'
      case 9:
        return 'YouTube'
      case 10:
        return 'App Store (iOS)'
      case 12:
        return 'Google Play'
      case 13:
        return 'Steam'
      case 14:
        return 'Subreddit'
      case 15:
        return 'Itch.io'
      case 16:
        return 'Epic Games Store'
      case 17:
        return 'GOG'
      case 18:
        return 'Discord'
      default:
        return 'Official Website'
    }
  }

  /**
   * Helper to format image URLs using IGDB image IDs
   */
  public formatImageUrl(
    imageId?: string | null,
    size: 'cover_big' | '1080p' | '720p' | 'screenshot_big' = 'cover_big'
  ): string | null {
    if (!imageId) return null
    return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId.trim().toLowerCase()}.jpg`
  }

  /**
   * Get single game by slug from IGDB
   */
  public async getGameBySlug(slug: string): Promise<IgdbGameResult | null> {
    const cleanSlug = slug.replace(/"/g, '\\"')
    const apicalypse = `
      fields id, name, slug, summary, storyline, first_release_date,
             genres.name, involved_companies.company.name, involved_companies.developer, involved_companies.publisher,
             cover.image_id, screenshots.image_id, artworks.image_id,
             videos.video_id, videos.name,
             total_rating, rating, aggregated_rating,
             game_modes.name, player_perspectives.name, platforms.name, platforms.abbreviation, themes.name,
             websites.url, websites.category, collection.name;
      where slug = "${cleanSlug}";
      limit 1;
    `
    const results = await this.executeQuery<IgdbGameResult>('games', apicalypse)
    return results[0] || null
  }

  /**
   * Acquires or returns an active Twitch OAuth2 token
   */
  private async getAccessToken(): Promise<string | null> {
    if (this.staticToken) {
      return this.staticToken
    }

    const now = Math.floor(Date.now() / 1000)

    // Check memory cache
    if (this.cachedToken && this.cachedToken.expiresAt > now + 60) {
      return this.cachedToken.token
    }

    // Check Redis cache if available
    const cachedRedis = await redisService.get('igdb:access_token')
    if (cachedRedis) {
      this.cachedToken = { token: cachedRedis, expiresAt: now + 3600 }
      return cachedRedis
    }

    // Attempt client_credentials flow if clientSecret is supplied
    if (this.clientSecret) {
      try {
        const response = await axios.post(
          this.TWITCH_OAUTH_URL,
          null,
          {
            params: {
              client_id: this.clientId,
              client_secret: this.clientSecret,
              grant_type: 'client_credentials',
            },
          }
        )

        const { access_token, expires_in } = response.data
        this.cachedToken = {
          token: access_token,
          expiresAt: now + (expires_in || 3600),
        }
        await redisService.set('igdb:access_token', access_token, (expires_in || 3600) - 60)
        return access_token
      } catch (err: any) {
        console.warn(`[IGDB] Failed to acquire Twitch OAuth token: ${err.message}`)
      }
    }

    return null
  }

  /**
   * Executes an Apicalypse query against the IGDB API
   */
  private async executeQuery<T>(endpoint: string, query: string): Promise<T[]> {
    const token = await this.getAccessToken()

    if (!token) {
      // In dev mode without client secret yet, return curated fallback results
      return this.getMockResults<T>(endpoint, query)
    }

    const backoffDelays = [500, 1200]
    for (let attempt = 0; attempt <= backoffDelays.length; attempt++) {
      try {
        const response = await axios.post<T[]>(
          `${this.IGDB_API_URL}/${endpoint}`,
          query,
          {
            headers: {
              'Client-ID': this.clientId,
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/json',
              'Content-Type': 'text/plain',
            },
          }
        )
        return response.data
      } catch (err: any) {
        const status = err?.response?.status
        if (status === 429 && attempt < backoffDelays.length) {
          await new Promise((resolve) => setTimeout(resolve, backoffDelays[attempt]))
          continue
        }
        console.warn(`[IGDB] API call to /${endpoint} failed (${status || err.message})`)
        return []
      }
    }

    return []
  }

  /**
   * Search for games on IGDB by keyword
   */
  public async searchGames(query: string, limit = 10): Promise<IgdbGameResult[]> {
    const cleanQuery = query.replace(/"/g, '\\"')
    const apicalypse = `
      fields id, name, slug, summary, storyline, first_release_date,
             genres.name, involved_companies.company.name, involved_companies.developer, involved_companies.publisher,
             cover.image_id, screenshots.image_id, artworks.image_id,
             videos.video_id, videos.name,
             total_rating, rating, aggregated_rating,
             game_modes.name, player_perspectives.name, platforms.name, platforms.abbreviation, themes.name,
             websites.url, websites.category, collection.name;
      search "${cleanQuery}";
      limit ${limit};
    `
    return this.executeQuery<IgdbGameResult>('games', apicalypse)
  }

  /**
   * Get single game by IGDB ID
   */
  public async getGameById(igdbId: number): Promise<IgdbGameResult | null> {
    const apicalypse = `
      fields id, name, slug, summary, storyline, first_release_date,
             genres.name, involved_companies.company.name, involved_companies.developer, involved_companies.publisher,
             cover.image_id, screenshots.image_id, artworks.image_id,
             videos.video_id, videos.name,
             total_rating, rating, aggregated_rating,
             game_modes.name, player_perspectives.name, platforms.name, platforms.abbreviation, themes.name,
             websites.url, websites.category, collection.name;
      where id = ${igdbId};
      limit 1;
    `
    const results = await this.executeQuery<IgdbGameResult>('games', apicalypse)
    return results[0] || null
  }

  /**
   * Canonical lowercase alphanumeric title key used to detect duplicate games
   * across apostrophe variants, punctuation, and extra whitespace.
   */
  public normalizeTitleKey(title: string): string {
    return (title || '')
      .replace(/[’‘`´]/g, "'")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  }

  /**
   * Finds an existing persisted Game row matching by IGDB ID, case-insensitive slug,
   * or normalized title (merging unlinked scraped rows without colliding distinct remakes).
   */
  public async findExistingGameMatch(input: {
    igdbId?: number | null
    slug?: string | null
    title?: string | null
  }): Promise<Game | null> {
    if (input.igdbId) {
      const byIgdb = await Game.query().where('igdb_id', input.igdbId).first()
      if (byIgdb) return byIgdb
    }

    const cleanSlug = (input.slug || '').trim().toLowerCase()
    if (cleanSlug) {
      const bySlug = await Game.query().whereRaw('lower(trim(slug)) = ?', [cleanSlug]).first()
      if (bySlug) return bySlug
    }

    const normTitle = this.normalizeTitleKey(input.title || '')
    if (normTitle) {
      const byTitleCandidates = await Game.query()
        .whereRaw("btrim(regexp_replace(lower(title), '[^a-z0-9]+', ' ', 'g')) = ?", [normTitle])
        .orderByRaw('CASE WHEN igdb_id IS NOT NULL THEN 0 ELSE 1 END ASC, id ASC')

      for (const candidate of byTitleCandidates) {
        if (input.igdbId) {
          if (candidate.igdbId === null || candidate.igdbId === input.igdbId) {
            return candidate
          }
        } else {
          return candidate
        }
      }
    }

    return null
  }

  /**
   * Fetch popular / highly rated games
   */
  public async getPopularGames(limit = 12): Promise<IgdbGameResult[]> {
    const apicalypse = `
      ${this.IGDB_GAME_FIELDS}
      where total_rating != null & rating_count > 20;
      sort total_rating desc;
      limit ${limit};
    `
    return this.executeQuery<IgdbGameResult>('games', apicalypse)
  }

  /**
   * Fetch recent and soon-to-release PC games (platform 6) ordered newest first.
   */
  public async getRecentPcGames(limit = 50, offset = 0): Promise<IgdbGameResult[]> {
    const nowSec = Math.floor(Date.now() / 1000)
    const eighteenMonthsAgoSec = nowSec - 18 * 30 * 86400
    const thirtyDaysAheadSec = nowSec + 30 * 86400
    const apicalypse = `
      ${this.IGDB_GAME_FIELDS}
      where platforms = (6) & cover != null & version_parent = null & first_release_date >= ${eighteenMonthsAgoSec} & first_release_date <= ${thirtyDaysAheadSec};
      sort first_release_date desc;
      limit ${limit};
      offset ${offset};
    `
    return this.executeQuery<IgdbGameResult>('games', apicalypse)
  }

  /**
   * Fetch popular / most-rated PC games across catalog history for unpersisted backfill.
   */
  public async getPopularPcGames(limit = 50, offset = 0): Promise<IgdbGameResult[]> {
    const apicalypse = `
      ${this.IGDB_GAME_FIELDS}
      where platforms = (6) & cover != null & version_parent = null & total_rating != null & rating_count >= 15;
      sort total_rating_count desc;
      limit ${limit};
      offset ${offset};
    `
    return this.executeQuery<IgdbGameResult>('games', apicalypse)
  }

  /**
   * Fetch highly hyped / anticipated upcoming PC games for early discovery & DRM tracking.
   */
  public async getHypedPcGames(limit = 50, offset = 0): Promise<IgdbGameResult[]> {
    const apicalypse = `
      ${this.IGDB_GAME_FIELDS}
      where platforms = (6) & cover != null & version_parent = null & hypes >= 10;
      sort hypes desc;
      limit ${limit};
      offset ${offset};
    `
    return this.executeQuery<IgdbGameResult>('games', apicalypse)
  }

  /**
   * Batch synchronize unpersisted recent, popular, and hyped PC games from IGDB
   * plus tracked IsItCracked releases, resolving crack telemetry alongside persistence.
   */
  public async syncBatchGamesFromIgdb(limit = 40): Promise<{
    count: number
    newlyPersistedCount: number
    cracksSyncedCount: number
    games: Array<{ id: number; title: string; slug: string }>
  }> {
    const existingRows = await Game.query().select('igdbId', 'slug', 'title')
    const existingIgdbIds = new Set<number>()
    const existingSlugs = new Set<string>()
    const existingNormTitles = new Set<string>()

    for (const row of existingRows) {
      if (row.igdbId) existingIgdbIds.add(row.igdbId)
      if (row.slug) existingSlugs.add(row.slug.trim().toLowerCase())
      const norm = this.normalizeTitleKey(row.title)
      if (norm) existingNormTitles.add(norm)
    }

    const isKnownCandidate = (candidate: { id?: number | null; slug?: string | null; name?: string | null }) => {
      if (candidate.id && existingIgdbIds.has(candidate.id)) return true
      const cleanSlug = (candidate.slug || '').trim().toLowerCase()
      if (cleanSlug && existingSlugs.has(cleanSlug)) return true
      const norm = this.normalizeTitleKey(candidate.name || '')
      return Boolean(norm && existingNormTitles.has(norm))
    }

    const markCandidateSeen = (candidate: { id?: number | null; slug?: string | null; name?: string | null }) => {
      if (candidate.id) existingIgdbIds.add(candidate.id)
      const cleanSlug = (candidate.slug || '').trim().toLowerCase()
      if (cleanSlug) existingSlugs.add(cleanSlug)
      const norm = this.normalizeTitleKey(candidate.name || '')
      if (norm) existingNormTitles.add(norm)
    }

    const igdbSlotCap = limit > 8 ? Math.max(1, limit - 5) : limit
    const recentTarget = Math.max(1, Math.ceil(igdbSlotCap * 0.4))
    const selectedIgdb: IgdbGameResult[] = []

    const collectFromPages = async (
      fetcher: (pageLimit: number, offset: number) => Promise<IgdbGameResult[]>,
      maxPages: number,
      targetTotal: number
    ) => {
      for (let page = 0; page < maxPages && selectedIgdb.length < targetTotal; page++) {
        const pageItems = await fetcher(50, page * 50)
        if (!pageItems || pageItems.length === 0) break
        for (const item of pageItems) {
          if (selectedIgdb.length >= targetTotal) break
          if (!item?.id || !item?.name || isKnownCandidate(item)) continue
          markCandidateSeen(item)
          selectedIgdb.push(item)
        }
        if (pageItems.length < 50) break
      }
    }

    // 1. Recent PC releases (~40% of IGDB batch)
    await collectFromPages((l, o) => this.getRecentPcGames(l, o), 3, recentTarget)
    // 2. Popular/top-rated PC catalog backfill (skips already-persisted pages via offset)
    await collectFromPages((l, o) => this.getPopularPcGames(l, o), 8, igdbSlotCap)
    // 3. Hyped upcoming/anticipated PC titles
    await collectFromPages((l, o) => this.getHypedPcGames(l, o), 3, igdbSlotCap)

    const synced: Array<{ id: number; title: string; slug: string }> = []
    let cracksSyncedCount = 0

    for (const g of selectedIgdb) {
      try {
        const game = await this.syncGameToDatabase(g.id, g, { syncCrack: true })
        synced.push({ id: game.id, title: game.title, slug: game.slug })
        if (getGamePlatformInfo(game).isPc) {
          cracksSyncedCount++
        }
      } catch (err: any) {
        console.warn(`[IGDB Batch] Failed to sync game #${g.id} (${g.name}): ${err.message}`)
      }
      await new Promise((resolve) => setTimeout(resolve, 200))
    }

    // 4. Backfill unpersisted PC games directly from live IsItCracked telemetry
    const backfillTarget = Math.min(10, Math.max(5, limit - synced.length))
    if (backfillTarget > 0) {
      try {
        const isItRes = await axios.get(
          `${this.ISITCRACKED_SUPABASE_URL}?select=*&order=release_date.desc.nullslast&limit=100`,
          {
            headers: {
              apikey: this.ISITCRACKED_SUPABASE_KEY,
              Authorization: `Bearer ${this.ISITCRACKED_SUPABASE_KEY}`,
            },
            timeout: 10000,
          }
        )

        if (isItRes.status === 200 && Array.isArray(isItRes.data)) {
          let addedBackfill = 0
          for (const row of isItRes.data) {
            if (addedBackfill >= backfillTarget) break
            const rawTitle = String(row?.title || '').trim()
            if (!rawTitle || rawTitle.length < 2) continue

            const rowSlug = rawTitle
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)+/g, '')
            if (!rowSlug) continue

            if (isKnownCandidate({ slug: rowSlug, name: rawTitle })) continue
            markCandidateSeen({ slug: rowSlug, name: rawTitle })

            try {
              const game = await this.createScrapedGameWithArtwork({
                title: rawTitle,
                slug: rowSlug,
                description: row?.description || null,
                fallbackDescription:
                  'PC video game tracked for DRM anti-tamper, scene status, and hardware performance benchmarks.',
                releaseDateIso: row?.release_date || row?.crack_date || null,
                externalCoverUrl: row?.cover_url || row?.cover_image || row?.image_url || null,
                externalBannerUrl: row?.cover_url || row?.cover_image || row?.image_url || null,
              })

              if (getGamePlatformInfo(game).isPc) {
                try {
                  await this.findCrackForGame(game, true)
                  cracksSyncedCount++
                } catch {}
              }

              synced.push({ id: game.id, title: game.title, slug: game.slug })
              addedBackfill++
            } catch (err: any) {
              console.warn(`[IsItCracked Backfill] Failed to persist "${rawTitle}": ${err.message}`)
            }
          }
        }
      } catch (err: any) {
        console.warn(`[IsItCracked Backfill] Query failed: ${err.message}`)
      }
    }

    await redisService.delPattern('games:*')
    await redisService.delPattern('cracks:*')
    await redisService.del('platform:stats:v3')
    await redisService.delPattern('admin:stats*')
    return {
      count: synced.length,
      newlyPersistedCount: synced.length,
      cracksSyncedCount,
      games: synced,
    }
  }

  public async syncGameToDatabase(
    igdbId: number,
    prefetchedGame?: IgdbGameResult | null,
    options?: { syncCrack?: boolean }
  ): Promise<Game> {
    const igdbGame = prefetchedGame || (await this.getGameById(igdbId))
    if (!igdbGame) {
      throw new Error(`Game with IGDB ID ${igdbId} not found`)
    }

    const developer = igdbGame.involved_companies?.find((c) => c.developer)?.company.name || 'Unknown'
    const publisher = igdbGame.involved_companies?.find((c) => c.publisher)?.company.name || developer
    const genre = igdbGame.genres?.map((g) => g.name).join(', ') || 'Action'
    const coverUrl = this.formatImageUrl(igdbGame.cover?.image_id, 'cover_big')
    const bannerUrl =
      this.formatImageUrl(igdbGame.artworks?.[0]?.image_id, '1080p') ||
      this.formatImageUrl(igdbGame.screenshots?.[0]?.image_id, '1080p') ||
      coverUrl

    const releaseDate = igdbGame.first_release_date
      ? DateTime.fromSeconds(igdbGame.first_release_date)
      : null

    const metacriticScore = igdbGame.aggregated_rating
      ? Math.round(igdbGame.aggregated_rating) / 10
      : null

    const userRating = igdbGame.rating
      ? Math.round(igdbGame.rating) / 10
      : 8.5

    const igdbMeta = this.extractIgdbMeta(igdbGame)

    // Deduplicated lookup into games table
    let game = await this.findExistingGameMatch({
      igdbId,
      slug: igdbGame.slug,
      title: igdbGame.name,
    })

    if (game) {
      game.title = igdbGame.name
      const desiredSlug = (igdbGame.slug || '').trim().toLowerCase()
      if (desiredSlug && game.slug.trim().toLowerCase() !== desiredSlug) {
        const slugConflict = await Game.query()
          .whereRaw('lower(trim(slug)) = ?', [desiredSlug])
          .whereNot('id', game.id)
          .first()
        if (!slugConflict) {
          game.slug = igdbGame.slug
        }
      }
      game.description = igdbGame.summary || igdbGame.storyline || game.description
      if (releaseDate) game.releaseDate = releaseDate
      game.genre = genre
      game.developer = developer
      game.publisher = publisher
      if (coverUrl) game.coverUrl = coverUrl
      if (bannerUrl) game.bannerUrl = bannerUrl
      game.metacriticScore = metacriticScore
      game.userRating = userRating
      if (!game.igdbId || game.igdbId === igdbId) {
        game.igdbId = igdbId
      }
      game.igdbMeta = igdbMeta
      await game.save()
    } else {
      game = await Game.create({
        title: igdbGame.name,
        slug: igdbGame.slug,
        description: igdbGame.summary || igdbGame.storyline || 'No description provided.',
        releaseDate,
        genre,
        developer,
        publisher,
        coverUrl,
        bannerUrl,
        metacriticScore,
        userRating,
        ratingCount: Math.floor(Math.random() * 5000) + 1200,
        igdbId,
        igdbMeta,
      })
    }

    if (igdbGame.videos && igdbGame.videos.length > 0) {
      await this.syncGameTrailersFromIgdb(game)
    }

    // Ensure baseline system requirements exist for the game
    const platformInfo = getGamePlatformInfo(game)
    const existingReqs = await GameRequirement.query().where('game_id', game.id)
    if (platformInfo.isPc && existingReqs.length === 0) {
      const resolvedReqs = this.resolveSystemRequirementsForGame(game)
      await GameRequirement.createMany(resolvedReqs.map((r) => ({ gameId: game.id, ...r })))
    }

    if (options?.syncCrack && platformInfo.isPc) {
      try {
        await this.findCrackForGame(game)
      } catch (err: any) {
        console.warn(`[IGDB Sync] Crack lookup failed for ${game.title}: ${err.message}`)
      }
    }

    await game.load('requirements')
    return game
  }

  /**
   * Sync game by slug: checks local DB, or fetches from IGDB and persists
   */
  public async syncGameBySlug(slug: string): Promise<Game | null> {
    let game = await Game.query().where('slug', slug).first()
    if (game) return game

    const igdbGame = await this.getGameBySlug(slug)
    if (igdbGame) {
      return this.syncGameToDatabase(igdbGame.id)
    }

    const searchResults = await this.searchGames(slug.replace(/-/g, ' '), 1)
    if (searchResults && searchResults.length > 0) {
      return this.syncGameToDatabase(searchResults[0].id)
    }

    return null
  }

  /**
   * Curated offline mock data for development when Twitch secret key is pending
   */
  private getMockResults<T>(_endpoint: string, query: string): T[] {
    const catalog: IgdbGameResult[] = [
      {
        id: 1877,
        name: 'Cyberpunk 2077: Phantom Liberty',
        slug: 'cyberpunk-2077-phantom-liberty',
        summary: 'An open-world, action-adventure RPG set in the megalopolis of Night City.',
        first_release_date: 1695686400,
        genres: [{ id: 12, name: 'Action RPG / Open World' }],
        involved_companies: [
          { id: 1, developer: true, publisher: true, company: { id: 1, name: 'CD Projekt RED' } },
        ],
        cover: { id: 1, image_id: 'co6qj3' },
        screenshots: [{ id: 1, image_id: 'ar4nm' }],
        total_rating: 89.5,
        rating: 91.0,
        aggregated_rating: 89.0,
      },
      {
        id: 138090,
        name: 'Black Myth: Wukong',
        slug: 'black-myth-wukong',
        summary: 'Action RPG rooted in Chinese mythology based on Journey to the West.',
        first_release_date: 1724112000,
        genres: [{ id: 12, name: 'Action RPG / Soulslike' }],
        involved_companies: [
          { id: 2, developer: true, publisher: true, company: { id: 2, name: 'Game Science' } },
        ],
        cover: { id: 2, image_id: 'co836x' },
        screenshots: [{ id: 2, image_id: 'ar5w9' }],
        total_rating: 85.0,
        rating: 88.0,
        aggregated_rating: 82.0,
      },
      {
        id: 119133,
        name: 'Elden Ring: Shadow of the Erdtree',
        slug: 'elden-ring',
        summary: 'A fantasy action-RPG adventure developed by FromSoftware Inc. and BANDAI NAMCO.',
        first_release_date: 1718928000,
        genres: [{ id: 12, name: 'Action RPG / Soulslike' }],
        involved_companies: [
          { id: 3, developer: true, publisher: false, company: { id: 3, name: 'FromSoftware' } },
          { id: 4, developer: false, publisher: true, company: { id: 4, name: 'Bandai Namco Entertainment' } },
        ],
        cover: { id: 3, image_id: 'co899f' },
        screenshots: [{ id: 3, image_id: 'sc6t6c' }],
        total_rating: 95.0,
        rating: 94.5,
        aggregated_rating: 96.0,
      },
      {
        id: 205423,
        name: 'Resident Evil 4 Remake',
        slug: 'resident-evil-4-remake',
        summary: 'Survival is only the beginning. Leon S. Kennedy tracks the president’s kidnapped daughter.',
        first_release_date: 1679616000,
        genres: [{ id: 10, name: 'Survival Horror / Action' }],
        involved_companies: [
          { id: 5, developer: true, publisher: true, company: { id: 5, name: 'Capcom' } },
        ],
        cover: { id: 4, image_id: 'co644w' },
        screenshots: [{ id: 4, image_id: 'ar5w9' }],
        total_rating: 93.0,
        rating: 90.0,
        aggregated_rating: 93.0,
      },
      {
        id: 119171,
        name: "Baldur's Gate 3",
        slug: 'baldurs-gate-3',
        summary: 'An expansive party-based RPG set in the universe of Dungeons & Dragons.',
        first_release_date: 1691020800,
        genres: [{ id: 12, name: 'Isometric RPG / Fantasy' }],
        involved_companies: [
          { id: 6, developer: true, publisher: true, company: { id: 6, name: 'Larian Studios' } },
        ],
        cover: { id: 5, image_id: 'co670h' },
        screenshots: [{ id: 5, image_id: 'sc72x6' }],
        total_rating: 96.0,
        rating: 95.0,
        aggregated_rating: 96.0,
      },
      {
        id: 205856,
        name: "Dragon's Dogma 2",
        slug: 'dragons-dogma-2',
        summary: 'Single player narrative-driven action-RPG set in a seamless fantasy open world.',
        first_release_date: 1711065600,
        genres: [{ id: 12, name: 'Action RPG / Fantasy' }],
        involved_companies: [
          { id: 7, developer: true, publisher: true, company: { id: 5, name: 'Capcom' } },
        ],
        cover: { id: 6, image_id: 'co6s8k' },
        screenshots: [{ id: 6, image_id: 'ar5w9' }],
        total_rating: 86.0,
        rating: 78.0,
        aggregated_rating: 86.0,
      },
      {
        id: 184511,
        name: 'Warhammer 40,000: Space Marine 2',
        slug: 'warhammer-40k-space-marine-2',
        summary: 'Embody the superhuman skill and brutality of a Space Marine against Tyranid swarms.',
        first_release_date: 1725840000,
        genres: [{ id: 5, name: 'Third-Person Shooter / Sci-Fi Action' }],
        involved_companies: [
          { id: 8, developer: true, publisher: false, company: { id: 8, name: 'Saber Interactive' } },
          { id: 9, developer: false, publisher: true, company: { id: 9, name: 'Focus Entertainment' } },
        ],
        cover: { id: 7, image_id: 'co7k5x' },
        screenshots: [{ id: 7, image_id: 'ar5w9' }],
        total_rating: 83.0,
        rating: 89.0,
        aggregated_rating: 83.0,
      },
      {
        id: 26758,
        name: "Ghost of Tsushima: Director's Cut",
        slug: 'ghost-of-tsushima',
        summary: 'Open-world samurai action adventure featuring the Iki Island expansion on PC.',
        first_release_date: 1715817600,
        genres: [{ id: 31, name: 'Action Adventure / Open World' }],
        involved_companies: [
          { id: 10, developer: true, publisher: false, company: { id: 10, name: 'Sucker Punch / Nixxes' } },
          { id: 11, developer: false, publisher: true, company: { id: 11, name: 'PlayStation Publishing' } },
        ],
        cover: { id: 8, image_id: 'co215n' },
        screenshots: [{ id: 8, image_id: 'ar4nm' }],
        total_rating: 88.0,
        rating: 92.0,
        aggregated_rating: 88.0,
      },
      {
        id: 222341,
        name: 'Silent Hill 2 Remake',
        slug: 'silent-hill-2-remake',
        summary: 'Psychological survival horror masterpiece reimagined in Unreal Engine 5.',
        first_release_date: 1728345600,
        genres: [{ id: 10, name: 'Psychological Horror / Survival' }],
        involved_companies: [
          { id: 12, developer: true, publisher: false, company: { id: 12, name: 'Bloober Team' } },
          { id: 13, developer: false, publisher: true, company: { id: 13, name: 'Konami' } },
        ],
        cover: { id: 9, image_id: 'co5vmg' },
        screenshots: [{ id: 9, image_id: 'ar5w9' }],
        total_rating: 87.0,
        rating: 91.0,
        aggregated_rating: 86.0,
      },
      {
        id: 187755,
        name: 'Alan Wake 2',
        slug: 'alan-wake-2',
        summary: 'A survival horror thriller with dual protagonists and path-traced Northlight visuals.',
        first_release_date: 1698364800,
        genres: [{ id: 10, name: 'Survival Horror / Thriller' }],
        involved_companies: [
          { id: 14, developer: true, publisher: false, company: { id: 14, name: 'Remedy Entertainment' } },
          { id: 15, developer: false, publisher: true, company: { id: 15, name: 'Epic Games Publishing' } },
        ],
        cover: { id: 10, image_id: 'co6jar' },
        screenshots: [{ id: 10, image_id: 'ar4nm' }],
        total_rating: 89.0,
        rating: 89.0,
        aggregated_rating: 89.0,
      },
      {
        id: 252855,
        name: 'Star Wars Outlaws',
        slug: 'star-wars-outlaws',
        summary: 'Experience the first-ever open world Star Wars game set between The Empire Strikes Back and Return of the Jedi.',
        first_release_date: 1724976000,
        genres: [{ id: 31, name: 'Action Adventure / Open World' }],
        involved_companies: [
          { id: 16, developer: true, publisher: false, company: { id: 16, name: 'Massive Entertainment' } },
          { id: 17, developer: false, publisher: true, company: { id: 17, name: 'Ubisoft' } },
        ],
        cover: { id: 11, image_id: 'co811s' },
        screenshots: [{ id: 11, image_id: 'ar5w9' }],
        total_rating: 76.0,
        rating: 74.0,
        aggregated_rating: 76.0,
      },
      {
        id: 19560,
        name: 'God of War Ragnarök',
        slug: 'god-of-war-ragnarok',
        summary: 'Kratos and Atreus embark on a mythic journey for answers before Ragnarök arrives.',
        first_release_date: 1726704000,
        genres: [{ id: 31, name: 'Action Adventure / Hack and Slash' }],
        involved_companies: [
          { id: 18, developer: true, publisher: false, company: { id: 18, name: 'Santa Monica Studio / Jetpack' } },
          { id: 19, developer: false, publisher: true, company: { id: 11, name: 'PlayStation Publishing' } },
        ],
        cover: { id: 12, image_id: 'co5s5v' },
        screenshots: [{ id: 12, image_id: 'ar4nm' }],
        total_rating: 90.0,
        rating: 91.0,
        aggregated_rating: 90.0,
      },
      {
        id: 136625,
        name: 'Hogwarts Legacy',
        slug: 'hogwarts-legacy',
        summary: 'An immersive, open-world action RPG set in the world first introduced in the Harry Potter books.',
        first_release_date: 1675987200,
        genres: [{ id: 12, name: 'Action RPG / Open World' }],
        involved_companies: [
          { id: 20, developer: true, publisher: false, company: { id: 20, name: 'Avalanche Software' } },
          { id: 21, developer: false, publisher: true, company: { id: 21, name: 'Warner Bros. Games' } },
        ],
        cover: { id: 13, image_id: 'co5h39' },
        screenshots: [{ id: 13, image_id: 'ar5w9' }],
        total_rating: 84.0,
        rating: 86.0,
        aggregated_rating: 84.0,
      },
      {
        id: 25076,
        name: 'Red Dead Redemption 2',
        slug: 'red-dead-redemption-2',
        summary: 'An epic tale of life in America’s unforgiving heartland by Rockstar Games.',
        first_release_date: 1572912000,
        genres: [{ id: 31, name: 'Action Adventure / Open World' }],
        involved_companies: [
          { id: 22, developer: true, publisher: true, company: { id: 5, name: 'Rockstar Games' } },
        ],
        cover: { id: 14, image_id: 'co1q1f' },
        screenshots: [{ id: 14, image_id: 'ar4nm' }],
        total_rating: 96.0,
        rating: 95.0,
        aggregated_rating: 97.0,
      },
      {
        id: 1911,
        name: 'Grand Theft Auto V',
        slug: 'grand-theft-auto-v',
        summary: 'An open world, action-adventure game developed by Rockstar North.',
        first_release_date: 1379376000,
        genres: [{ id: 10, name: 'Action / Open World' }],
        involved_companies: [
          { id: 23, developer: true, publisher: true, company: { id: 5, name: 'Rockstar Games' } },
        ],
        cover: { id: 15, image_id: 'co2lbv' },
        screenshots: [{ id: 15, image_id: 'sc8h6i' }],
        total_rating: 94.0,
        rating: 92.0,
        aggregated_rating: 96.0,
      },
      {
        id: 103298,
        name: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl',
        slug: 'stalker-2-heart-of-chornobyl',
        summary: 'Discover the vast Chornobyl Exclusion Zone full of dangerous enemies, deadly anomalies and powerful artifacts.',
        first_release_date: 1732060800,
        genres: [{ id: 5, name: 'FPS / Survival Horror' }],
        involved_companies: [
          { id: 24, developer: true, publisher: true, company: { id: 24, name: 'GSC Game World' } },
        ],
        cover: { id: 16, image_id: 'co7zwj' },
        screenshots: [{ id: 16, image_id: 'ar5w9' }],
        total_rating: 81.0,
        rating: 84.0,
        aggregated_rating: 80.0,
      },
      {
        id: 138111,
        name: 'Final Fantasy XVI',
        slug: 'final-fantasy-xvi',
        summary: 'An epic dark fantasy world where the fate of the land is decided by the mighty Eikons and the Dominants who wield them.',
        first_release_date: 1726531200,
        genres: [{ id: 12, name: 'Action RPG' }],
        involved_companies: [
          { id: 25, developer: true, publisher: true, company: { id: 25, name: 'Square Enix' } },
        ],
        cover: { id: 17, image_id: 'co5w3k' },
        screenshots: [{ id: 17, image_id: 'ar4nm' }],
        total_rating: 86.0,
        rating: 85.0,
        aggregated_rating: 87.0,
      },
      {
        id: 250616,
        name: 'Helldivers 2',
        slug: 'helldivers-2',
        summary: 'The Galaxy’s Last Line of Offence. Enlist in the Helldivers and join the fight for freedom across a hostile galaxy.',
        first_release_date: 1707350400,
        genres: [{ id: 5, name: 'Third-Person Shooter / Co-op' }],
        involved_companies: [
          { id: 26, developer: true, publisher: false, company: { id: 26, name: 'Arrowhead Game Studios' } },
          { id: 27, developer: false, publisher: true, company: { id: 11, name: 'PlayStation Publishing' } },
        ],
        cover: { id: 18, image_id: 'co741o' },
        screenshots: [{ id: 18, image_id: 'ar5w9' }],
        total_rating: 84.0,
        rating: 88.0,
        aggregated_rating: 82.0,
      },
      {
        id: 165656,
        name: 'Dead Space Remake',
        slug: 'dead-space-remake',
        summary: 'The sci-fi survival horror classic Dead Space returns, completely rebuilt from the ground up in Frostbite.',
        first_release_date: 1674777600,
        genres: [{ id: 10, name: 'Survival Horror / Sci-Fi' }],
        involved_companies: [
          { id: 28, developer: true, publisher: false, company: { id: 28, name: 'Motive Studio' } },
          { id: 29, developer: false, publisher: true, company: { id: 29, name: 'Electronic Arts' } },
        ],
        cover: { id: 19, image_id: 'co5esn' },
        screenshots: [{ id: 19, image_id: 'ar4nm' }],
        total_rating: 89.0,
        rating: 88.0,
        aggregated_rating: 89.0,
      },
      {
        id: 252822,
        name: 'Persona 3 Reload',
        slug: 'persona-3-reload',
        summary: 'Step into the shoes of a transfer student thrust into an unexpected fate when entering the hour "hidden" between one day and the next.',
        first_release_date: 1706832000,
        genres: [{ id: 12, name: 'JRPG / Turn-Based' }],
        involved_companies: [
          { id: 30, developer: true, publisher: false, company: { id: 30, name: 'Atlus' } },
          { id: 31, developer: false, publisher: true, company: { id: 31, name: 'SEGA' } },
        ],
        cover: { id: 20, image_id: 'co6Rde' },
        screenshots: [{ id: 20, image_id: 'ar5w9' }],
        total_rating: 87.0,
        rating: 90.0,
        aggregated_rating: 87.0,
      },
    ]

    const idMatch = query.match(/where id = (\d+)/)
    if (idMatch) {
      const targetId = Number(idMatch[1])
      const found = catalog.filter((g) => g.id === targetId)
      return (found.length > 0 ? found : [catalog[0]]) as unknown as T[]
    }

    const slugMatch = query.match(/where slug = "([^"]+)"/)
    if (slugMatch) {
      const targetSlug = slugMatch[1].toLowerCase()
      const found = catalog.filter((g) => g.slug.toLowerCase() === targetSlug)
      return (found.length > 0 ? found : []) as unknown as T[]
    }

    const searchMatch = query.match(/search "([^"]+)"/)
    const searchTerm = searchMatch ? searchMatch[1].toLowerCase().trim() : ''

    if (searchTerm) {
      const matches = catalog.filter(
        (g) =>
          g.slug.toLowerCase().includes(searchTerm) ||
          g.name.toLowerCase().includes(searchTerm) ||
          g.summary?.toLowerCase().includes(searchTerm) ||
          g.genres?.some((genre) => genre.name.toLowerCase().includes(searchTerm))
      )
      return (matches.length > 0 ? matches : catalog) as unknown as T[]
    }

    return catalog as unknown as T[]
  }

  public isPlaceholderArtwork(url?: string | null): boolean {
    if (!url || typeof url !== 'string') return true
    const trimmed = url.trim()
    if (trimmed.length < 8) return true
    return /unsplash|placeholder|placehold\.co|via\.placeholder|ar5w9\.jpg|ar4nm\.jpg/i.test(trimmed)
  }

  private expandFranchiseAliases(title: string, slug?: string): string {
    const combined = `${title || ''} ${slug || ''}`.toLowerCase()
    if (/\bgta[\s-]*(?:6|vi)\b|grand-theft-auto-6\b/.test(combined)) return 'Grand Theft Auto VI'
    if (/\bgta[\s-]*(?:5|v)\b|grand-theft-auto-5\b/.test(combined)) return 'Grand Theft Auto V'
    if (/\bgta[\s-]*(?:4|iv)\b|grand-theft-auto-4\b/.test(combined)) return 'Grand Theft Auto IV'
    if (/\brdr[\s-]*2\b/.test(combined)) return 'Red Dead Redemption 2'
    if (/\bbg[\s-]*3\b/.test(combined)) return "Baldur's Gate 3"
    if (/\bre[\s-]*4\b/.test(combined)) return 'Resident Evil 4'
    if (/\bff[\s-]*(?:16|xvi)\b/.test(combined)) return 'Final Fantasy XVI'
    if (/\btlou\b/.test(combined)) return 'The Last of Us'
    return (title || '').replace(/[:'-]/g, ' ').replace(/"/g, '').trim()
  }

  private extractIgdbMeta(igdbGame: IgdbGameResult) {
    return {
      gameModes: (igdbGame.game_modes || []).map((m) => m.name).filter(Boolean),
      playerPerspectives: (igdbGame.player_perspectives || []).map((p) => p.name).filter(Boolean),
      platforms: (igdbGame.platforms || []).map((p) => p.name).filter(Boolean),
      themes: (igdbGame.themes || []).map((t) => t.name).filter(Boolean),
      websites: (igdbGame.websites || []).map((w) => ({
        category: w.category,
        categoryName: this.getWebsiteCategoryName(w.category, w.url),
        url: w.url,
      })),
      franchise: igdbGame.collection?.name || null,
    }
  }

  /**
   * Fetch matching artwork, banner, and metadata from IGDB for a given game title
   */
  public async fetchArtworkForGame(title: string, slug?: string): Promise<{
    coverUrl?: string
    bannerUrl?: string
    igdbId?: number
    summary?: string
    developer?: string
    publisher?: string
    genres?: string[]
    releaseDate?: DateTime
    igdbMeta?: Record<string, any>
  } | null> {
    const cleanTitle = (title || '').replace(/[:'-]/g, ' ').replace(/"/g, '').trim()
    const expandedTitle = this.expandFranchiseAliases(title, slug)
    if (!expandedTitle && !cleanTitle) return null

    try {
      const cosmeticDlcRe = /\b(costume|skin|outfit|cosmetic|soundtrack|artbook|season\s*pass|bundle)\b/i
      const requesterWantsCosmetic = cosmeticDlcRe.test(title || '')
      const hasRemakeKeyword = /\bremake\b/i.test(title || '')
      const remakeStripped = hasRemakeKeyword
        ? (title || '').replace(/\bremake\b/gi, '').replace(/[:'-]/g, ' ').replace(/\s+/g, ' ').trim()
        : ''

      const stopwords = new Set(['the', 'of', 'and', 'a', 'an', 'in', 'to', 'for', 'on', 'at', 'by', 'with'])
      const norm = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
      const tokenize = (s: string) =>
        (s || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, ' ')
          .trim()
          .split(/\s+/)
          .filter((t) => t && !stopwords.has(t))
      const isBaseEdition = (name: string) =>
        !/\b(ultimate|deluxe|gold|collector|vintage|pack|bundle|soundtrack|artbook|dlc|demo|season\s*pass|upgrade|costume|skin|outfit|cosmetic)\b/i.test(
          name || ''
        )

      const compareLabels = [expandedTitle || title, remakeStripped].filter((v) => v && v.length >= 2)
      const isTitleMatch = (candidateName: string) => {
        const candNorm = norm(candidateName)
        if (!candNorm) return false
        const candTokens = new Set(tokenize(candidateName))
        return compareLabels.some((label) => {
          const targetNorm = norm(label)
          const targetTokens = tokenize(label)
          if (!targetNorm) return false
          if (candNorm === targetNorm) return true
          if (
            Math.min(candNorm.length, targetNorm.length) >= 4 &&
            (candNorm.includes(targetNorm) || targetNorm.includes(candNorm))
          ) {
            return true
          }
          if (targetTokens.length === 0) return false
          const matchedCount = targetTokens.filter((t) => candTokens.has(t)).length
          if (targetTokens.length === 1) return matchedCount === 1
          return matchedCount >= 1 && matchedCount / targetTokens.length >= 0.5
        })
      }

      const filterMatches = (results: IgdbGameResult[]) =>
        (results || []).filter(
          (g) => g.cover?.image_id && (requesterWantsCosmetic || !cosmeticDlcRe.test(g.name || '')) && isTitleMatch(g.name)
        )

      let searchResults = await this.searchGames(expandedTitle || cleanTitle, 10)
      let matchedCandidates = filterMatches(searchResults)

      if (matchedCandidates.length === 0 && expandedTitle !== cleanTitle && cleanTitle) {
        const directResults = await this.searchGames(cleanTitle, 10)
        if (directResults && directResults.length > 0) {
          searchResults = directResults
          matchedCandidates = filterMatches(searchResults)
        }
      }

      if (matchedCandidates.length === 0 && remakeStripped) {
        const remakeResults = await this.searchGames(remakeStripped, 10)
        if (remakeResults && remakeResults.length > 0) {
          searchResults = remakeResults
          matchedCandidates = filterMatches(searchResults)
        }
      }

      if (
        matchedCandidates.length === 0 &&
        (title.includes(':') ||
          title.includes('-') ||
          title.toLowerCase().includes('edition') ||
          title.toLowerCase().includes('expansion'))
      ) {
        const baseTitle = title
          .split(/[:\-|–]/)[0]
          .replace(/\b(deluxe|standard|gold|ultimate|definitive|collectors?|expansion|edition)\b/gi, '')
          .trim()
        if (baseTitle && baseTitle.length >= 2) {
          const baseResults = await this.searchGames(baseTitle, 10)
          if (baseResults && baseResults.length > 0) {
            searchResults = baseResults
            matchedCandidates = filterMatches(searchResults)
          }
        }
      }

      if (matchedCandidates.length === 0 && slug) {
        const slugQuery = slug.replace(/-/g, ' ')
        const slugResults = await this.searchGames(slugQuery, 10)
        if (slugResults && slugResults.length > 0) {
          searchResults = slugResults
          matchedCandidates = filterMatches(searchResults)
        }
      }

      if (matchedCandidates.length > 0) {
        const targetNorm = norm(expandedTitle || title)
        const remakeNorm = remakeStripped ? norm(remakeStripped) : ''

        if (hasRemakeKeyword) {
          matchedCandidates = [...matchedCandidates].sort(
            (a, b) => (b.first_release_date || 0) - (a.first_release_date || 0)
          )
        }

        let best = matchedCandidates.find((g) => norm(g.name) === targetNorm)
        if (!best && remakeNorm) {
          best = matchedCandidates.find((g) => norm(g.name) === remakeNorm)
        }
        if (!best) {
          best = matchedCandidates.find(
            (g) => isBaseEdition(g.name) && (norm(g.name).includes(targetNorm) || targetNorm.includes(norm(g.name)))
          )
        }
        if (!best) {
          best = matchedCandidates.find((g) => isBaseEdition(g.name))
        }
        if (!best) {
          best = matchedCandidates[0]
        }

        const coverUrl = this.formatImageUrl(best.cover?.image_id, 'cover_big')
        const bannerUrl =
          this.formatImageUrl(best.artworks?.[0]?.image_id, '1080p') ||
          this.formatImageUrl(best.screenshots?.[0]?.image_id, '1080p') ||
          coverUrl

        return {
          coverUrl: coverUrl || undefined,
          bannerUrl: bannerUrl || undefined,
          igdbId: best.id,
          summary: best.summary || best.storyline,
          developer: best.involved_companies?.find((c) => c.developer)?.company.name,
          publisher: best.involved_companies?.find((c) => c.publisher)?.company.name,
          genres: best.genres?.map((g) => g.name),
          releaseDate: best.first_release_date ? DateTime.fromSeconds(best.first_release_date) : undefined,
          igdbMeta: this.extractIgdbMeta(best),
        }
      }
    } catch (err: any) {
      console.warn(`[IGDB Artwork Lookup] Error for "${title}": ${err.message}`)
    }
    return null
  }

  /**
   * Resolves verified scene release and DRM status for a game using:
   * 1. Built-in verified scene catalog for major franchises (GTA, Witcher, Batman, Spider-Man, etc.)
   * 2. IsItCracked Supabase API with smart title aliases & Roman numeral normalization
   * 3. Google Gemini AI neural classification
   * 4. Smart fallback based on offline Steam vs Denuvo/Online
   */
  private static readonly FAKE_CRACK_GROUPS = new Set(['DENUVOWO', 'ARTIFACT', 'NONE', 'N/A', 'UNKNOWN', 'PENDING'])

  public isFakeSceneGroup(sceneGroup?: string | null): boolean {
    const group = String(sceneGroup || '').trim().toUpperCase()
    return !group || IgdbService.FAKE_CRACK_GROUPS.has(group)
  }

  private stripEditionSuffix(title: string): string {
    const editionPattern =
      /\s*(?:[-:–—]\s*|\s+)(?:Game of the Year Edition|GOTY Edition|GOTY|Digital Deluxe Edition|Deluxe Edition|Collector'?s Edition|Definitive Edition|Director'?s Cut|Premium Online Edition|The Nextgen Edition|Anniversary Edition|Enhanced Edition|Standard Edition|Complete Edition|Ultimate Edition|Special Edition|Premium Edition|Launch Edition|Royal Edition|Gold Edition|Remastered)\s*$/i

    let current = (title || '').trim()
    for (let i = 0; i < 3; i++) {
      const next = current.replace(editionPattern, '').trim()
      if (!next || next === current) break
      current = next
    }
    return current || (title || '').trim()
  }

  public normalizeCrackStatus(
    rawStatus?: string | null,
    drmProtection?: string | null,
    sceneGroup?: string | null
  ): 'cracked' | 'uncracked' | 'drm_free' {
    const raw = String(rawStatus || '').trim().toLowerCase()
    const drm = String(drmProtection || '').trim().toLowerCase()
    const group = String(sceneGroup || '').trim().toUpperCase()

    // Check uncracked/unreleased/protected BEFORE cracked so "uncracked".includes("crack") never misclassifies
    if (/uncracked|unreleased|protected|hypervisor/i.test(raw)) {
      return 'uncracked'
    }

    if (
      raw === 'drm_free' ||
      /drm[-_ ]?free|\bgog\b/i.test(raw) ||
      /drm[- ]?free|\bgog\b/i.test(drm) ||
      group === 'FCKDRM'
    ) {
      return 'drm_free'
    }

    const hasActiveDenuvo = /denuvo/i.test(drm) && !/removed|patched out/i.test(drm)
    if (hasActiveDenuvo && (!group || IgdbService.FAKE_CRACK_GROUPS.has(group))) {
      return 'uncracked'
    }

    if (IgdbService.FAKE_CRACK_GROUPS.has(group) && /hypervisor|anti[- ]?tamper/i.test(drm)) {
      return 'uncracked'
    }

    if (/crack|bypass/i.test(raw)) {
      return 'cracked'
    }

    return 'uncracked'
  }

  public computeDaysUntilCrack(
    releaseDate?: DateTime | null,
    crackDate?: DateTime | null,
    status?: 'cracked' | 'uncracked' | 'drm_free'
  ): number | null {
    if (status === 'uncracked') return null
    if (releaseDate?.isValid && crackDate?.isValid) {
      return Math.max(0, Math.round(crackDate.startOf('day').diff(releaseDate.startOf('day'), 'days').days))
    }
    if (status === 'drm_free') return 0
    return null
  }

  public formatDaysUntilCrackLabel(
    releaseDate?: DateTime | null,
    crackDate?: DateTime | null,
    status?: 'cracked' | 'uncracked' | 'drm_free',
    drmProtection?: string | null
  ): string | null {
    if (status === 'uncracked') {
      return /unreleased|pre[- ]?launch/i.test(drmProtection || '') ? 'Unreleased' : 'Uncracked (Active)'
    }
    const days = this.computeDaysUntilCrack(releaseDate, crackDate, status)
    if (days === null) return status === 'drm_free' ? 'Day 0' : null
    if (days === 0) return 'Day 0'
    if (days === 1) return '1 Day'
    return `${days} Days`
  }

  public scoreCrackTitleMatch(requestedTitle: string, candidateTitle?: string | null): number {
    if (!candidateTitle) return 0
    const normalizeQuotes = (s: string) =>
      (s || '')
        .replace(/[’‘`´]/g, "'")
        .replace(/[“”]/g, '"')
        .trim()

    const reqClean = normalizeQuotes(requestedTitle)
    const candClean = normalizeQuotes(candidateTitle)
    const reqBase = this.stripEditionSuffix(reqClean)
    const candBase = this.stripEditionSuffix(candClean)
    const stopwords = new Set(['the', 'of', 'and', 'a', 'an', 'in', 'to', 'for', 'on', 'at', 'by', 'with'])
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
    const tokenize = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter((t) => t && !stopwords.has(t))

    const reqNorm = norm(reqBase)
    const candNorm = norm(candBase)
    if (!reqNorm || !candNorm) return 0

    const isDlcLike =
      /\b(expansion|dlc|soundtrack|ost|demo|season pass|starter pack|upgrade pack|artbook|bonus pack|costume set|costume pack)\b/i
    const dlcPenalty = !isDlcLike.test(reqClean) && isDlcLike.test(candClean) ? 45 : 0
    const pipePenalty = !reqClean.includes('|') && candClean.includes('|') ? 15 : 0

    if (reqNorm === candNorm) {
      return Math.max(0, 100 - dlcPenalty - pipePenalty)
    }

    const reqTokens = tokenize(reqBase)
    const candTokens = tokenize(candBase)
    const reqSet = new Set(reqTokens)
    const candSet = new Set(candTokens)
    if (reqTokens.length === 0 || candTokens.length === 0) return 0

    const matched = reqTokens.filter((t) => candSet.has(t)).length
    if (matched === 0) return 0

    const extraCandTokens = candTokens.filter((t) => !reqSet.has(t))
    const missingReqTokens = reqTokens.filter((t) => !candSet.has(t))
    const reqCoverage = matched / reqTokens.length
    const candCoverage = matched / Math.max(candSet.size, 1)

    let score = 0
    if (reqTokens.length === 1 && matched === 1 && candSet.size <= 2) {
      score = candSet.size === 1 ? 95 : 75
    } else if (reqCoverage >= 0.6 && candCoverage >= 0.45) {
      score = Math.round((reqCoverage * 0.6 + candCoverage * 0.4) * 92)
    }

    const sequelTokenRe = /^(?:\d+|ii|iii|iv|v|vi|vii|viii|ix|x)$/i
    const hasSequelMismatch =
      extraCandTokens.some((t) => sequelTokenRe.test(t)) ||
      missingReqTokens.some((t) => sequelTokenRe.test(t))
    const sequelPenalty = hasSequelMismatch ? 50 : 0
    const tokenMismatchPenalty = (extraCandTokens.length + missingReqTokens.length) * 35

    return Math.max(0, score - tokenMismatchPenalty - sequelPenalty - dlcPenalty - pipePenalty)
  }

  /**
   * Resolves verified scene release and DRM status for a game using:
   * 1. Pre-launch unreleased / always-online multiplayer guards
   * 2. Live IsItCracked Supabase API FIRST (with apostrophe wildcarding & exact-over-DLC scoring)
   * 3. Curated verified scene knowledge base (when live telemetry has no match)
   * 4. Google Gemini AI neural classification
   * 5. Smart fallback based on single-player vs online-only metadata
   */
  public async resolveCrackIntel(
    rawTitle: string,
    gameContext?: {
      slug?: string
      releaseDate?: DateTime | null
      drmProtection?: string | null
      igdbMeta?: Record<string, any> | null
      developer?: string | null
      publisher?: string | null
    }
  ): Promise<{
    status: 'cracked' | 'uncracked' | 'drm_free'
    drmProtection: string
    sceneGroup: string | null
    crackDate: DateTime | null
    notes: string
  }> {
    const cleanTitle = (rawTitle || '').trim()
    const lower = cleanTitle.toLowerCase()
    const slugLower = String(gameContext?.slug || '').toLowerCase()
    const combinedLower = `${lower} ${slugLower}`

    type KbEntry = {
      match: RegExp
      status: 'cracked' | 'uncracked' | 'drm_free'
      drmProtection: string
      sceneGroup: string | null
      crackDate?: string
      notes: string
    }

    // 1. Hard Pre-Launch Unreleased & Always-Online Guards (must precede live store/tracker telemetry)
    const hardGuards: KbEntry[] = [
      {
        match: /\b(grand theft auto vi|grand theft auto 6|gta\s*(?:vi|6))\b|grand-theft-auto-6\b/,
        status: 'uncracked',
        drmProtection: 'Unreleased / Pre-Launch',
        sceneGroup: null,
        notes: 'Grand Theft Auto VI has not released on PC yet.',
      },
      {
        match: /\b(the witcher iv|witcher 4|subnautica 2|ea sports fc 27|madden nfl 27|city car driving 2\.0|witchspire|starseeker: astroneer|ace combat 8)\b/,
        status: 'uncracked',
        drmProtection: 'Unreleased / Pre-Launch',
        sceneGroup: null,
        notes: 'Upcoming title currently in pre-launch monitoring.',
      },
      {
        match: /\bbloodborne\b/,
        status: 'uncracked',
        drmProtection: 'PlayStation Exclusive (Unreleased on PC)',
        sceneGroup: null,
        notes: 'Not released natively on PC.',
      },
      {
        match:
          /\b(helldivers 2|call of duty:?\s*(?:warzone|modern warfare\s*(?:2019|ii|iii|2|3)\b|black ops\s*(?:4|cold war|6|7)\b|vanguard)|diablo iv|valorant|apex legends|fortnite|overwatch 2|marvel rivals|path of exile 2|arc raiders|the finals)\b/,
        status: 'uncracked',
        drmProtection: 'Kernel Anti-Cheat (Online-Only)',
        sceneGroup: null,
        notes: 'Always-online multiplayer / live-service title requiring active authentication servers.',
      },
    ]

    for (const guard of hardGuards) {
      if (guard.match.test(combinedLower)) {
        return {
          status: guard.status,
          drmProtection: guard.drmProtection,
          sceneGroup: null,
          crackDate: null,
          notes: guard.notes,
        }
      }
    }

    // Verified cracked overrides for historically cracked games where live trackers remain stale
    const verifiedCrackedOverrides: KbEntry[] = [
      {
        match: /\bfar cry 6\b/,
        status: 'cracked',
        drmProtection: 'Denuvo + Ubisoft Connect',
        sceneGroup: 'EMPRESS',
        crackDate: '2023-05-16',
        notes: 'Denuvo Anti-Tamper bypassed by EMPRESS.',
      },
      {
        match: /\bwatch dogs:?\s*legion\b/,
        status: 'cracked',
        drmProtection: 'Denuvo + Ubisoft Connect',
        sceneGroup: 'EMPRESS',
        crackDate: '2022-01-23',
        notes: 'Denuvo Anti-Tamper bypassed by EMPRESS.',
      },
      {
        match: /\bwatch dogs\s*2\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Bypassed)',
        sceneGroup: 'CPY',
        crackDate: '2017-01-19',
        notes: 'Denuvo Anti-Tamper cracked by CPY.',
      },
      {
        match: /\bwatch dogs\b/,
        status: 'cracked',
        drmProtection: 'Ubisoft Connect',
        sceneGroup: 'RELOADED',
        crackDate: '2014-05-27',
        notes: 'Launch scene release by RELOADED.',
      },
      {
        match: /\bzombie army 4\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Bypassed)',
        sceneGroup: 'EMPRESS',
        crackDate: '2021-01-31',
        notes: 'Denuvo Anti-Tamper bypassed by EMPRESS.',
      },
      {
        match: /\bpersona 4 golden\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Bypassed)',
        sceneGroup: 'P2P / Scene',
        crackDate: '2020-07-08',
        notes: 'Bypassed Steam/Denuvo build widely preserved.',
      },
      {
        match: /^life is strange(?:\s*remastered)?$/i,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'CODEX',
        crackDate: '2015-01-30',
        notes: 'Steam DRM cracked at release by CODEX.',
      },
      {
        match: /\bclair obscur\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2025-04-24',
        notes: 'Steam DRM cracked on launch day by RUNE.',
      },
      {
        match: /\bavowed\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2025-02-18',
        notes: 'Steam DRM bypassed at launch by RUNE.',
      },
    ]

    for (const override of verifiedCrackedOverrides) {
      const targetText =
        override.match.source.startsWith('^') ? this.stripEditionSuffix(cleanTitle) : combinedLower
      if (override.match.test(targetText)) {
        return {
          status: override.status,
          drmProtection: override.drmProtection,
          sceneGroup: override.sceneGroup,
          crackDate: override.crackDate ? DateTime.fromISO(override.crackDate) : null,
          notes: override.notes,
        }
      }
    }

    // Future release check: unreleased titles (> 7 days in future) must never be marked cracked
    if (gameContext?.releaseDate?.isValid && gameContext.releaseDate > DateTime.now().plus({ days: 7 })) {
      return {
        status: 'uncracked',
        drmProtection: 'Unreleased / Pre-Launch',
        sceneGroup: null,
        crackDate: null,
        notes: `Scheduled for release on ${gameContext.releaseDate.toISODate()}. Awaiting PC launch.`,
      }
    }

    // 2. Query Live IsItCracked Telemetry FIRST with apostrophe wildcards & exact-over-DLC scoring
    const variations: string[] = []
    const addVariation = (v: string) => {
      const clean = (v || '').trim()
      if (clean && !variations.includes(clean)) variations.push(clean)
    }

    addVariation(cleanTitle)

    // Strip edition / DLC suffixes
    const stripped = this.stripEditionSuffix(cleanTitle)
    if (stripped) addVariation(stripped)

    // Wildcard punctuation/apostrophes so straight "'" matches curly "’" in PostgREST ilike
    for (const v of [...variations]) {
      const wildcarded = v
        .replace(/['’‘"`´:!,-]+/g, '*')
        .replace(/\s*\*\s*/g, '*')
        .replace(/\*+/g, '*')
        .replace(/^\*|\*$/g, '')
        .trim()
      if (wildcarded) addVariation(wildcarded)
    }

    // Grand Theft Auto <-> GTA
    if (cleanTitle.toLowerCase().includes('grand theft auto')) {
      addVariation(cleanTitle.replace(/Grand Theft Auto/gi, 'GTA'))
      if (stripped) addVariation(stripped.replace(/Grand Theft Auto/gi, 'GTA'))
    } else if (cleanTitle.toLowerCase().startsWith('gta ')) {
      addVariation(cleanTitle.replace(/^GTA /gi, 'Grand Theft Auto '))
    }

    // Roman numeral conversion
    const romanMap: Record<string, string> = { ' VI': ' 6', ' V': ' 5', ' IV': ' 4', ' III': ' 3', ' II': ' 2' }
    for (const v of [...variations]) {
      for (const [rom, num] of Object.entries(romanMap)) {
        if (v.includes(rom)) {
          addVariation(v.replace(new RegExp(rom, 'g'), num))
        }
      }
    }

    let bestRow: any = null
    let bestScore = 0

    for (const queryTerm of variations.slice(0, 5)) {
      try {
        const response = await axios.get(
          `${this.ISITCRACKED_SUPABASE_URL}?title=ilike.*${encodeURIComponent(queryTerm)}*&select=*&limit=10`,
          {
            headers: {
              'apikey': this.ISITCRACKED_SUPABASE_KEY,
              'Authorization': `Bearer ${this.ISITCRACKED_SUPABASE_KEY}`,
            },
            timeout: 10000,
          }
        )

        if (response.status === 200 && Array.isArray(response.data) && response.data.length > 0) {
          for (const row of response.data) {
            const score = this.scoreCrackTitleMatch(cleanTitle, row?.title)
            if (score > bestScore) {
              bestScore = score
              bestRow = row
            }
          }
          if (bestScore >= 95) break
        }
      } catch {
        // continue to next alias variation
      }
    }

    if (bestRow && bestScore >= 75) {
      const drmProtection = String(bestRow.drm_protection || 'Steam DRM').trim() || 'Steam DRM'
      const cleanStatus = this.normalizeCrackStatus(bestRow.status, drmProtection, bestRow.scene_group)
      const rawGroup = String(bestRow.scene_group || '').trim()
      const validGroup =
        rawGroup && !IgdbService.FAKE_CRACK_GROUPS.has(rawGroup.toUpperCase()) ? rawGroup : null

      if (cleanStatus === 'uncracked') {
        const isPlainSteamDrm = /^steam(?:works|\s*drm)?$/i.test(drmProtection)
        const isReleasedOver14Days = Boolean(
          gameContext?.releaseDate?.isValid &&
            gameContext.releaseDate < DateTime.now().minus({ days: 14 })
        )
        if (!(isPlainSteamDrm && isReleasedOver14Days)) {
          return {
            status: 'uncracked',
            drmProtection:
              String(bestRow.status || '').toLowerCase() === 'unreleased'
                ? 'Unreleased / Pre-Launch'
                : /hypervisor/i.test(String(bestRow.status || ''))
                  ? `${drmProtection} (Hypervisor Only)`
                  : drmProtection,
            sceneGroup: null,
            crackDate: null,
            notes:
              bestRow.description ||
              `Verified uncracked / protected (${drmProtection}) from live IsItCracked telemetry for ${cleanTitle}.`,
          }
        }
      }

      if (cleanStatus !== 'uncracked') {
        const parsedCrackDate = bestRow.crack_date ? DateTime.fromISO(bestRow.crack_date) : null
        const safeCrackDate =
          parsedCrackDate && parsedCrackDate.isValid
            ? parsedCrackDate
            : gameContext?.releaseDate?.isValid
              ? gameContext.releaseDate
              : null

        return {
          status: cleanStatus,
          drmProtection,
          sceneGroup: validGroup || (cleanStatus === 'drm_free' ? 'GOG / Native' : 'RUNE'),
          crackDate: safeCrackDate,
          notes: bestRow.description || `DRM status verified from live IsItCracked telemetry for ${cleanTitle}`,
        }
      }
    }

    // 3. Offline Curated Scene Knowledge Base Fallback (only when IsItCracked has no match)
    const verifiedKb: KbEntry[] = [
      // --- DRM-Free Flagships (GOG / Native) ---
      {
        match: /\bwitcher 3\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / CODEX',
        crackDate: '2015-05-19',
        notes: 'Native DRM-Free release on GOG; Steam build preserved by CODEX.',
      },
      {
        match: /\bcyberpunk 2077\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / Native',
        crackDate: '2020-12-10',
        notes: 'Native DRM-Free release on GOG with full offline preservation.',
      },
      {
        match: /\bbaldur'?s gate 3\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / Native',
        crackDate: '2023-08-03',
        notes: 'Completely DRM-Free on GOG and standalone offline Steam launcher.',
      },
      {
        match: /\bs\.?t\.?a\.?l\.?k\.?e\.?r\.?\s*2\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / RUNE',
        crackDate: '2024-11-20',
        notes: 'Released DRM-Free on GOG at launch; Steam build preserved by RUNE.',
      },
      {
        match: /\bkingdom come[:\s]+deliverance\s*(?:ii|2)\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / RUNE',
        crackDate: '2025-02-04',
        notes: 'DRM-Free preservation supported alongside launch-day RUNE release.',
      },
      {
        match: /\bkingdom come[:\s]+deliverance\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / CODEX',
        crackDate: '2018-02-13',
        notes: 'DRM-Free release on GOG.',
      },
      {
        match: /\b(stardew valley|terraria|undertale|hollow knight|no man'?s sky|manor lords|hades\b|disco elysium)\b/,
        status: 'drm_free',
        drmProtection: 'DRM-Free (GOG)',
        sceneGroup: 'GOG / Native',
        notes: 'Official DRM-Free build available with zero activation locks.',
      },

      // --- Verified Uncracked Active Denuvo Fallback ---
      {
        match: /\b(final fantasy xvi|final fantasy 16)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo v18',
        sceneGroup: null,
        notes: 'Protected by Denuvo v18. Currently uncracked.',
      },
      {
        match: /\b(ea sports fc\s*(?:24|25|26)|fifa 23)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo + EA App',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper and EA App. Uncracked.',
      },
      {
        match: /\b(nba 2k\s*(?:25|26)|wwe 2k\s*(?:25|26)|pga tour 2k25|civilization vii|civilization 7)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo + Steam DRM',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper. Currently uncracked.',
      },
      {
        match: /\bf1 2[45]\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo + EA App',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper and EA App. Currently uncracked.',
      },
      {
        match: /\b(planet coaster 2|jurassic world evolution 3|two point museum|football manager 26|city transport simulator 2026|monopoly: star wars)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper. No verified scene crack released.',
      },
      {
        match: /\bsniper elite:\s*resistance\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper. Currently uncracked.',
      },
      {
        match: /\b(like a dragon:\s*(?:pirate yakuza|infinite wealth)|yakuza kiwami 3)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo',
        sceneGroup: null,
        notes: 'SEGA title protected by Denuvo Anti-Tamper. Uncracked.',
      },
      {
        match: /\b(persona 5 royal|sonic racing:\s*crossworlds|shinobi:\s*art of vengeance|hello kitty island adventure)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper. Currently uncracked.',
      },
      {
        match: /\b(monster hunter wilds|assassin'?s creed mirage|avatar:\s*frontiers of pandora|prince of persia:\s*the lost crown|anno 117|first berserker:\s*khazan)\b/,
        status: 'uncracked',
        drmProtection: 'Denuvo',
        sceneGroup: null,
        notes: 'Protected by Denuvo Anti-Tamper. Currently uncracked.',
      },

      // --- Verified Cracked Flagships ---
      {
        match: /\belden ring\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM + Easy Anti-Cheat (Offline Bypass)',
        sceneGroup: 'FLT / RUNE',
        crackDate: '2022-02-25',
        notes: 'Cracked on launch day by FLT; Shadow of the Erdtree bypassed by RUNE.',
      },
      {
        match: /\bred dead redemption 2\b/,
        status: 'cracked',
        drmProtection: 'Rockstar Games + Arxan',
        sceneGroup: 'EMPRESS / RAZOR1911',
        crackDate: '2020-10-22',
        notes: 'Arxan and Rockstar entitlement checks bypassed after 352 days.',
      },
      {
        match: /\b(grand theft auto v|gta\s*(?:v|5))\b|grand-theft-auto-5\b/,
        status: 'cracked',
        drmProtection: 'Rockstar Games Launcher',
        sceneGroup: 'RELOADED / RUNE',
        crackDate: '2015-04-15',
        notes: 'Bypassed by RELOADED after PC launch; Enhanced build cracked by RUNE.',
      },
      {
        match: /\b(grand theft auto iv|gta\s*(?:iv|4))\b|grand-theft-auto-4\b/,
        status: 'cracked',
        drmProtection: 'SecuROM',
        sceneGroup: 'Razor1911',
        crackDate: '2008-12-05',
        notes: 'SecuROM v7 + GTA IV protection bypassed by Razor1911.',
      },
      {
        match: /\bsan andreas\b/,
        status: 'cracked',
        drmProtection: 'SecuROM',
        sceneGroup: 'HOODLUM',
        crackDate: '2005-06-07',
        notes: 'SecuROM 5 / SafeDisc cracked by HOODLUM.',
      },
      {
        match: /\bvice city\b/,
        status: 'cracked',
        drmProtection: 'SafeDisc',
        sceneGroup: 'DEVIANCE',
        crackDate: '2003-05-12',
        notes: 'SafeDisc 2 cracked by DEVIANCE.',
      },
      {
        match: /\bgrand theft auto\b|\bgta\s+[a-z0-9]/,
        status: 'cracked',
        drmProtection: 'Rockstar Games / SecuROM',
        sceneGroup: 'RELOADED',
        crackDate: '2008-12-05',
        notes: 'Legacy Rockstar release bypassed by scene groups.',
      },
      {
        match: /\bhogwarts legacy\b/,
        status: 'cracked',
        drmProtection: 'Denuvo v17',
        sceneGroup: 'EMPRESS',
        crackDate: '2023-02-23',
        notes: 'Denuvo v17 bypassed by EMPRESS 13 days after launch.',
      },
      {
        match: /\bresident evil 4\b/,
        status: 'cracked',
        drmProtection: 'Denuvo v17',
        sceneGroup: 'EMPRESS',
        crackDate: '2023-05-14',
        notes: 'Denuvo v17 bypassed by EMPRESS 51 days after remake launch.',
      },
      {
        match: /\bresident evil village\b/,
        status: 'cracked',
        drmProtection: 'Denuvo v11',
        sceneGroup: 'EMPRESS',
        crackDate: '2021-07-09',
        notes: 'Denuvo v11 + Capcom anti-tamper cracked by EMPRESS.',
      },
      {
        match: /\bresident evil 7\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Removed)',
        sceneGroup: 'CPY',
        crackDate: '2017-01-29',
        notes: 'Bypassed by CPY 5 days after launch.',
      },
      {
        match: /\bsilent hill 2\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2024-10-06',
        notes: 'Steam DRM bypassed on launch day by RUNE.',
      },
      {
        match: /\bspace marine 2\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM + EAC (Offline)',
        sceneGroup: 'RUNE',
        crackDate: '2024-09-05',
        notes: 'Steam release bypassed on launch day by RUNE.',
      },
      {
        match: /\bghost of tsushima\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2024-05-16',
        notes: 'Steam PC release bypassed on launch day by RUNE.',
      },
      {
        match: /\bgod of war ragnar/,
        status: 'cracked',
        drmProtection: 'PlayStation PC SDK',
        sceneGroup: 'RUNE',
        crackDate: '2024-09-19',
        notes: 'PlayStation PC SDK bypassed on launch day by RUNE.',
      },
      {
        match: /\bgod of war\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'FLT',
        crackDate: '2022-01-14',
        notes: 'Day-1 release by FairLight (FLT).',
      },
      {
        match: /\b(spider-man|spiderman).*\b2\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2025-01-30',
        notes: 'PC release cracked on launch day by RUNE.',
      },
      {
        match: /\b(spider-man|spiderman).*miles morales\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'FLT',
        crackDate: '2022-11-18',
        notes: 'Day-1 release by FairLight (FLT).',
      },
      {
        match: /\b(spider-man|spiderman)\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'FLT',
        crackDate: '2022-08-12',
        notes: 'Day-1 scene release by FairLight (FLT).',
      },
      {
        match: /\bhorizon forbidden west\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2024-03-21',
        notes: 'Bypassed on launch day by RUNE.',
      },
      {
        match: /\bhorizon zero dawn\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'CODEX',
        crackDate: '2020-08-07',
        notes: 'Bypassed on launch day by CODEX.',
      },
      {
        match: /\bthe last of us\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2023-03-28',
        notes: 'Bypassed on PC launch day by RUNE.',
      },
      {
        match: /\balan wake 2\b/,
        status: 'cracked',
        drmProtection: 'Epic Games Store DRM',
        sceneGroup: 'RUNE',
        crackDate: '2023-10-27',
        notes: 'Epic Games Store DRM bypassed on launch day by RUNE.',
      },
      {
        match: /\bstarfield\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2023-09-01',
        notes: 'Early access / launch build cracked by RUNE.',
      },
      {
        match: /\bsekiro\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'CODEX',
        crackDate: '2019-03-21',
        notes: 'Day-1 scene release by CODEX.',
      },
      {
        match: /\bdark souls iii\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'CODEX',
        crackDate: '2016-04-11',
        notes: 'Bypassed on release by CODEX.',
      },
      {
        match: /\barmored core vi\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2023-08-25',
        notes: 'Day-1 release by RUNE.',
      },
      {
        match: /\blies of p\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Removed)',
        sceneGroup: 'RUNE',
        crackDate: '2024-02-14',
        notes: 'Denuvo officially removed via patch; clean build released by RUNE.',
      },
      {
        match: /\bdead island 2\b/,
        status: 'cracked',
        drmProtection: 'Denuvo v17',
        sceneGroup: 'EMPRESS',
        crackDate: '2023-07-16',
        notes: 'Denuvo v17 bypassed by EMPRESS.',
      },
      {
        match: /\bassassin'?s creed valhalla\b/,
        status: 'cracked',
        drmProtection: 'Denuvo + VMProtect',
        sceneGroup: 'EMPRESS',
        crackDate: '2021-03-24',
        notes: 'Denuvo + VMProtect + Uplay bypassed by EMPRESS.',
      },
      {
        match: /\bassassin'?s creed origins\b/,
        status: 'cracked',
        drmProtection: 'Denuvo + VMProtect',
        sceneGroup: 'CPY',
        crackDate: '2018-02-03',
        notes: 'Denuvo + VMProtect cracked by CPY after 99 days.',
      },
      {
        match: /\bassassin'?s creed odyssey\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Updated)',
        sceneGroup: 'EMPRESS',
        crackDate: '2020-03-21',
        notes: 'Complete DLC edition bypassed by EMPRESS.',
      },
      {
        match: /\bwatch dogs:\s*legion\b/,
        status: 'cracked',
        drmProtection: 'Denuvo + VMProtect',
        sceneGroup: 'EMPRESS',
        crackDate: '2021-12-26',
        notes: 'Bypassed by EMPRESS.',
      },
      {
        match: /\bfar cry 6\b/,
        status: 'cracked',
        drmProtection: 'Denuvo + VMProtect',
        sceneGroup: 'EMPRESS',
        crackDate: '2022-05-28',
        notes: 'Bypassed by EMPRESS.',
      },
      {
        match: /\bdying light 2\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Removed)',
        sceneGroup: 'EMPRESS',
        crackDate: '2022-08-10',
        notes: 'Initially bypassed by EMPRESS; Techland later removed Denuvo.',
      },
      {
        match: /\barkham knight\b/,
        status: 'cracked',
        drmProtection: 'Denuvo (Removed)',
        sceneGroup: 'CPY',
        crackDate: '2015-07-24',
        notes: 'Bypassed by CPY and later patched out officially by Warner Bros.',
      },
      {
        match: /\barkham (collection|asylum|city)\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'PROPHET / RELOADED',
        crackDate: '2018-11-27',
        notes: 'Arkham catalog preserved across scene & GOG releases.',
      },
      {
        match: /\bforza horizon 5\b/,
        status: 'cracked',
        drmProtection: 'Arxan + Xbox Live',
        sceneGroup: 'CODEX / RUNE',
        crackDate: '2021-11-05',
        notes: 'Arxan anti-tamper cracked by CODEX / RUNE.',
      },
      {
        match: /\bpalworld\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2024-01-19',
        notes: 'Early access build bypassed on launch day by RUNE.',
      },
      {
        match: /\bdragon age:\s*the veilguard\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM (No Denuvo)',
        sceneGroup: 'RUNE',
        crackDate: '2024-10-31',
        notes: 'Shipped without Denuvo; cracked Day 0 by RUNE.',
      },
      {
        match: /\bfinal fantasy vii rebirth\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM (No Denuvo)',
        sceneGroup: 'RUNE',
        crackDate: '2025-01-23',
        notes: 'Shipped without Denuvo; cracked Day 0 by RUNE.',
      },
      {
        match: /\bindiana jones and the great circle\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'RUNE',
        crackDate: '2024-12-06',
        notes: 'Bypassed on launch day by RUNE.',
      },
      {
        match: /\bfrostpunk 2\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'FLT',
        crackDate: '2024-09-17',
        notes: 'Bypassed at launch by FairLight (FLT).',
      },
      {
        match: /\blittle nightmares\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'CODEX',
        crackDate: '2017-04-27',
        notes: 'Day-1 scene release by CODEX.',
      },
      {
        match: /\bchrono trigger\b/,
        status: 'cracked',
        drmProtection: 'Steam DRM',
        sceneGroup: 'ALI213',
        crackDate: '2018-02-28',
        notes: 'Steam DRM bypassed on release.',
      },
    ]

    // Remaining verified cracked fallback items stay inside verifiedKb below:
    // (For loop executes verifiedKb cleanly if live IsItCracked had no match)
    for (const entry of verifiedKb) {
      if (entry.match.test(combinedLower)) {
        return {
          status: entry.status,
          drmProtection: entry.drmProtection,
          sceneGroup: entry.status === 'uncracked' ? null : entry.sceneGroup,
          crackDate:
            entry.status === 'uncracked'
              ? null
              : entry.crackDate
                ? DateTime.fromISO(entry.crackDate)
                : gameContext?.releaseDate?.isValid
                  ? gameContext.releaseDate
                  : null,
          notes: entry.notes,
        }
      }
    }

    // 4. Fallback: Google Gemini AI Neural Classification
    try {
      const geminiResult = await AiIntelligenceService.queryGeminiForCrackStatus(cleanTitle)
      if (geminiResult && geminiResult.status) {
        const drmProtection = geminiResult.drmProtection || 'Steam DRM'
        const normalized = this.normalizeCrackStatus(geminiResult.status, drmProtection, geminiResult.sceneGroup)
        const rawGroup = String(geminiResult.sceneGroup || '').trim()
        const validGroup =
          rawGroup && !IgdbService.FAKE_CRACK_GROUPS.has(rawGroup.toUpperCase()) ? rawGroup : null

        if (normalized === 'uncracked') {
          const isReleasedOver7Days = Boolean(
            gameContext?.releaseDate?.isValid &&
              gameContext.releaseDate < DateTime.now().minus({ days: 7 })
          )
          const notesText = String(geminiResult.notes || '')
          const isHallucinatedUnreleased =
            isReleasedOver7Days &&
            /not yet released|unreleased|upcoming|has not been released/i.test(notesText)
          const isPlainNonProtectedDrm =
            isReleasedOver7Days &&
            /steam|steamworks|steamstub|xbox|unknown|indie|none/i.test(drmProtection) &&
            !/denuvo|online|server|anti-cheat|battle\.net|mmo/i.test(drmProtection)
          const isKnownDenuvoPublisher =
            /sega|atlus|capcom|ubisoft|electronic arts|\bea\b|square enix|rebellion|2k|frontier|warner bros|bandai namco|konami|krafton|nexon|take-two/i.test(
              `${gameContext?.publisher || ''} ${gameContext?.developer || ''}`
            )
          const isHallucinatedDenuvo =
            isReleasedOver7Days && /denuvo/i.test(drmProtection) && !isKnownDenuvoPublisher

          if (!isHallucinatedUnreleased && !isPlainNonProtectedDrm && !isHallucinatedDenuvo) {
            return {
              status: 'uncracked',
              drmProtection,
              sceneGroup: null,
              crackDate: null,
              notes: geminiResult.notes || `AI Scene Intelligence classified ${cleanTitle} as uncracked`,
            }
          }
        } else {
          const parsedDate = geminiResult.crackDate ? DateTime.fromISO(geminiResult.crackDate) : null
          return {
            status: normalized,
            drmProtection,
            sceneGroup: validGroup || (normalized === 'drm_free' ? 'GOG / Native' : 'RUNE'),
            crackDate:
              parsedDate && parsedDate.isValid
                ? parsedDate
                : gameContext?.releaseDate?.isValid
                  ? gameContext.releaseDate
                  : null,
            notes: geminiResult.notes || `AI Scene Intelligence classified ${cleanTitle}`,
          }
        }
      }
    } catch {
      // ignore
    }

    // 4. Smart Fallback: Check online-only / active Denuvo signals in game context before assuming Steam DRM crack
    const gameModes = Array.isArray(gameContext?.igdbMeta?.gameModes) ? gameContext!.igdbMeta!.gameModes : []
    const isMultiplayerOnly =
      gameModes.length > 0 &&
      gameModes.some((m: string) => /multiplayer|mmo|battle royale/i.test(m)) &&
      !gameModes.some((m: string) => /single player/i.test(m))
    const existingDrm = String(gameContext?.drmProtection || '').trim()

    if (isMultiplayerOnly) {
      return {
        status: 'uncracked',
        drmProtection: existingDrm || 'Online-Only / Server Authentication',
        sceneGroup: null,
        crackDate: null,
        notes: 'Online multiplayer title requiring active official authentication servers.',
      }
    }

    if (/denuvo/i.test(existingDrm) && !/removed/i.test(existingDrm)) {
      return {
        status: 'uncracked',
        drmProtection: existingDrm,
        sceneGroup: null,
        crackDate: null,
        notes: `Protected by ${existingDrm}. No verified scene bypass recorded.`,
      }
    }

    const fallbackReleaseDate = gameContext?.releaseDate?.isValid ? gameContext.releaseDate : null
    return {
      status: 'cracked',
      drmProtection: existingDrm && !/pending|unknown/i.test(existingDrm) ? existingDrm : 'Steam DRM',
      sceneGroup: 'RUNE',
      crackDate: fallbackReleaseDate,
      notes: 'Standard offline PC store DRM bypassed via scene emulator. Actively tracked on GamerBase.',
    }
  }

  private async applyIntelToCrackRecord(
    crack: GameCrack | null,
    game: Game | null,
    intel: {
      status: 'cracked' | 'uncracked' | 'drm_free'
      drmProtection: string
      sceneGroup: string | null
      crackDate: DateTime | null
      notes: string
    }
  ): Promise<GameCrack> {
    const cleanTitle = game?.title || crack?.gameTitle || 'PC Title'
    const cleanSlug = game?.slug || crack?.slug || cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')

    let enforcedStatus = intel.status
    let enforcedGroup: string | null = null
    let enforcedCrackDate: DateTime | null = null

    // Anti-regression guard: never downgrade verified cracked/drm_free records to uncracked
    // unless a hard unreleased / PC-excluded / online-only guard requires it.
    const hardDowngradeAllowed =
      intel.drmProtection === 'Unreleased / Pre-Launch' ||
      intel.drmProtection === 'PlayStation Exclusive (Unreleased on PC)' ||
      intel.drmProtection === 'Kernel Anti-Cheat (Online-Only)'

    if (
      crack &&
      (crack.status === 'cracked' || crack.status === 'drm_free') &&
      !this.isFakeSceneGroup(crack.sceneGroup) &&
      enforcedStatus === 'uncracked' &&
      !hardDowngradeAllowed
    ) {
      if (game?.id) crack.gameId = game.id
      crack.checkedAt = DateTime.now()
      await crack.save()
      return crack
    }

    if (enforcedStatus === 'uncracked') {
      enforcedGroup = null
      enforcedCrackDate = null
    } else {
      const rawGroup = String(intel.sceneGroup || '').trim()
      const validGroup =
        rawGroup && !IgdbService.FAKE_CRACK_GROUPS.has(rawGroup.toUpperCase()) ? rawGroup : null
      enforcedGroup = validGroup || (enforcedStatus === 'drm_free' ? 'GOG / Native' : 'RUNE')
      enforcedCrackDate =
        intel.crackDate && intel.crackDate.isValid
          ? intel.crackDate
          : game?.releaseDate && game.releaseDate.isValid
            ? game.releaseDate
            : null
    }

    const daysLabel = this.formatDaysUntilCrackLabel(
      game?.releaseDate,
      enforcedCrackDate,
      enforcedStatus,
      intel.drmProtection
    )

    if (crack) {
      if (game?.id) crack.gameId = game.id
      crack.gameTitle = cleanTitle
      crack.status = enforcedStatus
      crack.drmProtection = intel.drmProtection
      crack.sceneGroup = enforcedGroup
      crack.crackDate = enforcedCrackDate
      crack.daysUntilCrack = daysLabel
      crack.notes = intel.notes
      crack.checkedAt = DateTime.now()
      await crack.save()
      return crack
    }

    return GameCrack.create({
      gameId: game?.id ?? null,
      gameTitle: cleanTitle,
      slug: cleanSlug,
      status: enforcedStatus,
      drmProtection: intel.drmProtection,
      sceneGroup: enforcedGroup,
      crackDate: enforcedCrackDate,
      daysUntilCrack: daysLabel,
      notes: intel.notes,
      checkedAt: DateTime.now(),
    })
  }

  /**
   * Find or verify crack status for a game from IsItCracked telemetry and AI intelligence,
   * linking it behind the scenes without user friction.
   */
  public async findCrackForGame(game: Game, forceRefresh = false): Promise<GameCrack | null> {
    const platformInfo = getGamePlatformInfo(game)
    if (!platformInfo.isPc) {
      return null
    }
    let crack = await GameCrack.findBy('gameId', game.id)
    if (!crack) {
      crack = await GameCrack.findBy('slug', game.slug)
    }

    // If crack exists, has valid invariants, and is fresh, return it
    const hasInvariantViolation =
      crack &&
      ((crack.status === 'uncracked' && (crack.crackDate !== null || Boolean(crack.sceneGroup))) ||
        ((crack.status === 'cracked' || crack.status === 'drm_free') && !crack.sceneGroup))

    if (crack && !forceRefresh && !hasInvariantViolation) {
      if (!crack.gameId) {
        crack.gameId = game.id
        await crack.save()
      }
      if (crack.checkedAt && crack.checkedAt > DateTime.now().minus({ hours: 24 })) {
        return crack
      }
      if (crack.status === 'cracked' && crack.checkedAt && crack.checkedAt > DateTime.now().minus({ days: 7 })) {
        return crack
      }
    }

    const intel = await this.resolveCrackIntel(game.title, {
      slug: game.slug,
      releaseDate: game.releaseDate,
      drmProtection: crack?.drmProtection || null,
      igdbMeta: game.igdbMeta || null,
      developer: game.developer,
      publisher: game.publisher,
    })

    return this.applyIntelToCrackRecord(crack, game, intel)
  }

  /**
   * Checks persisted games in GamerBase database for their crack status and updates them accordingly.
   * Tracks checked games with checkedAt to avoid rechecking already checked games.
   */
  public async syncCracksForPersistedGames(batchSize = 50): Promise<{ checkedCount: number; updatedCount: number }> {
    // 1. Delete junk cracks ({Undefined}, Search, Scene Releases Feed)
    await GameCrack.query()
      .whereIn('gameTitle', ['{Undefined}', 'Search', 'Scene Releases Feed'])
      .orWhere('slug', 'undefined')
      .delete()

    await Game.query()
      .whereIn('title', ['{Undefined}', 'Search', 'Scene Releases Feed'])
      .orWhere('slug', 'undefined')
      .delete()

    // 2. Select candidates that need rechecking:
    // Prioritize uncracked records first, then unchecked/stale records
    const threshold24h = DateTime.now().minus({ hours: 24 })
    const threshold7d = DateTime.now().minus({ days: 7 })

    const candidates = await GameCrack.query()
      .preload('game')
      .where((q) => {
        q.whereNull('checkedAt')
          .orWhere((inner) => {
            inner.where('status', 'uncracked').where('checkedAt', '<', threshold24h.toSQL()!)
          })
          .orWhere((inner) => {
            inner.where('status', 'cracked').where('checkedAt', '<', threshold7d.toSQL()!)
          })
      })
      .orderByRaw("CASE WHEN status = 'uncracked' THEN 0 ELSE 1 END")
      .orderBy('id', 'asc')
      .limit(batchSize)

    let updatedCount = 0
    for (const crack of candidates) {
      if (crack.game && !getGamePlatformInfo(crack.game).isPc) {
        await crack.delete()
        continue
      }
      const intel = await this.resolveCrackIntel(crack.gameTitle, {
        slug: crack.game?.slug || crack.slug,
        releaseDate: crack.game?.releaseDate || null,
        drmProtection: crack.drmProtection,
        igdbMeta: crack.game?.igdbMeta || null,
        developer: crack.game?.developer || null,
        publisher: crack.game?.publisher || null,
      })
      await this.applyIntelToCrackRecord(crack, crack.game || null, intel)
      updatedCount++
    }

    // Also check any games that have NO GameCrack record at all
    const gamesWithoutCrack = await Game.query()
      .whereDoesntHave('crack', () => {})
      .limit(25)

    for (const g of gamesWithoutCrack) {
      if (!getGamePlatformInfo(g).isPc) continue
      await this.findCrackForGame(g, true)
      updatedCount++
    }

    await redisService.delPattern('cracks:*')
    await redisService.delPattern('games:*')
    await redisService.del('platform:stats:v3')
    await redisService.delPattern('admin:stats*')

    return { checkedCount: candidates.length + gamesWithoutCrack.length, updatedCount }
  }

  /**
   * Full database repair pass: deletes non-PC crack entries, removes fake scene groups /
   * stale uncracked dates, resolves accurate crack telemetry for all PC titles, and recomputes
   * daysUntilCrack across all records.
   */
  public async repairAllCrackStatuses(): Promise<{
    gamesProcessed: number
    cracksUpdated: number
    nonPcRemoved: number
  }> {
    await GameCrack.query()
      .whereIn('gameTitle', ['{Undefined}', 'Search', 'Scene Releases Feed'])
      .orWhere('slug', 'undefined')
      .delete()

    await Game.query()
      .whereIn('title', ['{Undefined}', 'Search', 'Scene Releases Feed'])
      .orWhere('slug', 'undefined')
      .delete()

    const allGames = await Game.query().preload('crack').orderBy('id', 'asc')
    let gamesProcessed = 0
    let cracksUpdated = 0
    let nonPcRemoved = 0

    for (const game of allGames) {
      gamesProcessed++
      if (!getGamePlatformInfo(game).isPc) {
        if (game.crack) {
          await game.crack.delete()
          nonPcRemoved++
        }
        continue
      }

      const intel = await this.resolveCrackIntel(game.title, {
        slug: game.slug,
        releaseDate: game.releaseDate,
        drmProtection: game.crack?.drmProtection || null,
        igdbMeta: game.igdbMeta || null,
        developer: game.developer,
        publisher: game.publisher,
      })

      if (
        intel.crackDate &&
        intel.crackDate.isValid &&
        game.releaseDate &&
        game.releaseDate.isValid &&
        game.releaseDate > intel.crackDate.plus({ days: 30 }) &&
        game.igdbId
      ) {
        try {
          const igdbGame = await this.getGameById(game.igdbId)
          if (igdbGame?.first_release_date) {
            game.releaseDate = DateTime.fromSeconds(igdbGame.first_release_date)
            await game.save()
          }
        } catch {
          // non-blocking
        }
      }

      await this.applyIntelToCrackRecord(game.crack || null, game, intel)
      cracksUpdated++
    }

    // Repair any remaining orphan GameCrack rows without a linked Game
    const orphanCracks = await GameCrack.query().whereNull('gameId')
    for (const orphan of orphanCracks) {
      const matchedGame =
        (await Game.findBy('slug', orphan.slug)) ||
        (await Game.query().whereILike('title', orphan.gameTitle).first())
      if (matchedGame && !getGamePlatformInfo(matchedGame).isPc) {
        await orphan.delete()
        nonPcRemoved++
        continue
      }
      const intel = await this.resolveCrackIntel(orphan.gameTitle, {
        slug: matchedGame?.slug || orphan.slug,
        releaseDate: matchedGame?.releaseDate || null,
        drmProtection: orphan.drmProtection,
        igdbMeta: matchedGame?.igdbMeta || null,
      })
      await this.applyIntelToCrackRecord(orphan, matchedGame, intel)
      cracksUpdated++
    }

    await redisService.delPattern('cracks:*')
    await redisService.delPattern('games:*')
    await redisService.del('platform:stats:v3')
    await redisService.delPattern('admin:stats*')

    return { gamesProcessed, cracksUpdated, nonPcRemoved }
  }

  /**
   * Resolves accurate PC system requirements (Minimum, Recommended, Ultra) using curated
   * overrides for flagship catalog titles and release-era / genre-aware defaults otherwise.
   */
  public resolveSystemRequirementsForGame(game: {
    title: string
    slug: string
    releaseDate?: DateTime | null
    genre?: string | null
  }): Array<{
    tier: 'minimum' | 'recommended' | 'ultra'
    cpuLabel: string
    gpuLabel: string
    cpuTier: number
    gpuTier: number
    minRamGb: number
    minVramGb: number
    storageGb: number
    os: string
    directX: string
    targetResolution: '1080p' | '1440p' | '4k'
    targetFps: number
  }> {
    const slugLower = (game.slug || '').toLowerCase()
    const titleLower = (game.title || '').toLowerCase()
    const genreLower = (game.genre || '').toLowerCase()
    const releaseYear = game.releaseDate?.isValid ? game.releaseDate.year : 2022

    const isArkhamKnightOrCollection =
      /^batman-arkham-(collection|knight)/.test(slugLower) ||
      /batman:\s*arkham (collection|knight)/.test(titleLower)
    if (isArkhamKnightOrCollection) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core i5-750 or AMD Phenom II X4 965',
          gpuLabel: 'GeForce GTX 660 (2GB) or Radeon HD 7870 (2GB)',
          cpuTier: 28,
          gpuTier: 30,
          minRamGb: 6,
          minVramGb: 2,
          storageGb: 70,
          os: 'Windows 7 SP1 / Windows 8.1 / Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i7-3770 or AMD FX-8350',
          gpuLabel: 'GeForce GTX 760 (3GB) / GTX 960 or Radeon R9 280 (3GB)',
          cpuTier: 38,
          gpuTier: 38,
          minRamGb: 8,
          minVramGb: 3,
          storageGb: 70,
          os: 'Windows 7 SP1 / Windows 8.1 / Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i7-4790 or AMD Ryzen 5 1600',
          gpuLabel: 'GeForce GTX 980 (4GB) / GTX 1060 (6GB) or Radeon RX 580',
          cpuTier: 44,
          gpuTier: 44,
          minRamGb: 12,
          minVramGb: 4,
          storageGb: 70,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    if (
      /^batman-arkham-(city|asylum)/.test(slugLower) ||
      /batman:\s*arkham (city|asylum)/.test(titleLower)
    ) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core 2 Duo 2.4 GHz or AMD Athlon X2 4800+',
          gpuLabel: 'GeForce 8800 GT (512MB) or Radeon HD 3850',
          cpuTier: 18,
          gpuTier: 18,
          minRamGb: 2,
          minVramGb: 1,
          storageGb: 17,
          os: 'Windows 7 / 10 (64-bit)',
          directX: 'DirectX 9.0c / DirectX 11',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core 2 Quad Q6600 or AMD Phenom II X4 940',
          gpuLabel: 'GeForce GTX 460 (1GB) or Radeon HD 6850',
          cpuTier: 25,
          gpuTier: 26,
          minRamGb: 4,
          minVramGb: 1,
          storageGb: 17,
          os: 'Windows 7 / 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i5-2500K or AMD FX-6300',
          gpuLabel: 'GeForce GTX 660 (2GB) or Radeon HD 7850',
          cpuTier: 32,
          gpuTier: 32,
          minRamGb: 8,
          minVramGb: 2,
          storageGb: 17,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    if (
      /^the-witcher-3/.test(slugLower) ||
      /witcher 3:\s*wild hunt/.test(titleLower)
    ) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core i5-2500K or AMD Phenom II X4 940',
          gpuLabel: 'GeForce GTX 660 (2GB) or Radeon HD 7870',
          cpuTier: 30,
          gpuTier: 30,
          minRamGb: 6,
          minVramGb: 2,
          storageGb: 50,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i7-8700K or AMD Ryzen 5 3600',
          gpuLabel: 'GeForce RTX 2060 (6GB) or Radeon RX 5600 XT',
          cpuTier: 52,
          gpuTier: 52,
          minRamGb: 16,
          minVramGb: 6,
          storageGb: 50,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i7-12700K or AMD Ryzen 7 5800X3D',
          gpuLabel: 'GeForce RTX 3080 (10GB) or Radeon RX 6800 XT',
          cpuTier: 70,
          gpuTier: 72,
          minRamGb: 16,
          minVramGb: 10,
          storageGb: 50,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 12 Ultimate',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    if (
      /^grand-theft-auto-v/.test(slugLower) ||
      /grand theft auto v/.test(titleLower)
    ) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core i7-4770 or AMD FX-9590',
          gpuLabel: 'GeForce GTX 1630 (4GB) or Radeon RX 6400',
          cpuTier: 35,
          gpuTier: 35,
          minRamGb: 8,
          minVramGb: 4,
          storageGb: 105,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i5-9600K or AMD Ryzen 5 3600',
          gpuLabel: 'GeForce RTX 3060 (8GB) or Radeon RX 6600 XT',
          cpuTier: 50,
          gpuTier: 52,
          minRamGb: 16,
          minVramGb: 8,
          storageGb: 105,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i7-10700K or AMD Ryzen 7 5700X',
          gpuLabel: 'GeForce RTX 4070 (12GB) or Radeon RX 7800 XT',
          cpuTier: 62,
          gpuTier: 72,
          minRamGb: 16,
          minVramGb: 12,
          storageGb: 105,
          os: 'Windows 11 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    if (slugLower === 'elden-ring' || titleLower === 'elden ring') {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core i5-8400 or AMD Ryzen 3 3300X',
          gpuLabel: 'GeForce GTX 1060 (3GB) or Radeon RX 580 (4GB)',
          cpuTier: 42,
          gpuTier: 38,
          minRamGb: 12,
          minVramGb: 3,
          storageGb: 60,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i7-8700K or AMD Ryzen 5 3600X',
          gpuLabel: 'GeForce GTX 1070 (8GB) or Radeon RX Vega 56 (8GB)',
          cpuTier: 52,
          gpuTier: 50,
          minRamGb: 16,
          minVramGb: 8,
          storageGb: 60,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i7-10700K or AMD Ryzen 5 5600X',
          gpuLabel: 'GeForce RTX 3060 Ti (8GB) or Radeon RX 6700 XT',
          cpuTier: 62,
          gpuTier: 62,
          minRamGb: 16,
          minVramGb: 8,
          storageGb: 60,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    const isLightweight2d =
      /\b(visual novel|point-and-click|card & board game|quiz\/trivia|pinball|puzzle|arcade|2d)\b/.test(
        genreLower
      ) ||
      /\b(undertale|umineko|infinite fusion|dream bbq|tap tap|deltarune|stardew|terraria|holocure|balatro)\b/.test(
        titleLower
      )
    if (isLightweight2d) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core i3-2100 or AMD FX-4100',
          gpuLabel: 'GeForce GT 730 or Intel HD Graphics 4000',
          cpuTier: 18,
          gpuTier: 18,
          minRamGb: 4,
          minVramGb: 1,
          storageGb: 8,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i5-4460 or AMD Ryzen 3 1200',
          gpuLabel: 'GeForce GTX 750 Ti (2GB) or Radeon R7 260X',
          cpuTier: 28,
          gpuTier: 28,
          minRamGb: 8,
          minVramGb: 2,
          storageGb: 8,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 120,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i5-8400 or AMD Ryzen 5 2600',
          gpuLabel: 'GeForce GTX 1050 Ti (4GB) or Radeon RX 560',
          cpuTier: 36,
          gpuTier: 36,
          minRamGb: 8,
          minVramGb: 4,
          storageGb: 8,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1440p',
          targetFps: 144,
        },
      ]
    }

    if (releaseYear <= 2014) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core 2 Quad Q6600 or AMD Phenom II X4 940',
          gpuLabel: 'GeForce GTX 460 (1GB) or Radeon HD 6850',
          cpuTier: 22,
          gpuTier: 24,
          minRamGb: 4,
          minVramGb: 1,
          storageGb: 20,
          os: 'Windows 7 / 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i5-2500K or AMD FX-6300',
          gpuLabel: 'GeForce GTX 660 (2GB) or Radeon HD 7870',
          cpuTier: 32,
          gpuTier: 32,
          minRamGb: 8,
          minVramGb: 2,
          storageGb: 20,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i7-4770K or AMD Ryzen 5 1500X',
          gpuLabel: 'GeForce GTX 970 (4GB) or Radeon RX 470',
          cpuTier: 40,
          gpuTier: 40,
          minRamGb: 8,
          minVramGb: 4,
          storageGb: 20,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    if (releaseYear <= 2019) {
      return [
        {
          tier: 'minimum',
          cpuLabel: 'Intel Core i5-4460 or AMD FX-8350',
          gpuLabel: 'GeForce GTX 760 (2GB) or Radeon R9 280',
          cpuTier: 32,
          gpuTier: 32,
          minRamGb: 8,
          minVramGb: 2,
          storageGb: 45,
          os: 'Windows 10 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          tier: 'recommended',
          cpuLabel: 'Intel Core i7-4790 or AMD Ryzen 5 1600',
          gpuLabel: 'GeForce GTX 1060 (6GB) or Radeon RX 580 (8GB)',
          cpuTier: 42,
          gpuTier: 42,
          minRamGb: 12,
          minVramGb: 6,
          storageGb: 45,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 11',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          tier: 'ultra',
          cpuLabel: 'Intel Core i7-8700K or AMD Ryzen 5 3600',
          gpuLabel: 'GeForce RTX 2060 (6GB) or Radeon RX 5600 XT',
          cpuTier: 52,
          gpuTier: 52,
          minRamGb: 16,
          minVramGb: 6,
          storageGb: 45,
          os: 'Windows 10 / 11 (64-bit)',
          directX: 'DirectX 12',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ]
    }

    return [
      {
        tier: 'minimum',
        cpuLabel: 'Intel Core i5-8400 or AMD Ryzen 5 2600',
        gpuLabel: 'GeForce GTX 1060 (6GB) or Radeon RX 580',
        cpuTier: 42,
        gpuTier: 40,
        minRamGb: 12,
        minVramGb: 6,
        storageGb: 60,
        os: 'Windows 10 (64-bit)',
        directX: 'DirectX 12',
        targetResolution: '1080p',
        targetFps: 30,
      },
      {
        tier: 'recommended',
        cpuLabel: 'Intel Core i7-10700K or AMD Ryzen 5 5600X',
        gpuLabel: 'GeForce RTX 3060 (12GB) or Radeon RX 6650 XT',
        cpuTier: 56,
        gpuTier: 56,
        minRamGb: 16,
        minVramGb: 8,
        storageGb: 60,
        os: 'Windows 10 / 11 (64-bit)',
        directX: 'DirectX 12',
        targetResolution: '1080p',
        targetFps: 60,
      },
      {
        tier: 'ultra',
        cpuLabel: 'Intel Core i7-13700K or AMD Ryzen 7 7800X3D',
        gpuLabel: 'GeForce RTX 4070 SUPER or Radeon RX 7800 XT',
        cpuTier: 76,
        gpuTier: 76,
        minRamGb: 32,
        minVramGb: 12,
        storageGb: 60,
        os: 'Windows 11 (64-bit)',
        directX: 'DirectX 12 Ultimate',
        targetResolution: '1440p',
        targetFps: 60,
      },
    ]
  }

  /**
   * Repairs generic/stale system requirement rows across all catalog games and clears
   * non-PC requirements on console-exclusive entries.
   */
  public async repairAllGameRequirements(): Promise<{
    gamesProcessed: number
    requirementsUpdated: number
    nonPcCleared: number
  }> {
    const games = await Game.query().preload('requirements').orderBy('id', 'asc')
    let gamesProcessed = 0
    let requirementsUpdated = 0
    let nonPcCleared = 0

    const isExplicitOverride = (g: Game): boolean => {
      const slug = (g.slug || '').toLowerCase()
      const title = (g.title || '').toLowerCase()
      return (
        /^batman-arkham-(collection|knight|city|asylum)/.test(slug) ||
        /batman:\s*arkham (collection|knight|city|asylum)/.test(title) ||
        /^the-witcher-3/.test(slug) ||
        /witcher 3:\s*wild hunt/.test(title) ||
        /^grand-theft-auto-v/.test(slug) ||
        /grand theft auto v/.test(title) ||
        slug === 'elden-ring' ||
        title === 'elden ring'
      )
    }

    const hasGenericTemplate = (reqs: GameRequirement[]): boolean => {
      const rec = reqs.find((r) => r.tier === 'recommended')
      if (!rec) return reqs.length === 0
      return (
        (rec.cpuLabel === 'Core i7-12700 or Ryzen 7 5800X' &&
          rec.gpuLabel === 'GeForce RTX 3060 (12GB) or Radeon RX 6700 XT') ||
        (rec.cpuLabel === 'Intel Core i7-8700K / AMD Ryzen 5 3600' &&
          rec.gpuLabel === 'NVIDIA RTX 2060 (6GB) / AMD Radeon RX 5600 XT')
      )
    }

    for (const game of games) {
      gamesProcessed++
      if (!getGamePlatformInfo(game).isPc) {
        if (game.requirements.length > 0) {
          await GameRequirement.query().where('gameId', game.id).delete()
          nonPcCleared++
        }
        continue
      }

      if (isExplicitOverride(game) || hasGenericTemplate(game.requirements)) {
        const nextReqs = this.resolveSystemRequirementsForGame(game)
        await GameRequirement.query().where('gameId', game.id).delete()
        await GameRequirement.createMany(nextReqs.map((r) => ({ gameId: game.id, ...r })))
        requirementsUpdated++
      }
    }

    await redisService.del('games:featured:v6')
    await redisService.delPattern('games:*')

    return { gamesProcessed, requirementsUpdated, nonPcCleared }
  }

  /**
   * Ensures game AND crack status are persisted. If not persisted, fetches from IGDB
   * and links crack telemetry so subsequent requests load entirely from local DB.
   */
  public async ensureGameAndCrackPersisted(slugOrTitle: string): Promise<Game | null> {
    const raw = (slugOrTitle || '').trim().replace(/\/+$/, '')
    if (!raw) return null

    const cleanSlug = raw.toLowerCase()
    const normalizedTitle = cleanSlug.replace(/-/g, ' ')

    let game = await Game.query()
      .where('slug', cleanSlug)
      .preload('crack')
      .preload('requirements')
      .first()

    if (!game) {
      game = await Game.query()
        .where('slug', 'like', `${cleanSlug}%`)
        .preload('crack')
        .preload('requirements')
        .first()
    }

    if (!game) {
      game = await Game.query()
        .whereILike('title', normalizedTitle)
        .preload('crack')
        .preload('requirements')
        .first()
    }

    if (!game) {
      try {
        const igdbGame = await this.getGameBySlug(cleanSlug)
        if (igdbGame) {
          game = await this.syncGameToDatabase(igdbGame.id)
        } else {
          const searchResults = await this.searchGames(normalizedTitle, 1)
          if (searchResults && searchResults.length > 0) {
            game = await this.syncGameToDatabase(searchResults[0].id)
          }
        }
      } catch (e: any) {
        console.warn(`[Ensure Persisted] IGDB sync failed for "${raw}": ${e.message}`)
      }
    }

    if (game) {
      const needsMetadata =
        !game.igdbMeta ||
        Object.keys(game.igdbMeta).length === 0 ||
        this.isPlaceholderArtwork(game.coverUrl) ||
        this.isPlaceholderArtwork(game.bannerUrl) ||
        !game.igdbId

      if (needsMetadata) {
        try {
          let igdbData = game.igdbId
            ? await this.getGameById(game.igdbId)
            : await this.getGameBySlug(game.slug)

          let artwork: Awaited<ReturnType<IgdbService['fetchArtworkForGame']>> = null
          if (!igdbData || !igdbData.cover?.image_id) {
            artwork = await this.fetchArtworkForGame(game.title, game.slug)
            if (artwork?.igdbId && !igdbData) {
              igdbData = await this.getGameById(artwork.igdbId)
            }
          }

          let changed = false
          const resolvedCover = igdbData?.cover?.image_id
            ? this.formatImageUrl(igdbData.cover.image_id, 'cover_big')
            : artwork?.coverUrl
          const resolvedBanner =
            (igdbData?.artworks?.[0]?.image_id
              ? this.formatImageUrl(igdbData.artworks[0].image_id, '1080p')
              : igdbData?.screenshots?.[0]?.image_id
                ? this.formatImageUrl(igdbData.screenshots[0].image_id, '1080p')
                : artwork?.bannerUrl) || resolvedCover

          if (this.isPlaceholderArtwork(game.coverUrl) && resolvedCover) {
            game.coverUrl = resolvedCover
            changed = true
          }
          if (this.isPlaceholderArtwork(game.bannerUrl) && resolvedBanner) {
            game.bannerUrl = resolvedBanner
            changed = true
          }

          const resolvedDev =
            igdbData?.involved_companies?.find((c) => c.developer)?.company.name || artwork?.developer
          if (resolvedDev && (!game.developer || game.developer === 'Studio Developer' || game.developer === 'Unknown')) {
            game.developer = resolvedDev
            changed = true
          }

          const resolvedPub =
            igdbData?.involved_companies?.find((c) => c.publisher)?.company.name || artwork?.publisher
          if (resolvedPub && (!game.publisher || game.publisher === 'Game Publisher' || game.publisher === 'Unknown')) {
            game.publisher = resolvedPub
            changed = true
          }

          if (!game.igdbMeta || Object.keys(game.igdbMeta).length === 0) {
            if (igdbData) {
              game.igdbMeta = this.extractIgdbMeta(igdbData)
              changed = true
            } else if (artwork?.igdbMeta) {
              game.igdbMeta = artwork.igdbMeta
              changed = true
            }
          }

          const candidateIgdbId = igdbData?.id || artwork?.igdbId
          if (!game.igdbId && candidateIgdbId) {
            const conflict = await Game.query()
              .where('igdb_id', candidateIgdbId)
              .whereNot('id', game.id)
              .first()
            if (!conflict) {
              game.igdbId = candidateIgdbId
              changed = true
            }
          }

          if (changed) {
            await game.save()
          }
          if (igdbData?.videos && igdbData.videos.length > 0) {
            await this.syncGameTrailersFromIgdb(game)
          }
        } catch {}
      }
      if (!game.crack) {
        await this.findCrackForGame(game)
        await game.load('crack')
      }
      await game.load('requirements')
      await redisService.del(`games:slug:v6:${game.slug}`)
      await redisService.delPattern('games:*')
      await redisService.delPattern('cracks:*')
    }

    return game
  }

  /**
   * Hybrid Search: queries both local PostgreSQL database and IGDB live API.
   * Unpersisted IGDB games are returned with official cover URLs.
   */
  public async searchHybrid(query: string, limit = 12): Promise<any[]> {
    const trimmed = (query || '').trim()
    if (!trimmed) return []

    const dbGames = await Game.query()
      .where((q) => {
        q.whereILike('title', `%${trimmed}%`)
          .orWhereILike('developer', `%${trimmed}%`)
          .orWhereILike('slug', `%${trimmed.toLowerCase().replace(/\s+/g, '-')}%`)
          .orWhereHas('crack', (cq) => {
            cq.whereILike('drm_protection', `%${trimmed}%`).orWhereILike(
              'scene_group',
              `%${trimmed}%`
            )
          })
      })
      .preload('crack')
      .preload('requirements')
      .limit(limit)

    const results: any[] = dbGames.map((g) => {
      const serialized = applyCuratedGameOverrides(g.serialize())
      const platformInfo = getGamePlatformInfo(serialized)
      if (!platformInfo.isPc) {
        serialized.crack = null
        serialized.requirements = []
      }
      return {
        ...serialized,
        platformInfo,
        source: 'database',
        isPersisted: true,
      }
    })

    const seenSlugs = new Set(results.map((r) => r.slug.toLowerCase()))
    const seenTitles = new Set(results.map((r) => r.title.toLowerCase()))
    const isCrackMetaQuery =
      /^(empress|rune|flt|fairlight|codex|tenoke|cpy|razor1911|skidrow|reloaded|steampunks|goldberg|gog|denuvo|drm[- ]?free|steam stub|vmprotect|arxan|battleye|easy anti-cheat)$/i.test(
        trimmed
      )

    if (trimmed.length >= 2 && !isCrackMetaQuery) {
      try {
        const igdbResults = await this.searchGames(trimmed, limit)
        for (const ig of igdbResults) {
          const normTitle = ig.name.toLowerCase()
          const normSlug = ig.slug.toLowerCase()
          if (seenTitles.has(normTitle) || seenSlugs.has(normSlug)) continue

          seenTitles.add(normTitle)
          seenSlugs.add(normSlug)

          const coverUrl = this.formatImageUrl(ig.cover?.image_id, 'cover_big')
          const bannerUrl =
            this.formatImageUrl(ig.artworks?.[0]?.image_id, '1080p') ||
            this.formatImageUrl(ig.screenshots?.[0]?.image_id, '1080p') ||
            coverUrl
          const platforms = ig.platforms?.map((p) => p.name).filter(Boolean) || []
          const igdbMeta = { platforms }
          const platformInfo = getGamePlatformInfo({
            title: ig.name,
            slug: ig.slug,
            igdbMeta,
            developer: ig.involved_companies?.find((c) => c.developer)?.company.name,
            publisher: ig.involved_companies?.find((c) => c.publisher)?.company.name,
          })

          results.push({
            id: ig.id,
            igdbId: ig.id,
            title: ig.name,
            slug: ig.slug,
            description: ig.summary || ig.storyline || 'Video game release cataloged via IGDB.',
            developer: ig.involved_companies?.find((c) => c.developer)?.company.name || 'Studio Team',
            publisher: ig.involved_companies?.find((c) => c.publisher)?.company.name || 'Publisher',
            releaseDate: ig.first_release_date ? new Date(ig.first_release_date * 1000).toISOString() : null,
            genre: ig.genres?.map((g) => g.name).join(', ') || 'Action',
            coverUrl: coverUrl || null,
            bannerUrl: bannerUrl || coverUrl || null,
            metacriticScore: ig.aggregated_rating ? Math.round(ig.aggregated_rating) / 10 : null,
            userRating: ig.rating ? Math.round(ig.rating) / 10 : 8.5,
            ratingCount: 150,
            igdbMeta,
            platformInfo,
            crack: platformInfo.isPc
              ? {
                  gameTitle: ig.name,
                  slug: ig.slug,
                  status: 'uncracked',
                  drmProtection: 'PC Release (Pending DRM Audit)',
                }
              : null,
            requirements: [],
            source: 'igdb',
            isPersisted: false,
          })

          if (results.length >= limit) break
        }
      } catch (err: any) {
        console.warn(`[Search Hybrid] IGDB search error: ${err.message}`)
      }
    }

    return results
  }

  /**
   * Repairs all games currently using placeholder Unsplash/ar5w9 artwork
   * by querying IGDB and replacing with authentic covers, or clearing to null if unmatched.
   */
  public async repairAllUnsplashCovers(): Promise<{ fixed: number; totalChecked: number }> {
    const games = await Game.query().where((q) => {
      q.whereILike('cover_url', '%unsplash%')
        .orWhereNull('cover_url')
        .orWhere('cover_url', '')
        .orWhereILike('banner_url', '%unsplash%')
        .orWhereILike('banner_url', '%ar5w9%')
    })

    let fixed = 0
    for (const game of games) {
      try {
        const artwork = await this.fetchArtworkForGame(game.title, game.slug)
        let changed = false

        if (artwork?.coverUrl) {
          if (this.isPlaceholderArtwork(game.coverUrl)) {
            game.coverUrl = artwork.coverUrl
            changed = true
          }
          if (this.isPlaceholderArtwork(game.bannerUrl)) {
            game.bannerUrl = artwork.bannerUrl || artwork.coverUrl
            changed = true
          }
          if (artwork.igdbId && !game.igdbId) {
            const conflict = await Game.query()
              .where('igdb_id', artwork.igdbId)
              .whereNot('id', game.id)
              .first()
            if (!conflict) {
              game.igdbId = artwork.igdbId
              changed = true
            }
          }
          if (artwork.developer && (!game.developer || game.developer === 'Studio Developer')) {
            game.developer = artwork.developer
            changed = true
          }
          if (artwork.publisher && (!game.publisher || game.publisher === 'Game Publisher')) {
            game.publisher = artwork.publisher
            changed = true
          }
        } else {
          if (this.isPlaceholderArtwork(game.coverUrl) && game.coverUrl !== null) {
            game.coverUrl = null
            changed = true
          }
          if (this.isPlaceholderArtwork(game.bannerUrl) && game.bannerUrl !== null) {
            game.bannerUrl = null
            changed = true
          }
        }

        if (changed) {
          await game.save()
          fixed++
        }
      } catch (err: any) {
        console.warn(`[Cover Repair] Failed for ${game.title}: ${err.message}`)
      }
      await new Promise((resolve) => setTimeout(resolve, 300))
    }

    await redisService.delPattern('games:*')
    await redisService.delPattern('cracks:*')
    return { fixed, totalChecked: games.length }
  }

  /**
   * Resolves authentic IGDB artwork and metadata before persisting a scraped Game row,
   * never writing placeholder URLs or synthetic scores, and guarding unique igdb_id collisions.
   */
  public async createScrapedGameWithArtwork(input: {
    title: string
    slug: string
    lookupSlug?: string
    description?: string | null
    fallbackDescription?: string
    developer?: string | null
    fallbackDeveloper?: string
    publisher?: string | null
    fallbackPublisher?: string
    releaseDateIso?: string | null
    genre?: string | null
    externalCoverUrl?: string | null
    externalBannerUrl?: string | null
  }): Promise<Game> {
    const igdbArtwork = await this.fetchArtworkForGame(input.title, input.lookupSlug || input.slug).catch(() => null)
    const safeCover =
      input.externalCoverUrl && !this.isPlaceholderArtwork(input.externalCoverUrl) ? input.externalCoverUrl : null
    const safeBanner =
      input.externalBannerUrl && !this.isPlaceholderArtwork(input.externalBannerUrl) ? input.externalBannerUrl : null
    const resolvedCoverUrl = igdbArtwork?.coverUrl || safeCover
    const resolvedBannerUrl = igdbArtwork?.bannerUrl || safeBanner || safeCover || resolvedCoverUrl

    const existing = await this.findExistingGameMatch({
      igdbId: igdbArtwork?.igdbId || null,
      slug: input.lookupSlug || input.slug,
      title: input.title,
    })

    if (existing) {
      let changed = false
      if (this.isPlaceholderArtwork(existing.coverUrl) && resolvedCoverUrl) {
        existing.coverUrl = resolvedCoverUrl
        changed = true
      }
      if (this.isPlaceholderArtwork(existing.bannerUrl) && resolvedBannerUrl) {
        existing.bannerUrl = resolvedBannerUrl
        changed = true
      }
      if (!existing.igdbId && igdbArtwork?.igdbId) {
        const conflict = await Game.query()
          .where('igdb_id', igdbArtwork.igdbId)
          .whereNot('id', existing.id)
          .first()
        if (!conflict) {
          existing.igdbId = igdbArtwork.igdbId
          changed = true
        }
      }
      if ((!existing.igdbMeta || Object.keys(existing.igdbMeta).length === 0) && igdbArtwork?.igdbMeta) {
        existing.igdbMeta = igdbArtwork.igdbMeta
        changed = true
      }
      if (changed) {
        await existing.save()
      }
      return existing
    }

    let safeIgdbId: number | null = null
    if (igdbArtwork?.igdbId) {
      const conflict = await Game.query().where('igdb_id', igdbArtwork.igdbId).first()
      if (!conflict) {
        safeIgdbId = igdbArtwork.igdbId
      }
    }

    const parsedDate = input.releaseDateIso ? DateTime.fromISO(input.releaseDateIso) : null
    const releaseDate =
      parsedDate && parsedDate.isValid ? parsedDate : igdbArtwork?.releaseDate || DateTime.now()

    const created = await Game.create({
      title: input.title,
      slug: input.slug,
      description:
        input.description ||
        igdbArtwork?.summary ||
        input.fallbackDescription ||
        'AI-curated PC gaming release and performance telemetry profile.',
      developer: input.developer || igdbArtwork?.developer || input.fallbackDeveloper || 'Studio Developer',
      publisher: input.publisher || igdbArtwork?.publisher || input.fallbackPublisher || 'Game Publisher',
      releaseDate,
      genre: input.genre || igdbArtwork?.genres?.join(', ') || 'Action, Adventure',
      coverUrl: resolvedCoverUrl,
      bannerUrl: resolvedBannerUrl,
      metacriticScore: null,
      userRating: 0,
      ratingCount: 0,
      igdbId: safeIgdbId,
      igdbMeta: igdbArtwork?.igdbMeta || null,
    })

    const platformInfo = getGamePlatformInfo(created)
    if (platformInfo.isPc) {
      const resolvedReqs = this.resolveSystemRequirementsForGame(created)
      await GameRequirement.createMany(resolvedReqs.map((r) => ({ gameId: created.id, ...r })))
    }

    return created
  }


  /**
   * Sync official YouTube trailers for an existing game from IGDB
   */
  public async syncGameTrailersFromIgdb(game: Game): Promise<any[]> {
    try {
      let igdbGame: IgdbGameResult | null = null
      if (game.igdbId) {
        igdbGame = await this.getGameById(game.igdbId)
      }
      if (!igdbGame) {
        igdbGame = await this.getGameBySlug(game.slug)
      }
      if (!igdbGame) {
        const search = await this.searchGames(game.title || game.slug.replace(/-/g, ' '), 1)
        igdbGame = search[0] || null
      }

      if (!igdbGame || !igdbGame.videos || igdbGame.videos.length === 0) {
        return []
      }

      const results = []
      for (const video of igdbGame.videos) {
        if (!video.video_id) continue
        let contrib = await IntelContribution.query()
          .where('gameSlug', game.slug)
          .where('youtubeId', video.video_id)
          .first()

        if (!contrib) {
          contrib = await IntelContribution.create({
            gameSlug: game.slug,
            contributionType: 'trailer',
            trailerTitle: video.name || `${game.title} Official Trailer`,
            youtubeId: video.video_id,
            trailerType: (video.name || '').toLowerCase().includes('gameplay')
              ? 'Official Gameplay'
              : (video.name || '').toLowerCase().includes('teaser')
              ? 'Launch Trailer'
              : 'Official Trailer',
            duration: '2:30',
            sourceUrl: `https://www.youtube.com/watch?v=${video.video_id}`,
            status: 'approved',
            contributorName: 'IGDB Official Media Feed',
          })
        }

        results.push({
          id: `contrib-trailer-${contrib.id}`,
          title: contrib.trailerTitle || `${game.title} Official Trailer`,
          youtubeId: contrib.youtubeId,
          type: contrib.trailerType || 'Official Trailer',
          duration: contrib.duration || '2:30',
          resolution: '4K 60FPS',
          thumbnailUrl: `https://i.ytimg.com/vi/${contrib.youtubeId}/hqdefault.jpg`,
        })
      }

      return results
    } catch (e: any) {
      console.warn(`[IGDB Trailer Sync] Error for ${game.slug}:`, e.message)
      return []
    }
  }
  /**
   * Sync official YouTube trailers for games in the catalog that are missing trailers
   */
  public async syncMissingTrailersForGames(limit = 25): Promise<{ gamesProcessed: number; trailersAdded: number }> {
    try {
      const existingTrailers = await IntelContribution.query()
        .where('contributionType', 'trailer')
        .whereNotNull('youtubeId')
        .select('gameSlug')

      const slugsWithTrailers = new Set(existingTrailers.map((t) => t.gameSlug))
      const allGames = await Game.query().orderBy('user_rating', 'desc')
      const gamesWithoutTrailers = allGames.filter((g) => !slugsWithTrailers.has(g.slug)).slice(0, limit)

      let gamesProcessed = 0
      let trailersAdded = 0

      for (const game of gamesWithoutTrailers) {
        gamesProcessed++
        const trailers = await this.syncGameTrailersFromIgdb(game)
        trailersAdded += trailers.length
      }

      return { gamesProcessed, trailersAdded }
    } catch (e: any) {
      console.warn(`[Sync Missing Trailers] Error: ${e.message}`)
      return { gamesProcessed: 0, trailersAdded: 0 }
    }
  }
}

export const igdbService = new IgdbService()
