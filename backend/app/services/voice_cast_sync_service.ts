import axios from 'axios'
import Game from '#models/game'
import IntelContribution from '#models/intel_contribution'
import VoiceActor from '#models/voice_actor'
import { redisService } from '#services/redis_service'

export interface WikidataCastEntry {
  actorName: string
  characterName: string
  wikidataId: string | null
  wikipediaUrl: string | null
  avatarUrl: string | null
}

export interface WikipediaBioSummary {
  shortBio: string | null
  biography: string | null
  avatarUrl: string | null
  wikipediaUrl: string | null
}

const USER_AGENT = 'GamerBaseBot/1.0 (https://gamerbase.co)'
const WIKIDATA_SPARQL_URL = 'https://query.wikidata.org/sparql'
const WIKIPEDIA_SUMMARY_URL = 'https://en.wikipedia.org/api/rest_v1/page/summary'

export function slugifyActorName(name: string): string {
  return (name || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

class VoiceCastSyncService {
  public slugifyActorName(name: string): string {
    return slugifyActorName(name)
  }

  private escapeSparqlLiteral(value: string): string {
    return (value || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')
  }

  private normalizeCommonsUrl(url?: string | null): string | null {
    if (!url || typeof url !== 'string') return null
    const clean = url.trim().replace(/^http:\/\//i, 'https://')
    if (!clean) return null
    if (clean.includes('commons.wikimedia.org/wiki/Special:FilePath/') && !clean.includes('?')) {
      return `${clean}?width=320`
    }
    return clean
  }

  private async runSparqlCastQuery(sparql: string): Promise<WikidataCastEntry[]> {
    try {
      const response = await axios.get(WIKIDATA_SPARQL_URL, {
        params: { query: sparql, format: 'json' },
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'application/sparql-results+json',
        },
        timeout: 12000,
      })

      const bindings = response.data?.results?.bindings
      if (!Array.isArray(bindings) || bindings.length === 0) return []

      const seen = new Set<string>()
      const results: WikidataCastEntry[] = []

      for (const row of bindings) {
        const actorName = String(row?.actorLabel?.value || '').trim()
        if (!actorName || /^Q\d+$/.test(actorName) || actorName.length < 2) continue

        const rawChar = String(row?.charLabel?.value || '').trim()
        const characterName = rawChar && !/^Q\d+$/.test(rawChar) ? rawChar : 'Voice Cast'
        const dedupKey = `${actorName.toLowerCase()}::${characterName.toLowerCase()}`
        if (seen.has(dedupKey)) continue
        seen.add(dedupKey)

        const actorUri = String(row?.actor?.value || '')
        const qMatch = actorUri.match(/\/entity\/(Q\d+)$/)
        const wikidataId = qMatch ? qMatch[1] : null
        const wikipediaUrl = row?.article?.value ? String(row.article.value).trim() : null
        const avatarUrl = this.normalizeCommonsUrl(row?.image?.value)

        results.push({
          actorName,
          characterName,
          wikidataId,
          wikipediaUrl,
          avatarUrl,
        })
      }

      return results
    } catch (err: any) {
      console.warn(`[VoiceCastSync] Wikidata SPARQL failed: ${err.message}`)
      return []
    }
  }

  /**
   * Queries Wikidata SPARQL for structured voice actor / cast credits (P725 + P161 + P453 character role)
   * matching IGDB slug (P5794) first and falling back to English video game label (wd:Q7889).
   */
  public async fetchWikidataCastForGame(game: {
    title: string
    slug: string
  }): Promise<WikidataCastEntry[]> {
    const rawSlug = (game.slug || '').trim().toLowerCase()
    const baseSlug = rawSlug.replace(/--\d+$/, '')
    const editionStrippedSlug = baseSlug.replace(
      /-(?:game-of-the-year-edition|goty|remastered|digital-deluxe-edition|deluxe-edition|premium-edition|special-edition|definitive-edition|directors-cut|ultimate-edition|complete-edition|enhanced)$/,
      ''
    )
    const slugCandidates = Array.from(new Set([rawSlug, baseSlug, editionStrippedSlug].filter(Boolean)))

    for (const candidateSlug of slugCandidates) {
      const escapedSlug = this.escapeSparqlLiteral(candidateSlug)
      const bySlugQuery = `
        SELECT ?actor ?actorLabel ?charLabel (SAMPLE(?image) AS ?image) (SAMPLE(?article) AS ?article) WHERE {
          ?game wdt:P5794 "${escapedSlug}" .
          { ?game p:P725 ?stmt . ?stmt ps:P725 ?actor . } UNION { ?game p:P161 ?stmt . ?stmt ps:P161 ?actor . }
          OPTIONAL { ?stmt pq:P453 ?char . }
          OPTIONAL { ?actor wdt:P18 ?image . }
          OPTIONAL { ?article schema:about ?actor ; schema:isPartOf <https://en.wikipedia.org/> . }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        }
        GROUP BY ?actor ?actorLabel ?charLabel
        LIMIT 25
      `
      const rows = await this.runSparqlCastQuery(bySlugQuery)
      if (rows.length > 0) return rows
    }

    const cleanTitle = (game.title || '').trim()
    if (!cleanTitle) return []

    const strippedTitle = cleanTitle
      .replace(/\s*[-:]\s*(Game of the Year Edition|GOTY|Remastered|Digital Deluxe Edition|Deluxe Edition|Premium Edition|Special Edition|Ultimate Edition|Definitive Edition|Complete Edition|Enhanced Edition|Director'?s Cut).*/i, '')
      .trim()
    const titleCandidates = Array.from(new Set([cleanTitle, strippedTitle].filter(Boolean)))

    for (const candidateTitle of titleCandidates) {
      const escapedTitle = this.escapeSparqlLiteral(candidateTitle)
      const byTitleQuery = `
        SELECT ?actor ?actorLabel ?charLabel (SAMPLE(?image) AS ?image) (SAMPLE(?article) AS ?article) WHERE {
          ?game rdfs:label "${escapedTitle}"@en ;
                wdt:P31/wdt:P279* wd:Q7889 .
          { ?game p:P725 ?stmt . ?stmt ps:P725 ?actor . } UNION { ?game p:P161 ?stmt . ?stmt ps:P161 ?actor . }
          OPTIONAL { ?stmt pq:P453 ?char . }
          OPTIONAL { ?actor wdt:P18 ?image . }
          OPTIONAL { ?article schema:about ?actor ; schema:isPartOf <https://en.wikipedia.org/> . }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        }
        GROUP BY ?actor ?actorLabel ?charLabel
        LIMIT 20
      `
      const rows = await this.runSparqlCastQuery(byTitleQuery)
      if (rows.length > 0) return rows
    }

    return []
  }

  /**
   * Fetches concise biography summary & thumbnail portrait from Wikipedia REST API.
   */
  public async fetchWikipediaBio(
    actorName: string,
    wikipediaUrl?: string | null
  ): Promise<WikipediaBioSummary | null> {
    let pageTitle = ''
    if (wikipediaUrl) {
      const match = wikipediaUrl.match(/\/wiki\/([^?#]+)/i)
      if (match && match[1]) {
        pageTitle = decodeURIComponent(match[1])
      }
    }
    if (!pageTitle) {
      pageTitle = (actorName || '').trim().replace(/\s+/g, '_')
    }
    if (!pageTitle) return null

    try {
      const response = await axios.get(`${WIKIPEDIA_SUMMARY_URL}/${encodeURIComponent(pageTitle)}`, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'application/json',
        },
        timeout: 8000,
      })

      const data = response.data
      if (!data || data.type === 'disambiguation' || !data.extract) {
        return null
      }

      return {
        shortBio: data.description ? String(data.description).slice(0, 295) : null,
        biography: String(data.extract).trim() || null,
        avatarUrl: data.thumbnail?.source ? String(data.thumbnail.source) : null,
        wikipediaUrl: data.content_urls?.desktop?.page
          ? String(data.content_urls.desktop.page)
          : wikipediaUrl || null,
      }
    } catch {
      return null
    }
  }

  /**
   * Creates or updates a persistent VoiceActor biography record, enriching missing bio/avatar from Wikipedia.
   */
  public async upsertVoiceActorWithBio(input: {
    actorName: string
    wikidataId?: string | null
    wikipediaUrl?: string | null
    avatarUrl?: string | null
    notableWorks?: string | null
  }): Promise<VoiceActor> {
    const cleanName = (input.actorName || '').trim()
    const slug = slugifyActorName(cleanName) || 'voice-actor'

    let actor = await VoiceActor.query().whereRaw('lower(trim(slug)) = ?', [slug]).first()
    if (!actor) {
      actor = await VoiceActor.query().whereRaw('lower(trim(name)) = ?', [cleanName.toLowerCase()]).first()
    }

    const needsBio = !actor || !actor.biography || !actor.avatarUrl
    const wikiSummary = needsBio
      ? await this.fetchWikipediaBio(cleanName, input.wikipediaUrl || actor?.wikipediaUrl)
      : null

    const resolvedAvatar = actor?.avatarUrl || wikiSummary?.avatarUrl || input.avatarUrl || null
    const resolvedWikiUrl = actor?.wikipediaUrl || wikiSummary?.wikipediaUrl || input.wikipediaUrl || null
    const resolvedShortBio = actor?.shortBio || wikiSummary?.shortBio || null
    const resolvedBiography = actor?.biography || wikiSummary?.biography || null
    const resolvedWikidataId = actor?.wikidataId || input.wikidataId || null
    const resolvedNotableWorks = actor?.notableWorks || input.notableWorks || null

    if (actor) {
      let changed = false
      if (!actor.avatarUrl && resolvedAvatar) {
        actor.avatarUrl = resolvedAvatar
        changed = true
      }
      if (!actor.wikipediaUrl && resolvedWikiUrl) {
        actor.wikipediaUrl = resolvedWikiUrl
        changed = true
      }
      if (!actor.shortBio && resolvedShortBio) {
        actor.shortBio = resolvedShortBio
        changed = true
      }
      if (!actor.biography && resolvedBiography) {
        actor.biography = resolvedBiography
        changed = true
      }
      if (!actor.wikidataId && resolvedWikidataId) {
        actor.wikidataId = resolvedWikidataId
        changed = true
      }
      if (!actor.notableWorks && resolvedNotableWorks) {
        actor.notableWorks = resolvedNotableWorks
        changed = true
      }
      if (changed) {
        await actor.save()
      }
      return actor
    }

    return VoiceActor.create({
      name: cleanName,
      slug,
      shortBio: resolvedShortBio,
      biography: resolvedBiography,
      avatarUrl: resolvedAvatar,
      wikipediaUrl: resolvedWikiUrl,
      wikidataId: resolvedWikidataId,
      notableWorks: resolvedNotableWorks,
    })
  }

  /**
   * Syncs structured Wikidata voice cast & Wikipedia biographies for a single catalog game.
   */
  public async syncVoiceCastForGame(
    game: Pick<Game, 'title' | 'slug'>
  ): Promise<{ castAdded: number; actorsEnriched: number }> {
    const entries = await this.fetchWikidataCastForGame({
      title: game.title,
      slug: game.slug,
    })
    if (entries.length === 0) {
      return { castAdded: 0, actorsEnriched: 0 }
    }

    const existingRows = await IntelContribution.query()
      .where('gameSlug', game.slug)
      .where('contributionType', 'voice_cast')
      .select('actorName', 'characterName')

    const existingKeys = new Set(
      existingRows.map(
        (r) =>
          `${String(r.actorName || '').trim().toLowerCase()}::${String(r.characterName || '')
            .trim()
            .toLowerCase()}`
      )
    )

    let castAdded = 0
    let actorsEnriched = 0

    for (let idx = 0; idx < entries.length; idx++) {
      const entry = entries[idx]
      const key = `${entry.actorName.toLowerCase()}::${entry.characterName.toLowerCase()}`

      const actor = await this.upsertVoiceActorWithBio({
        actorName: entry.actorName,
        wikidataId: entry.wikidataId,
        wikipediaUrl: entry.wikipediaUrl,
        avatarUrl: entry.avatarUrl,
      })
      if (actor.biography) {
        actorsEnriched++
      }

      if (existingKeys.has(key)) continue
      existingKeys.add(key)

      await IntelContribution.create({
        gameSlug: game.slug,
        contributionType: 'voice_cast',
        characterName: entry.characterName,
        actorName: actor.name,
        roleType: idx < 2 ? 'Lead Protagonist' : 'Major Supporting',
        actorAvatarUrl: actor.avatarUrl || entry.avatarUrl,
        sourceUrl: actor.wikipediaUrl || entry.wikipediaUrl,
        notes: actor.shortBio || `Credited voice performance in ${game.title}`,
        contributorName: 'Wikidata & Wikipedia Voice Cast Engine',
        status: 'approved',
      })
      castAdded++
    }

    return { castAdded, actorsEnriched }
  }

  /**
   * Discovers top-rated games missing voice cast credits and populates them from Wikidata + Wikipedia.
   */
  public async syncVoiceCastForCatalog(
    limit = 12
  ): Promise<{ gamesProcessed: number; castAdded: number; actorsEnriched: number }> {
    try {
      const existingCastRows = await IntelContribution.query()
        .where('contributionType', 'voice_cast')
        .distinct('gameSlug')

      const slugsWithCast = existingCastRows.map((r) => r.gameSlug).filter(Boolean)

      const candidateQuery = Game.query().orderBy('user_rating', 'desc')
      if (slugsWithCast.length > 0) {
        candidateQuery.whereNotIn('slug', slugsWithCast)
      }
      const games = await candidateQuery.limit(limit)

      let gamesProcessed = 0
      let castAdded = 0
      let actorsEnriched = 0

      for (const game of games) {
        gamesProcessed++
        const res = await this.syncVoiceCastForGame(game)
        castAdded += res.castAdded
        actorsEnriched += res.actorsEnriched
        await new Promise((resolve) => setTimeout(resolve, 350))
      }

      await redisService.delPattern('games:*')
      await redisService.delPattern('voice_actors:*')

      return { gamesProcessed, castAdded, actorsEnriched }
    } catch (err: any) {
      console.warn(`[VoiceCastSync] Catalog sync failed: ${err.message}`)
      return { gamesProcessed: 0, castAdded: 0, actorsEnriched: 0 }
    }
  }
}

export const voiceCastSyncService = new VoiceCastSyncService()
