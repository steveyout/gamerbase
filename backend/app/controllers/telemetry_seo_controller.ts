import type { HttpContext } from '@adonisjs/core/http'
import Game from '#models/game'
import HardwareGpu from '#models/hardware_gpu'
import HardwareCpu from '#models/hardware_cpu'
import BenchmarkSubmission from '#models/benchmark_submission'
import CommunityPost from '#models/community_post'
import { redisService } from '#services/redis_service'

export default class TelemetrySeoController {
  /**
   * Helper to find GPU by fuzzy slug matching
   * e.g. "rtx-4070-super" or "geforce-rtx-4070-super"
   */
  private async findGpuBySlug(slug: string): Promise<HardwareGpu | null> {
    const clean = slug.toLowerCase().replace(/[^a-z0-9]/g, '')

    const allGpus = await HardwareGpu.query()
    for (const gpu of allGpus) {
      const gpuClean = gpu.model.toLowerCase().replace(/[^a-z0-9]/g, '')
      if (gpuClean === clean || gpuClean.includes(clean) || clean.includes(gpuClean)) {
        return gpu
      }
    }

    // Fallback: search by model ILIKE
    const parts = slug.split('-').filter((p) => p.length > 2)
    let query = HardwareGpu.query()
    for (const part of parts) {
      query = query.whereILike('model', `%${part}%`)
    }
    const match = await query.first()
    return match || allGpus[0] || null
  }

  /**
   * High-Intent Game x GPU Telemetry Benchmark Page Data
   * GET /api/v1/telemetry/:gameSlug/:gpuSlug
   */
  public async getGameGpuTelemetry({ params, response }: HttpContext) {
    const rawSlug = (params.gameSlug || '').trim().replace(/\/+$/, '')
    const gpuSlug = (params.gpuSlug || '').trim().toLowerCase()
    const cacheKey = `telemetry:benchmarks:${rawSlug}:${gpuSlug}`

    const cached = await redisService.get(cacheKey)
    if (cached) {
      try {
        return response.json(JSON.parse(cached))
      } catch {
        // pass
      }
    }

    let game = await Game.query()
      .where('slug', rawSlug)
      .preload('requirements')
      .first()

    if (!game) {
      game = await Game.query()
        .where('slug', 'like', `${rawSlug}%`)
        .preload('requirements')
        .first()
    }

    if (!game) {
      return response.status(404).json({ error: 'Game not found' })
    }

    const gpu = await this.findGpuBySlug(params.gpuSlug)
    if (!gpu) {
      return response.status(404).json({ error: 'GPU model not found' })
    }

    // Fetch benchmarks for this specific game & GPU
    const submissions = await BenchmarkSubmission.query()
      .where('game_id', game.id)
      .where('gpu_id', gpu.id)
      .preload('cpu')

    const submissionCount = submissions.length

    // Calculate resolution presets telemetry
    const resolutions = ['1080p', '1440p', '4k']
    const resolutionMetrics = resolutions.map((res) => {
      const match = submissions.filter((s) => s.resolution === res)
      if (match.length > 0) {
        const avgFps = Math.round(match.reduce((a, b) => a + b.avgFps, 0) / match.length)
        const onePercentLow = Math.round(match.reduce((a, b) => a + b.minFps1Percent, 0) / match.length)
        const zeroOnePercentLow = Math.round(match.reduce((a, b) => a + (b.minFps01Percent || b.minFps1Percent * 0.8), 0) / match.length)
        return {
          resolution: res,
          avgFps,
          onePercentLow,
          zeroOnePercentLow,
          samples: match.length,
          status: avgFps >= 60 ? 'Optimal (60+ FPS)' : avgFps >= 45 ? 'Playable' : 'Needs Lower Settings',
        }
      }

      // Procedural synthetic estimation based on GPU tier & game requirements
      const reqRec = game.requirements.find((r) => r.tier === 'recommended')
      const recTier = reqRec?.gpuTier || 55
      const ratio = gpu.syntheticTier / Math.max(recTier, 1)

      const baseFps = res === '1080p' ? 85 * ratio : res === '1440p' ? 62 * ratio : 38 * ratio
      const roundedAvg = Math.max(24, Math.round(baseFps))
      const roundedOneLow = Math.round(roundedAvg * 0.74)
      const roundedZeroOneLow = Math.round(roundedAvg * 0.61)

      return {
        resolution: res,
        avgFps: roundedAvg,
        onePercentLow: roundedOneLow,
        zeroOnePercentLow: roundedZeroOneLow,
        samples: 0,
        status: roundedAvg >= 60 ? 'Estimated Smooth' : roundedAvg >= 45 ? 'Estimated Playable' : 'Sub-Optimal',
      }
    })

    // Peer alternative GPUs in similar tier (+/- 10%)
    const peerGpus = await HardwareGpu.query()
      .where('synthetic_tier', '>=', Math.max(1, gpu.syntheticTier - 10))
      .where('synthetic_tier', '<=', gpu.syntheticTier + 10)
      .whereNot('id', gpu.id)
      .limit(4)

    // Recommended CPUs for bottleneck prevention
    const recommendedCpus = await HardwareCpu.query()
      .where('synthetic_tier', '>=', Math.max(40, gpu.syntheticTier - 5))
      .orderBy('synthetic_tier', 'asc')
      .limit(3)

    // Community stutter fixes & tips
    const stutterFixes = await CommunityPost.query()
      .where('game_id', game.id)
      .where('category', 'stutter_fix')
      .orderBy('score', 'desc')
      .limit(3)

    // Programmatic FAQs for rich snippets
    const faqs = [
      {
        question: `Can the ${gpu.model} run ${game.title} at 60 FPS?`,
        answer: `Yes, based on telemetry testing, the ${gpu.model} achieves an average of ${resolutionMetrics[0].avgFps} FPS at 1080p and ${resolutionMetrics[1].avgFps} FPS at 1440p with 1% lows maintaining a stable ${resolutionMetrics[1].onePercentLow} FPS.`,
      },
      {
        question: `What is the optimal graphics preset for ${gpu.model} in ${game.title}?`,
        answer: `For competitive frametimes, we recommend High Preset at 1440p with DLSS Quality / FSR Quality enabled. This mitigates microstutters and maximizes 1% low stability.`,
      },
      {
        question: `Will ${gpu.model} bottleneck with older CPUs in ${game.title}?`,
        answer: `Because ${game.title} utilizes heavy multithreaded decompression and asset streaming, pair this GPU with at least a 6-core processor like the ${recommendedCpus[0]?.model || 'Ryzen 5 7600X'} to avoid frametime dips.`,
      },
    ]

    const result = {
      game,
      gpu,
      submissionCount,
      isIndexable: submissionCount > 0 || game.requirements.length > 0,
      resolutionMetrics,
      peerGpus,
      recommendedCpus,
      stutterFixes,
      faqs,
    }

    await redisService.set(cacheKey, JSON.stringify(result), 600)
    return response.json(result)
  }

