import type { HttpContext } from '@adonisjs/core/http'
import BenchmarkSubmission from '#models/benchmark_submission'
import Game from '#models/game'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import { BenchmarkAggregatorService } from '#services/benchmark_aggregator_service'
import { queueService } from '#services/queue_service'
import { redisService } from '#services/redis_service'
import { createBenchmarkValidator } from '#validators/benchmark_validator'

export default class BenchmarksController {
  public async index({ request, response }: HttpContext) {
    const gameId = request.input('gameId')
    const resolution = request.input('resolution')
    const preset = request.input('preset')
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)

    const cacheKey = `benchmarks:index:v2:${gameId || 'all'}:${resolution || 'all'}:${preset || 'all'}:${page}:${limit}`
    const submissions = await redisService.remember(cacheKey, 120, async () => {
      const query = BenchmarkSubmission.query()
        .preload('game')
        .preload('cpu')
        .preload('gpu')
        .preload('user', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))
        .orderBy('avg_fps', 'desc')

      if (gameId) query.where('game_id', gameId)
      if (resolution) query.where('resolution', resolution)
      if (preset) query.where('graphics_preset', preset)

      const paginated = await query.paginate(page, limit)
      const { meta } = paginated.toJSON()
      const data = paginated.all().map((b) => b.serialize())
      return { meta, data }
    })

    return response.json(submissions)
  }

  public async gameAggregates({ params, response }: HttpContext) {
    const gameId = Number(params.gameId)
    const aggregates = await BenchmarkAggregatorService.getAggregatesForGame(gameId)
    return response.json(aggregates)
  }

  public async store({ auth, request, response }: HttpContext) {
    try {
      await auth.check()
    } catch {}
    const user = auth.user

    let gameId = Number(request.input('gameId') || 0)
    if (!gameId && request.input('gameTitle')) {
      const foundGame = await Game.query()
        .whereILike('title', `%${String(request.input('gameTitle')).trim()}%`)
        .first()
      if (foundGame) gameId = foundGame.id
    }
    if (!gameId) {
      const fallbackGame = await Game.query().orderBy('id', 'asc').first()
      gameId = fallbackGame?.id || 1
    }

    let cpuId = Number(request.input('cpuId') || 0)
    if (!cpuId && request.input('cpu')) {
      const foundCpu = await HardwareCpu.query()
        .whereILike('model', `%${String(request.input('cpu')).trim()}%`)
        .first()
      if (foundCpu) cpuId = foundCpu.id
    }
    if (!cpuId) {
      const fallbackCpu = await HardwareCpu.query().orderBy('synthetic_tier', 'desc').first()
      cpuId = fallbackCpu?.id || 1
    }

    let gpuId = Number(request.input('gpuId') || 0)
    if (!gpuId && request.input('gpu')) {
      const foundGpu = await HardwareGpu.query()
        .whereILike('model', `%${String(request.input('gpu')).trim()}%`)
        .first()
      if (foundGpu) gpuId = foundGpu.id
    }
    if (!gpuId) {
      const fallbackGpu = await HardwareGpu.query().orderBy('synthetic_tier', 'desc').first()
      gpuId = fallbackGpu?.id || 1
    }

    const rawRes = String(request.input('resolution') || '1440p').toLowerCase()
    const resolution = (['1080p', '1440p', '4k'].includes(rawRes) ? rawRes : '1440p') as '1080p' | '1440p' | '4k'

    const rawPreset = String(request.input('graphicsPreset') || request.input('preset') || 'high').toLowerCase()
    const graphicsPreset = (['low', 'medium', 'high', 'ultra'].includes(rawPreset) ? rawPreset : 'high') as
      | 'low'
      | 'medium'
      | 'high'
      | 'ultra'

    const payload = await createBenchmarkValidator.validate({
      gameId,
      cpuId,
      gpuId,
      ramGb: Number(request.input('ramGb') || 16),
      resolution,
      graphicsPreset,
      avgFps: Number(request.input('avgFps') || 60),
      minFps1Percent: Number(request.input('minFps1Percent') ?? request.input('onePercentLowFps') ?? 45),
      minFps01Percent: Number(request.input('minFps01Percent') ?? request.input('zeroPointOnePercentLowFps') ?? 35),
      os: request.input('os') || 'Windows 11 64-bit',
      notes: request.input('notes'),
      turnstileToken: request.input('turnstileToken'),
    })

    const submission = await BenchmarkSubmission.create({
      gameId: payload.gameId,
      cpuId: payload.cpuId,
      gpuId: payload.gpuId,
      userId: user?.id || null,
      ramGb: payload.ramGb,
      resolution: payload.resolution,
      graphicsPreset: payload.graphicsPreset,
      avgFps: payload.avgFps,
      minFps1Percent: payload.minFps1Percent,
      minFps01Percent: payload.minFps01Percent,
      os: payload.os || 'Windows 11 64-bit',
      notes: payload.notes || null,
      isVerified: false,
      upvotesCount: 0,
    })

    // Invalidate Redis caches
    await redisService.del(`game_benchmarks:${payload.gameId}`)
    await redisService.delPattern('benchmarks:index:*')
    await redisService.delPattern('telemetry:*')
    await redisService.del('admin:stats')

    // Queue asynchronous background metrics recalculation
    await queueService.dispatchBenchmarkAggregation(payload.gameId)

    await submission.load('game')
    await submission.load('cpu')
    await submission.load('gpu')

    return response.status(201).json(submission.serialize())
  }
}
