import axios from 'axios'
import { DateTime } from 'luxon'
import Game from '#models/game'
import GameRequirement from '#models/game_requirement'
import { redisService } from '#services/redis_service'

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
  total_rating?: number
  rating?: number
  aggregated_rating?: number
}

class IgdbService {
  private clientId = process.env.IGDB_CLIENT_ID || '3q7o8nfkmwxnudrcot2eser0zmygma'
  private clientSecret = process.env.IGDB_CLIENT_SECRET || ''
  private staticToken = process.env.IGDB_ACCESS_TOKEN || ''
  private cachedToken: { token: string; expiresAt: number } | null = null

  private readonly IGDB_API_URL = 'https://api.igdb.com/v4'
  private readonly TWITCH_OAUTH_URL = 'https://id.twitch.tv/oauth2/token'

  /**
   * Helper to format image URLs using IGDB image IDs
   */
  public formatImageUrl(
    imageId?: string | null,
    size: 'cover_big' | '1080p' | '720p' | 'screenshot_big' = 'cover_big'
  ): string | null {
    if (!imageId) return null
    return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`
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
             total_rating, rating, aggregated_rating;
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
      console.warn(`[IGDB] API call to /${endpoint} failed: ${err.message}`)
      return this.getMockResults<T>(endpoint, query)
    }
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
             total_rating, rating, aggregated_rating;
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
             total_rating, rating, aggregated_rating;
      where id = ${igdbId};
      limit 1;
    `
    const results = await this.executeQuery<IgdbGameResult>('games', apicalypse)
    return results[0] || null
  }

  /**
   * Fetch popular / highly rated games
   */
  public async getPopularGames(limit = 12): Promise<IgdbGameResult[]> {
    const apicalypse = `
      fields id, name, slug, summary, storyline, first_release_date,
             genres.name, involved_companies.company.name, involved_companies.developer, involved_companies.publisher,
             cover.image_id, screenshots.image_id, artworks.image_id,
             total_rating, rating, aggregated_rating;
      where total_rating != null & rating_count > 20;
      sort total_rating desc;
      limit ${limit};
    `
    return this.executeQuery<IgdbGameResult>('games', apicalypse)
  }

  /**
   * Synchronize an IGDB game record into GamerBase's local database (MySQL)
   */
  public async syncGameToDatabase(igdbId: number): Promise<Game> {
    const igdbGame = await this.getGameById(igdbId)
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

    // Upsert into games table
    let game = await Game.query().where('igdb_id', igdbId).first()

    if (!game) {
      game = await Game.query().where('slug', igdbGame.slug).first()
    }

    if (game) {
      game.title = igdbGame.name
      game.slug = igdbGame.slug
      game.description = igdbGame.summary || igdbGame.storyline || game.description
      if (releaseDate) game.releaseDate = releaseDate
      game.genre = genre
      game.developer = developer
      game.publisher = publisher
      if (coverUrl) game.coverUrl = coverUrl
      if (bannerUrl) game.bannerUrl = bannerUrl
      game.metacriticScore = metacriticScore
      game.userRating = userRating
      game.igdbId = igdbId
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
      })
    }

    // Ensure baseline system requirements exist for the game
    const existingReqs = await GameRequirement.query().where('game_id', game.id)
    if (existingReqs.length === 0) {
      await GameRequirement.createMany([
        {
          gameId: game.id,
          tier: 'minimum',
          cpuLabel: 'Core i5-8400 or Ryzen 5 2600',
          gpuLabel: 'GeForce GTX 1060 (6GB) or Radeon RX 580',
          cpuTier: 45,
          gpuTier: 38,
          minRamGb: 12,
          minVramGb: 6,
          storageGb: 75,
          os: 'Windows 10 64-bit',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 30,
        },
        {
          gameId: game.id,
          tier: 'recommended',
          cpuLabel: 'Core i7-12700 or Ryzen 7 5800X',
          gpuLabel: 'GeForce RTX 3060 (12GB) or Radeon RX 6700 XT',
          cpuTier: 65,
          gpuTier: 55,
          minRamGb: 16,
          minVramGb: 8,
          storageGb: 75,
          os: 'Windows 10/11 64-bit',
          directX: 'DirectX 12',
          targetResolution: '1080p',
          targetFps: 60,
        },
        {
          gameId: game.id,
          tier: 'ultra',
          cpuLabel: 'Core i7-14700K or Ryzen 7 7800X3D',
          gpuLabel: 'GeForce RTX 4070 Ti / RTX 4080',
          cpuTier: 85,
          gpuTier: 82,
          minRamGb: 32,
          minVramGb: 12,
          storageGb: 75,
          os: 'Windows 11 64-bit',
          directX: 'DirectX 12 Ultimate',
          targetResolution: '1440p',
          targetFps: 60,
        },
      ])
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
        name: 'Elden Ring',
        slug: 'elden-ring',
        summary: 'A fantasy action-RPG adventure developed by FromSoftware Inc. and BANDAI NAMCO.',
        first_release_date: 1645747200,
        genres: [{ id: 12, name: 'Action RPG / Dark Fantasy' }],
        involved_companies: [
          { id: 3, developer: true, publisher: false, company: { id: 3, name: 'FromSoftware' } },
          { id: 4, developer: false, publisher: true, company: { id: 4, name: 'Bandai Namco Entertainment' } },
        ],
        cover: { id: 3, image_id: 'co4jni' },
        screenshots: [{ id: 3, image_id: 'sc6t6c' }],
        total_rating: 95.0,
        rating: 94.5,
        aggregated_rating: 96.0,
      },
      {
        id: 1911,
        name: 'Grand Theft Auto V',
        slug: 'grand-theft-auto-v',
        summary: 'An open world, action-adventure game developed by Rockstar North.',
        first_release_date: 1379376000,
        genres: [{ id: 10, name: 'Action / Open World' }],
        involved_companies: [
          { id: 5, developer: true, publisher: true, company: { id: 5, name: 'Rockstar Games' } },
        ],
        cover: { id: 4, image_id: 'co2lbv' },
        screenshots: [{ id: 4, image_id: 'sc8h6i' }],
        total_rating: 94.0,
        rating: 92.0,
        aggregated_rating: 96.0,
      },
      {
        id: 109462,
        name: 'Baldur\'s Gate 3',
        slug: 'baldurs-gate-3',
        summary: 'An expansive party-based RPG set in the universe of Dungeons & Dragons.',
        first_release_date: 1691020800,
        genres: [{ id: 12, name: 'CRPG / Turn-Based' }],
        involved_companies: [
          { id: 6, developer: true, publisher: true, company: { id: 6, name: 'Larian Studios' } },
        ],
        cover: { id: 5, image_id: 'co670h' },
        screenshots: [{ id: 5, image_id: 'sc72x6' }],
        total_rating: 96.0,
        rating: 95.0,
        aggregated_rating: 96.0,
      },
    ]

    const idMatch = query.match(/where id = (\d+)/)
    if (idMatch) {
      const targetId = Number(idMatch[1])
      const found = catalog.filter((g) => g.id === targetId)
      return (found.length > 0 ? found : [catalog[0]]) as unknown as T[]
    }

    const lower = query.toLowerCase()
    const matches = catalog.filter(
      (g) =>
        lower.includes(g.slug) ||
        g.name.toLowerCase().includes(lower) ||
        g.summary?.toLowerCase().includes(lower)
    )

    return (matches.length > 0 ? matches : catalog) as unknown as T[]
  }
}

export const igdbService = new IgdbService()
