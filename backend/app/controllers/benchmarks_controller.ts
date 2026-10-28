import type { HttpContext } from '@adonisjs/core/http'
import BenchmarkSubmission from '#models/benchmark_submission'
import { BenchmarkAggregatorService } from '#services/benchmark_aggregator_service'
import { queueService } from '#services/queue_service'
import { createBenchmarkValidator } from '#validators/benchmark_validator'

export default class BenchmarksController {
  public async index({ request, response }: HttpContext) {
    const gameId = request.input('gameId')
    const resolution = request.input('resolution')
    const preset = request.input('preset')
    const page = request.input('page', 1)
    const limit = request.input('limit', 20)

    const query = BenchmarkSubmission.query()
      .preload('cpu')
      .preload('gpu')
      .preload('user', (u) => u.select(['id', 'fullName', 'avatarUrl', 'karma']))
      .orderBy('avg_fps', 'desc')

    if (gameId) query.where('game_id', gameId)
    if (resolution) query.where('resolution', resolution)
    if (preset) query.where('graphics_preset', preset)

    const submissions = await query.paginate(page, limit)
    return response.json(submissions)
  }

  public async gameAggregates({ params, response }: HttpContext) {
    const gameId = Number(params.gameId)
    const aggregates = await BenchmarkAggregatorService.getAggregatesForGame(gameId)
    return response.json(aggregates)
  }

  public async store({ auth, request, response }: HttpContext) {
    const payload = await request.validateUsing(createBenchmarkValidator)
    const user = auth.user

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

    // Queue asynchronous background metrics recalculation
    await queueService.dispatchBenchmarkAggregation(payload.gameId)

    await submission.load('cpu')
    await submission.load('gpu')

    return response.status(201).json(submission)
  }
}
