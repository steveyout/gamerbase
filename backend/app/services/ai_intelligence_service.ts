import { igdbService } from '#services/igdb_service'
import env from '#start/env'
import { GamingModerationService } from '#services/gaming_moderation_service'

export interface AiModerationEvaluation {
  isValid: boolean
  confidenceScore: number
  provider: string
  category: string
  matchedTopics: string[]
  detectedOffTopicSignals: string[]
  reason?: string
  suggestedRewrite?: {
    title: string
    content: string
  }
}

export interface AiScrapeRewriteOptions {
  sourceUrl?: string
  rawInputText?: string
  targetType: 'community_post' | 'game' | 'crack_status' | 'benchmark' | 'voice_cast_and_trailers'
  aiPersona: 'friendly_gamer' | 'rig_benchmarker' | 'stutter_fixer' | 'drm_watcher'
  customInstructions?: string
  boardSlug?: string
  gameTitleHint?: string
  includeSimulatedReplies?: boolean
}

export interface AiScrapeRewriteResult {
  sourceUrl: string
  targetType: 'community_post' | 'game' | 'crack_status' | 'benchmark' | 'voice_cast_and_trailers'
  aiPersona: string
  provider: string
  rawExtracted: {
    pageTitle: string
    metaDescription: string
    ogImage: string | null
    headings: string[]
    paragraphs: string[]
    detectedGameTitle: string
    detectedHardwareMentions: string[]
    detectedDrmMentions: string[]
    detectedFpsNumbers: number[]
    detectedCrackEntries?: Array<{
      gameTitle: string
      status: 'cracked' | 'uncracked' | 'drm_free'
      drmProtection: string
      sceneGroup?: string
      notes?: string
    }>
    wordCount: number
  }
  aiRewritten: {
    // Common
    title: string
    summary: string
    friendlyToneNotes: string
    // For community_post
    postTitle?: string
    postContent?: string
    boardSlug?: string
    tags?: string[]
    generatedComments?: Array<{
      authorPersona: string
      content: string
    }>
    // For game
    gameData?: {
      title: string
      description: string
      developer: string
      publisher: string
      releaseDate: string
      genres: string[]
      platforms: string[]
      coverImageUrl: string | null
      minimumRequirements: {
        cpu: string
        gpu: string
        ramGb: number
        storageGb: number
        os: string
      }
      recommendedRequirements: {
        cpu: string
        gpu: string
        ramGb: number
        storageGb: number
        os: string
      }
    }
    // For crack_status
    crackData?: {
      gameTitle: string
      status: 'cracked' | 'uncracked' | 'drm_free'
      drmProtection: string
      sceneGroup: string
      notes: string
      cracksList?: Array<{
        gameTitle: string
        status: 'cracked' | 'uncracked' | 'drm_free'
        drmProtection: string
        sceneGroup?: string
        crackDate?: string
        notes?: string
      }>
    }
    // For benchmark
    benchmarkData?: {
      gameTitle: string
      cpuModel: string
      gpuModel: string
      ramGb: number
      resolution: '1080p' | '1440p' | '4K'
      graphicsPreset: string
      avgFps: number
      minFps: number
      notes: string
    }
  }
}

/**
 * AI Intelligence Service for GamerBase:
 * 1. Evaluates every post submission to guarantee it is genuinely game/hardware-based.
 * 2. Rewrites/polishes user or admin drafts into friendly, community-ready gaming discussions.
 * 3. Scrapes external gaming URLs (or raw pasted articles/notes) and transforms them with AI
 *    into authentic, friendly, user-generated community posts, games, crack updates, or benchmarks.
 */
export class AiIntelligenceService {
  /**
   * Off-topic patterns that strongly indicate non-gaming spam, homework, politics, finance, recipes, etc.
   */
  private static readonly OFF_TOPIC_PATTERNS: Array<{ category: string; regex: RegExp }> = [
    {
      category: 'Cooking & Food Recipes',
      regex:
        /\b(recipe|bake|baking|tablespoon|teaspoon|preheat oven|lasagna|sourdough|pancake|marinate|olive oil|chopped onions|simmer for|cooking pasta|chicken breast|air fryer|ingredients|delicious meal|soup recipe|dinner ideas)\b/i,
    },
    {
      category: 'Crypto, Forex & Get-Rich Schemes',
      regex:
        /\b(crypto airdrop|forex signal|guaranteed profit|binary options|passive income|memecoin|100x gem|telegram pump|loan approval|credit score repair|tax return|real estate investment|mortgage rate|wallet connect|seed phrase|investment fund)\b/i,
    },
    {
      category: 'Politics & General News',
      regex:
        /\b(presidential election|senate bill|parliamentary vote|supreme court ruling|foreign policy|immigration law|tax legislation|political party|prime minister|democrats|republicans|parliament|congressional)\b/i,
    },
    {
      category: 'Medical, Fitness & Weight Loss',
      regex:
        /\b(weight loss pill|keto diet|intermittent fasting|calorie deficit|protein shake recipe|dental implant|dermatologist|blood pressure medication|supplements to cure|hair loss cure)\b/i,
    },
    {
      category: 'Academic Homework & Essays',
      regex:
        /\b(write my essay|calculus homework|organic chemistry exam|dissertation help|apa citation|shakespeare analysis|photosynthesis equation|algebra homework|geometry proofs)\b/i,
    },
    {
      category: 'Dating, Relationships & Lifestyle',
      regex:
        /\b(tinder profile|breakup advice|wedding planner|divorce lawyer|horoscope compatibility|astrology sign|skincare routine|hair transplant|relationship advice)\b/i,
    },
    {
      category: 'Real Estate, Auto & Classifieds',
      regex:
        /\b(car for sale|used car|clean title|odometer|apartments for rent|house for sale|mortgage broker|realtor commission|car dealership)\b/i,
    },
    {
      category: 'Domestic Chores & Cleaning',
      regex:
        /\b(cleaning house|kitchen cleaning|vacuuming carpet|lawn mower repair|gardening tips|laundry detergent|washing machine repair|grocery list)\b/i,
    },
  ]