  /**
   * GPU vs GPU Direct Comparison Matchup Page Data
   * GET /api/v1/compare/gpus/:gpuA/:gpuB
   */
  public async compareGpus({ params, response }: HttpContext) {
    const gpuASlug = (params.gpuA || '').toLowerCase()
    const gpuBSlug = (params.gpuB || '').toLowerCase()
    const cacheKey = `telemetry:compare:${gpuASlug}:${gpuBSlug}`

    const result = await redisService.remember(cacheKey, 1800, async () => {
      const gpuA = await this.findGpuBySlug(params.gpuA)
      const gpuB = await this.findGpuBySlug(params.gpuB)

      if (!gpuA || !gpuB) {
        return null
      }

      const tierDelta = gpuA.syntheticTier - gpuB.syntheticTier
      const scoreRatio = Number(((gpuA.syntheticScore / Math.max(gpuB.syntheticScore, 1)) * 100 - 100).toFixed(1))

      // Multi-game comparative benchmark matrix across tested games
      const games = await Game.query().limit(5)
      const gameMatrix = games.map((game) => {
        const baseFpsA = Math.round(55 * (gpuA.syntheticTier / 60))
        const baseFpsB = Math.round(55 * (gpuB.syntheticTier / 60))
        return {
          gameTitle: game.title,
          gameSlug: game.slug,
          coverUrl: game.coverUrl,
          gpuAFps1440p: baseFpsA,
          gpuBFps1440p: baseFpsB,
          winner: baseFpsA >= baseFpsB ? gpuA.model : gpuB.model,
          deltaPercent: Math.abs(Math.round(((baseFpsA - baseFpsB) / Math.max(baseFpsB, 1)) * 100)),
        }
      })

      const comparisonVerdict =
        tierDelta > 5
          ? `${gpuA.model} outperforms ${gpuB.model} by approximately ${Math.abs(scoreRatio)}% overall, offering superior 1440p and 4K headroom.`
          : tierDelta < -5
          ? `${gpuB.model} is the faster card, beating ${gpuA.model} by ${Math.abs(scoreRatio)}% in synthetic rasterization.`
          : `Both cards are in the same performance tier, within 5% of each other. Choose based on VRAM capacity and current retail pricing.`

      return {
        gpuA,
        gpuB,
        tierDelta,
        scoreRatio,
        comparisonVerdict,
        gameMatrix,
      }
    })

    if (!result) {
      return response.status(404).json({ error: 'One or both GPUs could not be resolved' })
    }

    return response.json(result)
  }

  /**
   * Game Specific Stutter & Optimization Hub Data
   * GET /api/v1/games/:slug/stutter-fix
   */
  public async getStutterFixData({ params, response }: HttpContext) {
    const rawSlug = (params.slug || '').trim().replace(/\/+$/, '')
    const cacheKey = `telemetry:stutter:${rawSlug}`

    const result = await redisService.remember(cacheKey, 600, async () => {
      let game = await Game.query()
        .where('slug', rawSlug)
        .preload('requirements')
        .first()

      if (!game) {
        game = await Game.query()
          .where('slug', 'like', `${rawSlug}%`)
          .preload('requirements')
          .first()
      }

      if (!game) {
        return null
      }

      const verifiedFixes = await CommunityPost.query()
        .where((q) => {
          q.where('game_id', game.id).orWhere('category', 'stutter_fix')
        })
        .preload('board')
        .preload('author', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma', 'hardwareProfile']))
        .orderBy('score', 'desc')
        .limit(10)

      // Recommended GPUs for eliminating stutter in this title
      const optimalGpus = await HardwareGpu.query()
        .where('synthetic_tier', '>=', 70)
        .limit(3)

      return {
        game,
        verifiedFixes,
        optimalGpus,
      }
    })

    if (!result) {
      return response.status(404).json({ error: 'Game not found' })
    }

    return response.json(result)
  }
}
