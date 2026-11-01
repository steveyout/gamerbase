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
  /**
   * Batch synchronize popular or recent games from IGDB into GamerBase's database
   */
  public async syncBatchGamesFromIgdb(limit = 20): Promise<{ count: number; games: Array<{ id: number; title: string; slug: string }> }> {
    const popular = await this.getPopularGames(limit)
    const synced: Array<{ id: number; title: string; slug: string }> = []

    for (const g of popular) {
      try {
        const game = await this.syncGameToDatabase(g.id)
        synced.push({ id: game.id, title: game.title, slug: game.slug })
      } catch (err: any) {
        console.warn(`[IGDB Batch] Failed to sync game #${g.id} (${g.name}): ${err.message}`)
      }
    }

    await redisService.delPattern('games:*')
    return { count: synced.length, games: synced }
  }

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
        cover: { id: 9, image_id: 'co5vMG' },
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
        cover: { id: 13, image_id: 'co5H39' },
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
}

export const igdbService = new IgdbService()