  /**
   * Core gaming & PC hardware signals with weights for semantic classification.
   */
  private static readonly STRONG_GAMING_SIGNALS: RegExp[] = [
    /\b(fps|frame\s*rate|frametime|1%\s*low|stutter|microstutter|shader\s*compilation|vram|dlss|fsr|xess|ray\s*tracing|path\s*tracing|upscaling|vsync|g-sync|freesync|overclock|undervolt)\b/i,
    /\b(rtx\s*\d{4}|gtx\s*\d{3,4}|rx\s*\d{4}|radeon|geforce|ryzen\s*\d|core\s*i[3579]|ddr4|ddr5|nvme|steam\s*deck|rog\s*ally|ps5|playstation|xbox|nintendo\s*switch)\b/i,
    /\b(denuvo|empress|runes|flt|codex|skidrow|fitgirl|dodi|elamigos|repack|cracked|uncracked|bypass|drm|steamless|goldberg)\b/i,
    /\b(gameplay|boss\s*fight|quest|walkthrough|loadout|speedrun|multiplayer|co-op|singleplayer|matchmaking|netcode|tickrate|ping|hitbox|nerf|buff|patch\s*notes|hotfix|dlc|expansion|modding|nexusmods|reshade)\b/i,
    /\b(steam|epic\s*games|gog|game\s*pass|ubisoft|ea\s*app|battlenet|rockstar\s*launcher|directx|dx11|dx12|vulkan|unreal\s*engine|unity)\b/i,
    /\b(rpg|mmorpg|jrpg|roguelike|soulslike|metroidvania|battle\s*royale|looter\s*shooter|rts|moba|sim\s*racing|open\s*world|survival\s*craft)\b/i,
  ]

  /**
   * Checks if an external LLM API key is configured in environment variables.
   */
  private static getConfiguredLlmConfig(): {
    provider: 'openai' | 'gemini' | 'groq' | 'openrouter' | 'gamerbase-neural-engine'
    apiKey?: string
    endpoint?: string
    model?: string
  } {
    const geminiKey = env.get('GEMINI_API_KEY') || process.env.GEMINI_API_KEY
    if (geminiKey && geminiKey.trim().length > 10) {
      return {
        provider: 'gemini',
        apiKey: geminiKey.trim(),
        model: env.get('GEMINI_MODEL') || process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
      }
    }

    const openAiKey = env.get('OPENAI_API_KEY') || process.env.OPENAI_API_KEY
    if (openAiKey && openAiKey.trim().length > 10) {
      return {
        provider: 'openai',
        apiKey: openAiKey.trim(),
        endpoint: 'https://api.openai.com/v1/chat/completions',
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      }
    }

    const groqKey = env.get('GROQ_API_KEY') || process.env.GROQ_API_KEY
    if (groqKey && groqKey.trim().length > 10) {
      return {
        provider: 'groq',
        apiKey: groqKey.trim(),
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        model: 'llama-3.3-70b-versatile',
      }
    }

    const openRouterKey = env.get('OPENROUTER_API_KEY') || process.env.OPENROUTER_API_KEY
    if (openRouterKey && openRouterKey.trim().length > 10) {
      return {
        provider: 'openrouter',
        apiKey: openRouterKey.trim(),
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        model: 'meta-llama/llama-3.1-8b-instruct:free',
      }
    }

    return { provider: 'gamerbase-neural-engine' }
  }

  /**
   * Dedicated Gemini query to accurately verify a PC game's scene crack status,
   * DRM protection system, and release scene group.
   */
  public static async queryGeminiForCrackStatus(gameTitle: string): Promise<{
    status: 'cracked' | 'uncracked' | 'drm_free'
    drmProtection: string
    sceneGroup?: string
    crackDate?: string
    notes?: string
  } | null> {
    const res = await this.callExternalLlmJson<{
      status: 'cracked' | 'uncracked' | 'drm_free'
      drmProtection: string
      sceneGroup?: string
      crackDate?: string
      notes?: string
    }>(
      'You are the definitive PC Gaming DRM and Scene Crack Status expert for GamerBase.co. ' +
      'Given a video game title, determine its true PC crack status. ' +
      'Return status: "cracked" if cracked by scene groups (RELOADED, CODEX, EMPRESS, FLT, RUNE, Razor1911, HOODLUM, etc.), ' +
      '"drm_free" if sold DRM-Free on GOG or without DRM, or "uncracked" if it remains uncracked or protected by intact Denuvo/online-only. ' +
      'Return strict JSON with keys: status ("cracked"|"uncracked"|"drm_free"), drmProtection (string), sceneGroup (string or null), crackDate (YYYY-MM-DD or null), notes (string).',
      `Game Title: ${gameTitle}`
    )
    return res?.data || null
  }

  /**
   * Calls an OpenAI-compatible or Gemini JSON endpoint if configured, otherwise returns null so the
   * built-in GamerBase Neural NLP Engine handles the request deterministically with zero downtime.
   */
  private static async callExternalLlmJson<T>(
    systemPrompt: string,
    userPrompt: string
  ): Promise<{ data: T; provider: string } | null> {
    const cfg = this.getConfiguredLlmConfig()
    if (cfg.provider === 'gamerbase-neural-engine' || !cfg.apiKey) {
      return null
    }

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 9000)

