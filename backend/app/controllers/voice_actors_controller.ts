import type { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import IntelContribution from '#models/intel_contribution'
import VoiceActor from '#models/voice_actor'
import { gameIntelService } from '#services/game_intel_service'
import { redisService } from '#services/redis_service'
import { slugifyActorName, voiceCastSyncService } from '#services/voice_cast_sync_service'

export default class VoiceActorsController {
  /**
   * GET /api/v1/voice-actors
   * Paginated public directory of voice actors (used by sitemap and browse views).
   */
  public async index({ request, response }: HttpContext) {
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    const limit = Math.min(500, Math.max(1, Number(request.input('limit', 50)) || 50))
    const search = String(request.input('q', '') || '').trim()

    const cacheKey = `voice_actors:list:v1:${page}:${limit}:${search.toLowerCase()}`
    const payload = await redisService.remember(cacheKey, 300, async () => {
      const query = VoiceActor.query()
        .orderByRaw('updated_at DESC NULLS LAST')
        .orderBy('id', 'desc')

      if (search) {
        query.where((q) => {
          q.whereILike('name', `%${search}%`).orWhereILike('shortBio', `%${search}%`)
        })
      }

      const paginated = await query.paginate(page, limit)
      const json = paginated.toJSON()
      return {
        meta: json.meta,
        data: paginated.all().map((a) => a.serialize()),
      }
    })

    return response.json(payload)
  }

  /**
   * GET /api/v1/voice-actors/:slug
   * Returns voice actor biography + credited video games, lazily enriching from Wikipedia on first visit.
   */
  public async show({ params, response }: HttpContext) {
    const slug = String(params.slug || '')
      .trim()
      .replace(/\/+$/, '')
      .toLowerCase()

    if (!slug) {
      return response.status(404).json({ error: 'Voice actor not found', code: 'E_NOT_FOUND' })
    }

    const cacheKey = `voice_actors:slug:v1:${slug}`
    const cached = await redisService.get(cacheKey)
    if (cached) {
      try {
        return response.json(JSON.parse(cached))
      } catch {
        // fall through to live query
      }
    }

    let actor = await VoiceActor.query().whereRaw('lower(trim(slug)) = ?', [slug]).first()
    const titleFromSlug = slug
      .split('-')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')

    let resolvedName = actor?.name || ''
    if (!resolvedName) {
      const contribMatch = await IntelContribution.query()
        .where('contributionType', 'voice_cast')
        .where('status', 'approved')
        .whereILike('actorName', titleFromSlug)
        .first()
      if (contribMatch?.actorName) {
        resolvedName = contribMatch.actorName
      }
    }

    if (!resolvedName) {
      const curatedProbe = gameIntelService.getCuratedCreditsForActor(titleFromSlug)
      if (curatedProbe.length > 0) {
        resolvedName = titleFromSlug
      }
    }

    const candidateName = resolvedName || titleFromSlug
    const existingWikiBio = actor?.biography
    if (!actor || !existingWikiBio) {
      const enriched = await voiceCastSyncService.upsertVoiceActorWithBio({
        actorName: candidateName,
        wikipediaUrl: actor?.wikipediaUrl || null,
        avatarUrl: actor?.avatarUrl || null,
        wikidataId: actor?.wikidataId || null,
        notableWorks: actor?.notableWorks || null,
      })

      const contribCredits = await IntelContribution.query()
        .where('contributionType', 'voice_cast')
        .where('status', 'approved')
        .whereRaw('lower(trim(actor_name)) = ?', [enriched.name.trim().toLowerCase()])

      const curatedCredits = gameIntelService.getCuratedCreditsForActor(enriched.name)

      if (!enriched.biography && contribCredits.length === 0 && curatedCredits.length === 0) {
        if (!actor) {
          await enriched.delete().catch(() => {})
        }
        return response.status(404).json({ error: 'Voice actor not found', code: 'E_NOT_FOUND' })
      }
      actor = enriched
    }

    // Collect all credits from IntelContribution + curated GameIntelService map
    const dbContribs = await IntelContribution.query()
      .where('contributionType', 'voice_cast')
      .where('status', 'approved')
      .where((q) => {
        q.whereRaw('lower(trim(actor_name)) = ?', [actor!.name.trim().toLowerCase()]).orWhereILike(
          'actorName',
          titleFromSlug
        )
      })
      .orderBy('createdAt', 'desc')

    const curatedCredits = gameIntelService.getCuratedCreditsForActor(actor.name)

    type RawCredit = {
      gameSlug: string
      characterName: string
      roleType: string
      notableWorks: string | null
    }
    const creditMap = new Map<string, RawCredit>()

    for (const c of dbContribs) {
      if (!c.gameSlug) continue
      const key = `${c.gameSlug.toLowerCase()}::${String(c.characterName || '')
        .trim()
        .toLowerCase()}`
      if (!creditMap.has(key)) {
        creditMap.set(key, {
          gameSlug: c.gameSlug,
          characterName: c.characterName || 'Voice Cast',
          roleType: c.roleType || 'Major Supporting',
          notableWorks: c.notes || null,
        })
      }
    }

    for (const c of curatedCredits) {
      const key = `${c.gameSlug.toLowerCase()}::${c.characterName.trim().toLowerCase()}`
      if (!creditMap.has(key)) {
        creditMap.set(key, {
          gameSlug: c.gameSlug,
          characterName: c.characterName,
          roleType: c.roleType,
          notableWorks: c.notableWorks || null,
        })
      }
    }

    const rawCredits = Array.from(creditMap.values())
    const allLookupSlugs = Array.from(
      new Set(
        rawCredits.flatMap((c) => {
          const s = c.gameSlug.toLowerCase()
          return s === 'cyberpunk-2077-phantom-liberty' ? [s, 'cyberpunk-2077'] : [s]
        })
      )
    )

    const gamesBySlug = new Map<string, Game>()
    if (allLookupSlugs.length > 0) {
      const matchedGames = await Game.query()
        .whereIn('slug', allLookupSlugs)
        .select('id', 'title', 'slug', 'coverUrl', 'releaseDate', 'genre', 'userRating')
      for (const g of matchedGames) {
        gamesBySlug.set(g.slug.toLowerCase(), g)
      }
    }

    const credits = rawCredits.map((c) => {
      const directGame =
        gamesBySlug.get(c.gameSlug.toLowerCase()) ||
        (c.gameSlug === 'cyberpunk-2077-phantom-liberty'
          ? gamesBySlug.get('cyberpunk-2077')
          : undefined)

      const fallbackTitle = (directGame?.slug || c.gameSlug)
        .split('-')
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')

      return {
        gameSlug: directGame?.slug || c.gameSlug,
        gameTitle: directGame?.title || fallbackTitle,
        characterName: c.characterName,
        roleType: c.roleType,
        notableWorks: c.notableWorks,
        coverUrl: directGame?.coverUrl || null,
        releaseDate: directGame?.releaseDate ? directGame.releaseDate.toISODate() : null,
        genre: directGame?.genre || null,
        userRating: directGame?.userRating ?? null,
      }
    })

    const payload = {
      actor: {
        ...actor.serialize(),
        slug: actor.slug || slugifyActorName(actor.name),
      },
      credits,
    }

    await redisService.set(cacheKey, JSON.stringify(payload), 600)
    return response.json(payload)
  }
}