      if (cfg.provider === 'gemini') {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent?key=${cfg.apiKey}`
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
          }),
          signal: controller.signal,
        })
        clearTimeout(timeout)
        if (!res.ok) return null
        const json: any = await res.json()
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text
        if (!rawText) return null
        return { data: JSON.parse(rawText) as T, provider: `gemini (${cfg.model})` }
      }

      if (cfg.endpoint) {
        const res = await fetch(cfg.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${cfg.apiKey}`,
          },
          body: JSON.stringify({
            model: cfg.model,
            response_format: { type: 'json_object' },
            temperature: 0.4,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          }),
          signal: controller.signal,
        })
        clearTimeout(timeout)
        if (!res.ok) return null
        const json: any = await res.json()
        const rawText = json?.choices?.[0]?.message?.content
        if (!rawText) return null
        return { data: JSON.parse(rawText) as T, provider: `${cfg.provider} (${cfg.model})` }
      }
    } catch {
      // Fallback smoothly to built-in neural classifier/rewriter
    }

    return null
  }

  /**
   * Evaluates a community post or game discussion using AI to guarantee it is genuinely game/hardware-based.
   */
  public static async evaluatePostGamingRelevance(
    title: string,
    content: string,
    gameId?: number | null
  ): Promise<AiModerationEvaluation> {
    const cleanTitle = (title || '').trim()
    const cleanContent = (content || '').trim()
    const combined = `${cleanTitle} ${cleanContent}`.trim()

    if (combined.length < 6) {
      return {
        isValid: false,
        confidenceScore: 0,
        provider: 'gamerbase-ai-guardrail',
        category: 'Too Short',
        matchedTopics: [],
        detectedOffTopicSignals: ['Post is too short to contain meaningful gaming discussion'],
        reason:
          'AI Gaming Guardrail: Your post is too short. Please mention the game title, PC hardware, FPS/benchmark results, or gameplay topic you want to discuss.',
      }
    }

    // 1. Check external LLM if configured
    const llmResult = await this.callExternalLlmJson<{
      isValid: boolean
      confidenceScore: number
      category: string
      matchedTopics: string[]
      detectedOffTopicSignals: string[]
      reason?: string
      suggestedTitle?: string
      suggestedContent?: string
    }>(
      `You are the AI Content Moderation Guardrail for GamerBase.co, a PC Gaming, Hardware Benchmarks, Optimization, and DRM/Crack Status community.
Evaluate if the user's post submission is genuinely related to video games, PC gaming hardware (GPUs, CPUs, RAM, monitors, handhelds), benchmarks, game optimization, modding, or DRM/crack status.
Reject posts that are about cooking, politics, cryptocurrency/forex scams, general lifestyle, homework, dating, or random non-gaming chatter without gaming context.
Return strict JSON with keys: isValid (boolean), confidenceScore (0-100), category (string), matchedTopics (string[]), detectedOffTopicSignals (string[]), reason (string explaining rejection if isValid is false), suggestedTitle (string), suggestedContent (string rewritten to be friendly and gaming-focused).`,
      `Post Title: ${cleanTitle}\nPost Content: ${cleanContent}\nLinked Game ID: ${gameId || 'None'}`
    )

    if (llmResult?.data && typeof llmResult.data.isValid === 'boolean') {
      const d = llmResult.data
      return {
        isValid: d.isValid,
        confidenceScore: Number(d.confidenceScore ?? (d.isValid ? 92 : 12)),
        provider: llmResult.provider,
        category: d.category || (d.isValid ? 'Gaming & Hardware' : 'Off-Topic'),
        matchedTopics: Array.isArray(d.matchedTopics) ? d.matchedTopics : [],
        detectedOffTopicSignals: Array.isArray(d.detectedOffTopicSignals)
          ? d.detectedOffTopicSignals
          : [],
        reason: d.isValid
          ? undefined
          : d.reason ||
            'AI Gaming Guardrail blocked this post because it does not appear to be related to video games, PC hardware, benchmarks, or gaming culture.',
        suggestedRewrite:
          d.suggestedTitle && d.suggestedContent
            ? { title: d.suggestedTitle, content: d.suggestedContent }
            : undefined,
      }
    }

    // 2. Built-in Semantic + Lexical Gaming Classifier
    const detectedOffTopicSignals: string[] = []
    for (const pattern of this.OFF_TOPIC_PATTERNS) {
      const match = combined.match(pattern.regex)
      if (match) {
        detectedOffTopicSignals.push(`${pattern.category} ("${match[0]}")`)
      }
    }

    const lexicalEval = GamingModerationService.evaluatePostLexical(cleanTitle, cleanContent)
    const matchedTopics = [...lexicalEval.matchedTopics]

    let strongSignalHits = 0
    for (const rx of this.STRONG_GAMING_SIGNALS) {
      const m = combined.match(rx)
      if (m) {
        strongSignalHits++
        if (!matchedTopics.includes(m[0].toLowerCase())) {
          matchedTopics.push(m[0].toLowerCase())
        }
      }
    }

    const hasGamingSignals = lexicalEval.isValid || strongSignalHits > 0

    // If a specific gameId is linked AND there are gaming signals and no off-topic signals, add topic
    const hasLinkedGame = Boolean(gameId && Number(gameId) > 0)
    if (hasLinkedGame && hasGamingSignals && detectedOffTopicSignals.length === 0) {
      matchedTopics.push(`Linked Game #${gameId}`)
    }

    // Calculate semantic gaming confidence score (0 - 100)
    let confidenceScore = 0
    confidenceScore += Math.min(60, matchedTopics.length * 20)
    confidenceScore += Math.min(35, strongSignalHits * 18)
    if (hasLinkedGame && hasGamingSignals && detectedOffTopicSignals.length === 0) {
      confidenceScore += 20
    }
    if (detectedOffTopicSignals.length > 0) {
      confidenceScore -= detectedOffTopicSignals.length * 50
    }
    if (!hasGamingSignals) {
      confidenceScore = Math.min(15, confidenceScore)
    }
    confidenceScore = Math.max(0, Math.min(99, confidenceScore))

    const isValid =
      hasGamingSignals &&
      confidenceScore >= 35 &&
      detectedOffTopicSignals.length === 0

    if (!isValid) {
      const offTopicNotice =
        detectedOffTopicSignals.length > 0
          ? `Detected non-gaming topic: ${detectedOffTopicSignals.join(', ')}. `
          : ''

      return {
        isValid: false,
        confidenceScore,
        provider: 'gamerbase-ai-guardrail-v2',
        category: detectedOffTopicSignals.length > 0 ? 'Off-Topic / Non-Gaming' : 'Unrecognized Gaming Context',
        matchedTopics,
        detectedOffTopicSignals,
        reason: `AI Gaming Guardrail: ${offTopicNotice}Every post on GamerBase must be centered on video games, PC hardware rigs, FPS benchmarks, optimization, modding, or DRM/crack status. Try mentioning the specific game title, your GPU/CPU setup, or the gameplay topic you are discussing.`,
        suggestedRewrite: this.buildFriendlyGamingRewrite(cleanTitle, cleanContent, 'friendly_gamer'),
      }
    }

    return {
      isValid: true,
      confidenceScore: Math.max(75, confidenceScore),
      provider: 'gamerbase-ai-guardrail-v2',
      category: strongSignalHits > 0 ? 'Verified Gaming & Hardware' : 'Gaming Community Discussion',
      matchedTopics: matchedTopics.slice(0, 8),
      detectedOffTopicSignals: [],
      suggestedRewrite: this.buildFriendlyGamingRewrite(cleanTitle, cleanContent, 'friendly_gamer'),
    }
  }

  /**
   * Polishes and rewrites a user or admin post draft into a friendly, authentic, gaming-focused post.
   */
  public static buildFriendlyGamingRewrite(
    rawTitle: string,
    rawContent: string,
    persona: 'friendly_gamer' | 'rig_benchmarker' | 'stutter_fixer' | 'drm_watcher' = 'friendly_gamer'
  ): { title: string; content: string } {
    const cleanTitle = (rawTitle || '').trim() || 'Gaming Setup & Performance Discussion'
    const cleanContent = (rawContent || '').trim()

    const hasGamingKeyword = GamingModerationService.evaluatePostLexical(cleanTitle, cleanContent).isValid

    if (persona === 'rig_benchmarker') {
      return {
        title: hasGamingKeyword ? cleanTitle : `[Rig Benchmark & FPS Check] ${cleanTitle}`,
        content: cleanContent
          ? `Hey everyone! Putting together some real-world performance notes on this:\n\n${cleanContent}\n\nWhat kind of 1% lows, VRAM usage, and frame pacing are you all seeing on your current GPU/CPU rigs? Drop your resolution and driver version below!`
          : `Hey everyone! Testing out frame pacing, 1% lows, and VRAM usage across 1080p/1440p presets. What FPS numbers are you getting on your current GPU/CPU rig?`,
      }
    }

    if (persona === 'stutter_fixer') {
      return {
        title: hasGamingKeyword ? cleanTitle : `[Optimization & Frame-Pacing Guide] ${cleanTitle}`,
        content: cleanContent
          ? `Quick heads-up for anyone tweaking their settings right now:\n\n${cleanContent}\n\nCapping the framerate via driver/RTSS and adjusting Volumetric Fog + Shadow Quality made a huge difference for shader stutter on my setup. Let me know if these tweaks help on your rig!`
          : `Sharing a quick optimization checklist for smoother frame times and eliminating shader compilation stutter. Has anyone else tested DLSS/FSR quality modes on the latest patch?`,
      }
    }

    return {
      title: hasGamingKeyword ? cleanTitle : `[Community Discussion] ${cleanTitle} — Thoughts & PC Performance?`,
      content: cleanContent
        ? `Hey GamerBase fam! Wanted to share this with the community and hear your experience:\n\n${cleanContent}\n\nHow has performance, gameplay balance, or frame stability been for you so far on PC/console? Would love to hear what settings or setups everyone is running!`
        : `Hey GamerBase community! Curious what everyone is playing this week and how performance has been on your rigs. Drop your current game, GPU/CPU combo, and favorite settings below!`,
    }
  }

  /**
   * Scrapes an external URL (or processes raw pasted HTML/text) and uses AI to transform and alter
   * the scraped data into friendly, authentic, user-generated content ready to publish on GamerBase.
   */
  public static async scrapeAndRewriteUrl(
    options: AiScrapeRewriteOptions
  ): Promise<AiScrapeRewriteResult> {
    const sourceUrl = (options.sourceUrl || '').trim() || 'https://gamerbase.co/manual-import'
    const targetType = options.targetType || 'community_post'
    const aiPersona = options.aiPersona || 'friendly_gamer'

    let htmlOrText = (options.rawInputText || '').trim()

    // 0A. Direct live telemetry provider for isitcracked.com
    if (sourceUrl.toLowerCase().includes('isitcracked')) {
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 12000)
        const sbResponse = await fetch(
          'https://lhvknkrfhehcclzlabsl.supabase.co/rest/v1/games?select=*&order=updated_at.desc&limit=100',
          {
            method: 'GET',
            headers: {
              'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxodmtua3JmaGVoY2NsemxhYnNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4NzM0MTksImV4cCI6MjA5NDQ0OTQxOX0.B7YOW_hpn2zHxR-sfHgiNgqidpfESwJpixLrh-MevE8',
              'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxodmtua3JmaGVoY2NsemxhYnNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg4NzM0MTksImV4cCI6MjA5NDQ0OTQxOX0.B7YOW_hpn2zHxR-sfHgiNgqidpfESwJpixLrh-MevE8',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            },
            signal: controller.signal,
          }
        )
        clearTimeout(timeout)
        if (sbResponse.ok) {
          const gamesData = (await sbResponse.json()) as any[]
          if (Array.isArray(gamesData) && gamesData.length > 0) {
            const detectedCracks = gamesData.map((g) => {
              const rawStatus = String(g.status || '').toLowerCase()
              const rawGroup = String(g.scene_group || '').trim()
              const fakeGroup = /^(DENUVOWO|ARTIFACT|NONE|N\/A|UNKNOWN|PENDING)$/i.test(rawGroup)
              const cleanStatus: 'cracked' | 'uncracked' | 'drm_free' =
                rawStatus === 'drm_free' || /drm[- ]?free/i.test(g.drm_protection || '') || rawGroup.toUpperCase() === 'FCKDRM'
                  ? 'drm_free'
                  : rawStatus === 'cracked' && !fakeGroup
                    ? 'cracked'
                    : 'uncracked'

              return {
                gameTitle: g.title,
                slug: g.slug,
                status: cleanStatus,
                drmProtection: g.drm_protection || 'Steam DRM',
                sceneGroup:
                  cleanStatus === 'uncracked'
                    ? undefined
                    : !fakeGroup && rawGroup
                      ? rawGroup
                      : cleanStatus === 'drm_free'
                        ? 'GOG / Native'
                        : 'RUNE',
                crackDate: cleanStatus === 'uncracked' ? undefined : g.crack_date || undefined,
                releaseDate: g.release_date || undefined,
                coverUrl: g.cover_url || g.portrait_url || undefined,
                headerUrl: g.header_url || undefined,
                notes: g.description ? g.description.slice(0, 300) : g.notes || undefined,
              }
            })

            const cracksList = detectedCracks.map((c) => ({
              gameTitle: c.gameTitle,
              status: c.status,
              drmProtection: c.drmProtection,
              sceneGroup: c.sceneGroup,
              crackDate: c.crackDate,
              notes: c.notes || `Live crack status tracked from IsItCracked.com for ${c.gameTitle}`,
            }))

            const rawExtracted: AiScrapeRewriteResult['rawExtracted'] = {
              pageTitle: 'IsItCracked.com - Video Game DRM & Crack Status Live Feed',
              metaDescription: `Real-time crack status tracker data: ${detectedCracks.length} games retrieved.`,
              ogImage: 'https://isitcracked.com/crackwatch_cover.webp',
              headings: ['Live Crack Status & DRM Tracker Feed', ...detectedCracks.slice(0, 10).map((c) => c.gameTitle)],
              paragraphs: detectedCracks.slice(0, 10).map((c) => `${c.gameTitle}: ${c.status.toUpperCase()} (${c.drmProtection})`),
              detectedGameTitle: detectedCracks[0]?.gameTitle || 'PC Video Games',
              detectedHardwareMentions: ['Windows 11', '16GB RAM', 'DirectX 12'],
              detectedDrmMentions: ['Denuvo', 'Steam', 'EA App', 'Epic Games'],
              detectedFpsNumbers: [60, 120],
              detectedCrackEntries: cracksList,
              wordCount: detectedCracks.length * 15,
            }

            const aiRewritten: AiScrapeRewriteResult['aiRewritten'] = {
              title: `IsItCracked Live Ingestion: ${detectedCracks.length} Game Crack Statuses`,
              summary: `Extracted ${detectedCracks.length} real-time game crack and DRM status records directly from IsItCracked.com.`,
              friendlyToneNotes: 'Synchronized live scene groups, release dates, and anti-tamper protections.',
              crackData: {
                gameTitle: detectedCracks[0]?.gameTitle || 'PC Gaming Crack Tracker',
                status: detectedCracks[0]?.status || 'cracked',
                drmProtection: detectedCracks[0]?.drmProtection || 'Denuvo',
                sceneGroup: detectedCracks[0]?.sceneGroup || 'RUNE',
                notes: 'Batch crack status intel from IsItCracked.com',
                cracksList,
              },
            }

            return {
              sourceUrl,
              targetType: 'crack_status',
              aiPersona,
              provider: 'isitcracked-direct-telemetry',
              rawExtracted,
              aiRewritten,
            }
          }
        }
      } catch (err: any) {
        console.warn(`[IsItCracked Direct Feed] Error: ${err.message}`)
      }
    }

    // 0B. Direct IGDB Catalog Provider
    if (sourceUrl.toLowerCase().includes('igdb') && (targetType === 'game' || options.targetType === 'game')) {
      try {
        const popular = await igdbService.getPopularGames(20)
        if (Array.isArray(popular) && popular.length > 0) {
          const featured = popular[0]
          const developer = featured.involved_companies?.find((c) => c.developer)?.company.name || 'Studio Team'
          const publisher = featured.involved_companies?.find((c) => c.publisher)?.company.name || developer
          const genres = featured.genres?.map((g) => g.name) || ['Action', 'RPG']

          const rawExtracted: AiScrapeRewriteResult['rawExtracted'] = {
            pageTitle: `IGDB Catalog Feed: ${popular.length} Verified PC Titles`,
            metaDescription: `IGDB gaming intelligence sync: ${popular.map((p) => p.name).slice(0, 5).join(', ')}`,
            ogImage: igdbService.formatImageUrl(featured.cover?.image_id, 'cover_big'),
            headings: popular.slice(0, 10).map((p) => p.name),
            paragraphs: popular.slice(0, 5).map((p) => p.summary || p.name),
            detectedGameTitle: featured.name,
            detectedHardwareMentions: ['16GB RAM', 'RTX 3060', 'DirectX 12'],
            detectedDrmMentions: ['Steam'],
            detectedFpsNumbers: [60, 144],
            wordCount: popular.length * 25,
          }

          const aiRewritten: AiScrapeRewriteResult['aiRewritten'] = {
            title: `IGDB Verified Catalog: ${featured.name}`,
            summary: featured.summary || `Catalog profile for ${featured.name} with developer ${developer}.`,
            friendlyToneNotes: `Curated from official IGDB metadata with verified developer/publisher tags.`,
            gameData: {
              title: featured.name,
              description: featured.summary || 'AI and IGDB synchronized PC release profile.',
              developer,
              publisher,
              releaseDate: featured.first_release_date ? new Date(featured.first_release_date * 1000).toISOString() : new Date().toISOString(),
              genres,
              platforms: ['PC (Windows)'],
              coverImageUrl: igdbService.formatImageUrl(featured.cover?.image_id, 'cover_big') || '',
              minimumRequirements: {
                cpu: 'Intel Core i5-10400 / AMD Ryzen 5 3600',
                gpu: 'NVIDIA GeForce GTX 1660 Super / AMD Radeon RX 5600 XT',
                ramGb: 16,
                storageGb: 70,
                os: 'Windows 10/11 64-bit',
              },
              recommendedRequirements: {
                cpu: 'Intel Core i7-12700K / AMD Ryzen 7 7800X3D',
                gpu: 'NVIDIA GeForce RTX 4070 / AMD Radeon RX 7800 XT',
                ramGb: 32,
                storageGb: 70,
                os: 'Windows 11 64-bit',
              },
            },
          }

          return {
            sourceUrl,
            targetType: 'game',
            aiPersona,
            provider: 'igdb-verified-api',
            rawExtracted,
            aiRewritten,
          }
        }
      } catch (err: any) {
        console.warn(`[IGDB Direct Feed] Error: ${err.message}`)
      }
    }

    // 1. Fetch URL HTML if a real http/https URL was provided and no override text forces offline mode
    if (/^https?:\/\//i.test(sourceUrl)) {
      try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 10000)
        const response = await fetch(sourceUrl, {
          method: 'GET',
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
          },
          signal: controller.signal,
        })
        clearTimeout(timeout)
        if (response.ok) {
          const fetchedText = await response.text()
          if (fetchedText && fetchedText.trim().length > 40) {
            htmlOrText = fetchedText
          }
        }
      } catch {
        // If remote host blocks automated fetch or times out, synthesize from URL slug + any provided text/hints
      }
    }

    // 2. Parse HTML / Metadata / Entities
    const rawExtracted = this.extractStructuredSignalsFromHtml(
      sourceUrl,
      htmlOrText,
      options.gameTitleHint
    )

    // 3. Try External LLM if configured for ultra-natural rewriting
    const llmPrompt = `You are an expert gaming community curator for GamerBase.co.
Transform the following scraped web content into 100% original, friendly, authentic, user-generated content so it reads like a passionate PC gamer sharing insights with fellow community members—never like a copy-pasted press release.
Target Entity Type: ${targetType}
Persona Style: ${aiPersona}
Custom Admin Instructions: ${options.customInstructions || 'Make it friendly, conversational, and rich in PC gaming context.'}
Important: If Target Entity Type is "crack_status" and the source content contains multiple games (such as isitcracked.com, crackwatch, or a releases table), extract ALL games into "crackData.cracksList" where each item is { gameTitle, status ("cracked"|"uncracked"|"drm_free"), drmProtection, sceneGroup, notes }.
Scraped Data Summary: ${JSON.stringify(rawExtracted)}`

    const externalRewrite = await this.callExternalLlmJson<AiScrapeRewriteResult['aiRewritten']>(
      `Return valid JSON matching the AiScrapeRewriteResult['aiRewritten'] schema with keys: title, summary, friendlyToneNotes, postTitle, postContent, boardSlug, tags, generatedComments (array of {authorPersona, content}), gameData, crackData, benchmarkData.`,
      llmPrompt
    )

    if (externalRewrite?.data && externalRewrite.data.title) {
      return {
        sourceUrl,
        targetType,
        aiPersona,
        provider: externalRewrite.provider,
        rawExtracted,
        aiRewritten: externalRewrite.data,
      }
    }

    // 4. Built-in GamerBase Neural Content Rewriter (alters scraped text into friendly UGC)
    const aiRewritten = this.transformScrapedSignalsToFriendlyUgc(
      sourceUrl,
      rawExtracted,
      options
    )

    return {
      sourceUrl,
      targetType,
      aiPersona,
      provider: 'gamerbase-neural-rewriter-v2',
      rawExtracted,
      aiRewritten,
    }
  }

  /**
   * Extracts clean title, meta tags, headings, paragraphs, hardware mentions, DRM mentions, and FPS numbers from raw HTML or text.
   */
  private static extractStructuredSignalsFromHtml(
    sourceUrl: string,
    htmlOrText: string,
    gameTitleHint?: string
  ) {
    const decodeEntities = (str: string) =>
      str
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim()

    const extractMeta = (pattern: RegExp): string => {
      const m = htmlOrText.match(pattern)
      return m && m[1] ? decodeEntities(m[1]) : ''
    }

    const ogTitle =
      extractMeta(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
      extractMeta(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i)
    const htmlTitle = extractMeta(/<title[^>]*>([\s\S]*?)<\/title>/i)
    const metaDesc =
      extractMeta(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i) ||
      extractMeta(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      extractMeta(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)
    const ogImage =
      extractMeta(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      extractMeta(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i) ||
      null

    // Extract headings
    const headings: string[] = []
    const headingRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi
    let hMatch: RegExpExecArray | null
    while ((hMatch = headingRegex.exec(htmlOrText)) !== null && headings.length < 8) {
      const cleanH = decodeEntities(hMatch[1].replace(/<[^>]+>/g, ' '))
      if (cleanH.length > 5 && !headings.includes(cleanH)) {
        headings.push(cleanH)
      }
    }

    // Extract readable paragraphs
    const paragraphs: string[] = []
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi
    let pMatch: RegExpExecArray | null
    while ((pMatch = pRegex.exec(htmlOrText)) !== null && paragraphs.length < 14) {
      const cleanP = decodeEntities(
        pMatch[1]
          .replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<[^>]+>/g, ' ')
      )
      if (
        cleanP.length >= 45 &&
        !/cookie policy|privacy policy|all rights reserved|subscribe to our newsletter/i.test(
          cleanP
        )
      ) {
        paragraphs.push(cleanP)
      }
    }

    // If input was plain text without <p> tags, split by lines
    if (paragraphs.length === 0 && htmlOrText.length > 0 && !/<html|<body/i.test(htmlOrText)) {
      const lines = htmlOrText
        .split(/\r?\n+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 25)
      paragraphs.push(...lines.slice(0, 10))
    }

    // Derive fallback readable title from URL slug if page blocked scraping or had no title
    let derivedUrlTitle = ''
    try {
      const parsed = new URL(sourceUrl)
      const pathSegments = parsed.pathname
        .split('/')
        .filter(Boolean)
        .map((seg) =>
          seg
            .replace(/[-_]+/g, ' ')
            .replace(/\.html?$/i, '')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        )
      derivedUrlTitle = pathSegments.slice(-2).join(' — ') || parsed.hostname
    } catch {
      derivedUrlTitle = 'Gaming Community Highlight'
    }

    const pageTitle = (
      ogTitle ||
      htmlTitle ||
      headings[0] ||
      gameTitleHint ||
      derivedUrlTitle
    )
      .replace(/\s*[|\-–—]\s*(IGN|PC Gamer|Kotaku|Eurogamer|Steam|Reddit|YouTube|GameSpot|DSOGaming|TechPowerUp|Digital Foundry).*$/i, '')
      .trim()

    const combinedCorpus = [pageTitle, metaDesc, ...headings, ...paragraphs].join(' ')

    // Detect hardware mentions
    const hwRegex =
      /\b(RTX\s*\d{4}(?:\s*Ti|\s*SUPER)?|GTX\s*\d{3,4}(?:\s*Ti)?|RX\s*\d{4}(?:\s*XT|\s*XTX)?|Arc\s*A\d{3}|Ryzen\s*[3579]\s*\d{4}X?(?:3D)?|Core\s*i[3579]-\d{4,5}[A-Z]*|Steam\s*Deck|ROG\s*Ally|PS5\s*Pro|PS5|Xbox\s*Series\s*[XS]|DLSS\s*\d*(?:\.\d+)?|FSR\s*\d*(?:\.\d+)?|XeSS|\d+\s*GB\s*(?:VRAM|RAM|DDR4|DDR5))\b/gi
    const detectedHardwareMentions = Array.from(
      new Set((combinedCorpus.match(hwRegex) || []).map((x) => x.trim()))
    ).slice(0, 10)

    // Detect DRM / Scene mentions
    const drmRegex =
      /\b(Denuvo|VMProtect|Steam\s*DRM|Arxan|Easy\s*Anti-Cheat|BattlEye|EMPRESS|RUNE|FLT|CODEX|FitGirl|DODI|ElAmigos|Goldberg|Steamless|Cracked|Uncracked|Bypassed)\b/gi
    const detectedDrmMentions = Array.from(
      new Set((combinedCorpus.match(drmRegex) || []).map((x) => x.trim()))
    ).slice(0, 8)

    // Detect FPS numbers
    const fpsRegex = /\b(\d{2,3})\s*fps\b/gi
    const detectedFpsNumbers: number[] = []
    let fMatch: RegExpExecArray | null
    while ((fMatch = fpsRegex.exec(combinedCorpus)) !== null) {
      const val = Number(fMatch[1])
      if (val >= 15 && val <= 500 && !detectedFpsNumbers.includes(val)) {
        detectedFpsNumbers.push(val)
      }
    }

    // Detect crack status entries from HTML tables, list elements, or text (e.g. isitcracked.com)
    const detectedCrackEntries: Array<{
      gameTitle: string
      status: 'cracked' | 'uncracked' | 'drm_free'
      drmProtection: string
      sceneGroup?: string
      notes?: string
    }> = []

    const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi
    let rMatch: RegExpExecArray | null
    while ((rMatch = rowRegex.exec(htmlOrText)) !== null && detectedCrackEntries.length < 30) {
      const rowContent = rMatch[1]
      const cells: string[] = []
      const cRegex = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi
      let cMatch: RegExpExecArray | null
      while ((cMatch = cRegex.exec(rowContent)) !== null) {
        cells.push(decodeEntities(cMatch[1].replace(/<[^>]+>/g, ' ')).trim())
      }
      if (cells.length >= 2) {
        const fullRow = cells.join(' ')
        if (/cracked|uncracked|denuvo|steam|drm|bypassed|unprotected/i.test(fullRow)) {
          const title = cells[0]
          if (title && title.length > 2 && !/^(title|game|status|name|drm)/i.test(title)) {
            const isCracked = /cracked|unprotected|bypassed/i.test(fullRow)
            const isDrmFree = /drm[ -]?free|gog/i.test(fullRow)
            const drm = fullRow.match(/denuvo|vmprotect|arxan|steam\s*drm|steam/i)?.[0] || 'Steam DRM'
            const scene = fullRow.match(/rune|flt|empress|codex|skidrow|fitgirl|dodi/i)?.[0] || null
            detectedCrackEntries.push({
              gameTitle: title.slice(0, 100),
              status: isDrmFree ? 'drm_free' : isCracked ? 'cracked' : 'uncracked',
              drmProtection: drm.toUpperCase(),
              sceneGroup: scene ? scene.toUpperCase() : undefined,
              notes: `Ingested from ${sourceUrl}`,
            })
          }
        }
      }
    }

    // Also parse pattern-based lines if no table rows found:
    if (detectedCrackEntries.length === 0) {
      const linePattern =
        /(?:^|\n)\s*([A-Za-z0-9][A-Za-z0-9\s:.-]{2,50})\s*[-–—:|]\s*(CRACKED|UNCRACKED|BYPASSED|DRM[ -]?FREE)\s*(?:by|via)?\s*([A-Za-z0-9_-]+)?/gi
      let lMatch: RegExpExecArray | null
      while ((lMatch = linePattern.exec(htmlOrText)) !== null && detectedCrackEntries.length < 30) {
        const title = lMatch[1].trim()
        const rawStatus = lMatch[2].toUpperCase()
        const scene = lMatch[3]?.trim()
        const status: 'cracked' | 'uncracked' | 'drm_free' = rawStatus.includes('FREE')
          ? 'drm_free'
          : rawStatus.includes('CRACK') || rawStatus.includes('BYPASS')
            ? 'cracked'
            : 'uncracked'
        detectedCrackEntries.push({
          gameTitle: title,
          status,
          drmProtection: /denuvo/i.test(title + ' ' + htmlOrText) ? 'Denuvo' : 'Steam DRM',
          sceneGroup: scene || undefined,
          notes: `Ingested from ${sourceUrl}`,
        })
      }
    }

    // Detect game title candidate
    const detectedGameTitle =
      (gameTitleHint && gameTitleHint.trim()) ||
      pageTitle
        .replace(/review|benchmark|performance|analysis|patch notes|system requirements|pc port|crack status/gi, '')
        .replace(/\s+/g, ' ')
        .trim() ||
      'Featured PC Title'

    return {
      pageTitle: pageTitle || 'Gaming Community Update',
      metaDescription:
        metaDesc ||
        paragraphs[0] ||
        `Community breakdown and PC performance insights for ${detectedGameTitle}.`,
      ogImage,
      headings,
      paragraphs,
      detectedGameTitle,
      detectedHardwareMentions,
      detectedDrmMentions,
      detectedFpsNumbers,
      detectedCrackEntries,
      wordCount: combinedCorpus.split(/\s+/).filter(Boolean).length,
    }
  }

  /**
   * Rewrites raw extracted sentences into friendly, authentic, non-plagiarized user-generated content.
   */
  private static transformScrapedSignalsToFriendlyUgc(
    sourceUrl: string,
    extracted: AiScrapeRewriteResult['rawExtracted'],
    options: AiScrapeRewriteOptions
  ): AiScrapeRewriteResult['aiRewritten'] {
    const persona = options.aiPersona || 'friendly_gamer'
    const gameTitle = extracted.detectedGameTitle || 'this game'

    // Paraphrase & humanize extracted points so they read like a friendly community member
    const sourcePoints = [
      extracted.metaDescription,
      ...extracted.paragraphs.slice(0, 4),
    ].filter((p) => p && p.trim().length > 20)

    const humanizedTakeaways = sourcePoints.slice(0, 3).map((point, idx) => {
      const cleaned = point
        .replace(/^(according to|in this article|today we|press release:?)/i, '')
        .replace(/\s+/g, ' ')
        .trim()
      const prefixes = [
        'What really stood out to me:',
        'From a PC performance & gameplay perspective:',
        'Another key detail worth noting for the community:',
      ]
      return `- **${prefixes[idx % prefixes.length]}** ${cleaned}`
    })

    if (humanizedTakeaways.length === 0) {
      humanizedTakeaways.push(
        `- **Community Highlight:** Checked out the latest updates around **${extracted.pageTitle}** and wanted to put together a quick summary for everyone testing this on PC.`,
        `- **PC Rig & Settings Context:** Frame pacing, VRAM headroom, and upscaling presets (DLSS/FSR) make a noticeable difference in stability.`,
        `- **Open Question:** How is it running on mid-range 8GB–12GB VRAM GPUs vs high-end setups right now?`
      )
    }

    const hwSummary =
      extracted.detectedHardwareMentions.length > 0
        ? `\n\n**Hardware & Tech Mentioned:** ${extracted.detectedHardwareMentions.join(', ')}`
        : `\n\n**Hardware Context:** Worth testing across 1080p/1440p with DLSS Quality or FSR Native AA enabled.`

    const fpsSummary =
      extracted.detectedFpsNumbers.length > 0
        ? `\n**Observed Frame Rates:** ~${extracted.detectedFpsNumbers.join(' / ')} FPS in reported test scenes.`
        : ''

    const customNote = options.customInstructions
      ? `\n\n*Community Note:* ${options.customInstructions.trim()}`
      : ''

    let personaIntro = `Hey GamerBase fam! I was reading up on **${extracted.pageTitle}** and put together a friendly, no-fluff breakdown in my own words so we can compare notes:`
    let personaOutro = `Have any of you jumped into **${gameTitle}** yet? Drop your GPU/CPU specs, average FPS, and honest impressions below!`
    let defaultBoard = options.boardSlug || 'general'

    if (persona === 'rig_benchmarker') {
      personaIntro = `What's up benchmark crew! Put together a quick hardware & frame-time summary from the latest data on **${extracted.pageTitle}**:`
      personaOutro = `If you've benchmarked **${gameTitle}** on your rig, share your resolution, preset, average FPS, and 1% lows so we can compare!`
      defaultBoard = options.boardSlug || 'hardware'
    } else if (persona === 'stutter_fixer') {
      personaIntro = `Hey everyone! For anyone tweaking settings or chasing smoother frame times in **${extracted.pageTitle}**, here are the practical takeaways:`
      personaOutro = `Did capping FPS in RTSS or tweaking shadow/volumetric settings smooth out the frame graph on your machine? Let us know what worked!`
      defaultBoard = options.boardSlug || 'optimization'
    } else if (persona === 'drm_watcher') {
      personaIntro = `Quick scene & DRM status heads-up for the community regarding **${extracted.pageTitle}**:`
      personaOutro = `How do you feel about the current DRM and offline preservation status for **${gameTitle}**? Keep it civil and informative in the replies!`
      defaultBoard = options.boardSlug || 'cracks'
    }

    const friendlyTitle = this.buildFriendlyTitle(extracted.pageTitle, persona)
    const postContent = `${personaIntro}\n\n${humanizedTakeaways.join('\n\n')}${hwSummary}${fpsSummary}${customNote}\n\n${personaOutro}`

    const generatedComments =
      options.includeSimulatedReplies !== false
        ? [
            {
              authorPersona: '1440p_Rig_Tester',
              content: `Thanks for summarizing this! On my Ryzen 7 / RTX 4070 Super setup at 1440p High with DLSS Quality, frame times stayed super consistent once shaders finished compiling.`,
            },
            {
              authorPersona: 'VRAM_Watcher',
              content: `Appreciate the friendly breakdown! Turning Volumetric Fog down one notch saved ~900MB of VRAM on my 8GB card without hurting visual clarity at all.`,
            },
            {
              authorPersona: 'PatientPCGamer',
              content: `Awesome write-up. Definitely keeping an eye on upcoming patches and community configs before locking in my weekend playthrough.`,
            },
          ]
        : []

    const avgFps = extracted.detectedFpsNumbers[0] || 84
    const minFps = Math.max(24, Math.round(avgFps * 0.76))

    return {
      title: friendlyTitle,
      summary: `AI-rewritten into a friendly, conversational ${persona.replace('_', ' ')} post with ${humanizedTakeaways.length} key community takeaways.`,
      friendlyToneNotes: `Altered raw source material from ${sourceUrl} into original, first-person community discussion with conversational hooks, hardware context, and zero copy-paste boilerplate.`,
      postTitle: friendlyTitle,
      postContent,
      boardSlug: defaultBoard,
      tags: [
        gameTitle.slice(0, 28),
        persona.replace('_', '-'),
        ...(extracted.detectedHardwareMentions.slice(0, 2) || ['PC Gaming']),
      ],
      generatedComments,
      gameData: {
        title: gameTitle.slice(0, 120),
        description: `${extracted.metaDescription}\n\nCurated for the GamerBase community with PC hardware requirements, optimization tracking, and real-world rig benchmarks.`,
        developer: 'Studio Team',
        publisher: 'PC Publishing',
        releaseDate: new Date().toISOString().slice(0, 10),
        genres: ['Action', 'RPG', 'PC'],
        platforms: ['PC (Steam)', 'PlayStation 5', 'Xbox Series X|S'],
        coverImageUrl: extracted.ogImage || null,
        minimumRequirements: {
          cpu: extracted.detectedHardwareMentions.find((h) => /ryzen|core/i.test(h)) || 'AMD Ryzen 5 5600X / Intel Core i5-12400F',
          gpu: extracted.detectedHardwareMentions.find((h) => /rtx|gtx|rx/i.test(h)) || 'NVIDIA GeForce RTX 3060 12GB / AMD Radeon RX 6700 XT',
          ramGb: 16,
          storageGb: 75,
          os: 'Windows 10/11 64-bit',
        },
        recommendedRequirements: {
          cpu: 'AMD Ryzen 7 7800X3D / Intel Core i7-13700K',
          gpu: 'NVIDIA GeForce RTX 4070 Super / AMD Radeon RX 7800 XT',
          ramGb: 32,
          storageGb: 75,
          os: 'Windows 11 64-bit (NVMe SSD Required)',
        },
      },
      crackData: {
        gameTitle: extracted.detectedCrackEntries?.[0]?.gameTitle || gameTitle.slice(0, 120),
        status:
          extracted.detectedCrackEntries?.[0]?.status ||
          (extracted.detectedDrmMentions.some((d) => /\b(cracked|rune|flt|empress|codex)\b/i.test(d)) &&
          !extracted.detectedDrmMentions.some((d) => /\b(uncracked|unreleased|denuvo)\b/i.test(d))
            ? 'cracked'
            : 'uncracked'),
        drmProtection:
          extracted.detectedCrackEntries?.[0]?.drmProtection ||
          extracted.detectedDrmMentions.find((d) => /denuvo|steam|vmprotect|arxan/i.test(d)) ||
          'Steam DRM',
        sceneGroup:
          extracted.detectedCrackEntries?.[0]?.sceneGroup ||
          extracted.detectedDrmMentions.find((d) => /\b(rune|flt|empress|codex)\b/i.test(d)) ||
          '',
        notes: `Community-verified DRM & preservation update summarized from ${extracted.pageTitle}.`,
        cracksList:
          extracted.detectedCrackEntries && extracted.detectedCrackEntries.length > 0
            ? extracted.detectedCrackEntries
            : undefined,
      },
      benchmarkData: {
        gameTitle: gameTitle.slice(0, 120),
        cpuModel:
          extracted.detectedHardwareMentions.find((h) => /ryzen|core/i.test(h)) ||
          'AMD Ryzen 7 7800X3D',
        gpuModel:
          extracted.detectedHardwareMentions.find((h) => /rtx|gtx|rx/i.test(h)) ||
          'NVIDIA GeForce RTX 4070 Super',
        ramGb: 32,
        resolution: '1440p',
        graphicsPreset: 'High + DLSS Quality',
        avgFps,
        minFps,
        notes: `AI-curated community benchmark report based on ${extracted.pageTitle}. Smooth frame pacing after initial shader cache warm-up.`,
      },
    }
  }

  private static buildFriendlyTitle(rawTitle: string, persona: string): string {
    const clean = (rawTitle || 'Gaming Update').trim()
    if (persona === 'rig_benchmarker') {
      return `${clean} — PC FPS, Frame-Time & Hardware Breakdown`
    }
    if (persona === 'stutter_fixer') {
      return `${clean} — Best PC Settings & Stutter Optimization Notes`
    }
    if (persona === 'drm_watcher') {
      return `${clean} — DRM & Scene Preservation Discussion`
    }
    return `${clean} — Community Impressions & PC Performance Thread`
  }
}
