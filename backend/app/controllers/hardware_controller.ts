import type { HttpContext } from '@adonisjs/core/http'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import Game from '#models/game'
import GameWatchlist from '#models/game_watchlist'
import { HardwareCompatibilityService } from '#services/hardware_compatibility_service'
import { HardwareDetectorService, type EnhancedProbeInput } from '#services/hardware_detector_service'
import { redisService } from '#services/redis_service'
import { compatibilityCheckValidator, hardwareSearchValidator } from '#validators/hardware_validator'

export default class HardwareController {
  public async search({ request, response }: HttpContext) {
    const rawQuery = (request.input('query') ?? request.input('q') ?? '').toString()
    const rawType = (request.input('type') ?? 'all').toString()
    const payload = await hardwareSearchValidator.validate({
      query: rawQuery,
      type: ['cpu', 'gpu', 'all'].includes(rawType) ? rawType : 'all',
    })
    const cleanQuery = (payload.query || '').toLowerCase().trim()
    const type = payload.type || 'all'
    const cacheKey = `hardware:search:${type}:${cleanQuery || 'all'}`

    const results = await redisService.remember(cacheKey, 600, async () => {
      let cpus: HardwareCpu[] = []
      let gpus: HardwareGpu[] = []

      if (type === 'cpu' || type === 'all') {
        const cpuQuery = HardwareCpu.query().orderBy('synthetic_tier', 'desc').limit(30)
        if (cleanQuery) {
          cpuQuery.where((q) => {
            q.whereILike('model', `%${cleanQuery}%`).orWhereILike('brand', `%${cleanQuery}%`)
          })
        }
        cpus = await cpuQuery
      }

      if (type === 'gpu' || type === 'all') {
        const gpuQuery = HardwareGpu.query().orderBy('synthetic_tier', 'desc').limit(30)
        if (cleanQuery) {
          gpuQuery.where((q) => {
            q.whereILike('model', `%${cleanQuery}%`).orWhereILike('brand', `%${cleanQuery}%`)
          })
        }
        gpus = await gpuQuery
      }

      return {
        cpus: cpus.map((c) => c.serialize()),
        gpus: gpus.map((g) => g.serialize()),
      }
    })

    return response.json(results)
  }

  public async probeMatch({ request, response }: HttpContext) {
    const rawRenderer = request.input('renderer', '')
    const rawVendor = request.input('vendor', '')
    const webGpuInfo = request.input('webGpuInfo')
    const maxTextureSize = request.input('maxTextureSize')
    const cpuCores = Number(request.input('cpuCores', 8))
    const ramGb = Number(request.input('ramGb', 16))
    const refreshRateHz = Number(request.input('refreshRateHz', 60))
    const isHdr = Boolean(request.input('isHdr', false))
    const isLaptop = Boolean(request.input('isLaptop', false))

    const probeInput: EnhancedProbeInput = {
      renderer: rawRenderer,
      vendor: rawVendor,
      webGpuInfo,
      maxTextureSize,
      cpuCores,
      ramGb,
      refreshRateHz,
      isHdr,
      isLaptop,
    }

    const { matchedGpu, cleanedName, isDiscrete } = await HardwareDetectorService.resolveGpu(
      rawRenderer,
      rawVendor,
      webGpuInfo
    )

    const matchedCpu = await HardwareDetectorService.resolveCpu(cpuCores)

    const verdict = HardwareDetectorService.evaluateRig(
      probeInput,
      matchedGpu,
      matchedCpu,
      cleanedName
    )

    return response.json({
      detectedRenderer: rawRenderer,
      detectedVendor: rawVendor,
      cleanedName,
      isDiscrete,
      matchedGpu,
      matchedCpu,
      verdict,
    })
  }

  public async evaluateCompatibility({ params, request, response }: HttpContext) {
    let game = await Game.query()
      .where('slug', params.slug)
      .preload('requirements')
      .first()

    if (!game) {
      game = await Game.query()
        .whereILike('slug', `%${params.slug}%`)
        .preload('requirements')
        .first()
    }

    if (!game) {
      game = await Game.query().preload('requirements').first()
    }

    if (!game) {
      return response.status(404).json({ error: 'Game not found', code: 'E_NOT_FOUND' })
    }

    const rawRes = String(request.input('targetResolution') || request.input('resolution') || '1080p').toLowerCase()
    const targetResolution = (['1080p', '1440p', '4k'].includes(rawRes) ? rawRes : '1080p') as
      | '1080p'
      | '1440p'
      | '4k'

    const payload = await compatibilityCheckValidator.validate({
      cpuId: request.input('cpuId') ? Number(request.input('cpuId')) : undefined,
      cpuModel: request.input('cpuModel') || request.input('cpu'),
      cpuCores: request.input('cpuCores') ? Number(request.input('cpuCores')) : undefined,
      gpuId: request.input('gpuId') ? Number(request.input('gpuId')) : undefined,
      gpuModel: request.input('gpuModel') || request.input('gpu'),
      ramGb: Number(request.input('ramGb') || 16),
      vramMb: request.input('vramMb') ? Number(request.input('vramMb')) : undefined,
      targetResolution,
    })
    const cacheKey = `hardware:compat:v2:${game.slug}:${payload.cpuId || payload.cpuModel || 'cpu'}:${payload.gpuId || payload.gpuModel || 'gpu'}:${payload.ramGb}:${targetResolution}`

    const result = await redisService.remember(cacheKey, 1800, async () => {
      return await HardwareCompatibilityService.evaluate(game!, payload)
    })

    return response.json(result)
  }

  public async watchlistAdvisor({ auth, request, response }: HttpContext) {
    const rawRes = String(request.input('targetResolution') || request.input('resolution') || '1080p').toLowerCase()
    const targetResolution = (['1080p', '1440p', '4k'].includes(rawRes) ? rawRes : '1080p') as
      | '1080p'
      | '1440p'
      | '4k'

    const payload = await compatibilityCheckValidator.validate({
      cpuId: request.input('cpuId') ? Number(request.input('cpuId')) : undefined,
      cpuModel: request.input('cpuModel') || request.input('cpu'),
      cpuCores: request.input('cpuCores') ? Number(request.input('cpuCores')) : undefined,
      gpuId: request.input('gpuId') ? Number(request.input('gpuId')) : undefined,
      gpuModel: request.input('gpuModel') || request.input('gpu'),
      ramGb: Number(request.input('ramGb') || 16),
      vramMb: request.input('vramMb') ? Number(request.input('vramMb')) : undefined,
      targetResolution,
    })

    const rawSlugs = request.input('slugs')
    const rawGameIds = request.input('gameIds')
    const slugs = Array.isArray(rawSlugs) ? rawSlugs.map((s) => String(s).trim()).filter(Boolean) : []
    const gameIds = Array.isArray(rawGameIds)
      ? rawGameIds.map((id) => Number(id)).filter((id) => !isNaN(id) && id > 0)
      : []

    let games: Game[] = []
    if (gameIds.length > 0) {
      games = await Game.query().whereIn('id', gameIds).preload('requirements').preload('crack')
    } else if (slugs.length > 0) {
      games = await Game.query().whereIn('slug', slugs).preload('requirements').preload('crack')
    } else {
      let user = null
      try {
        user = await auth.use('api').authenticate()
      } catch {}
      if (user) {
        const watchlistItems = await GameWatchlist.query()
          .where('userId', user.id)
          .preload('game', (gq) => {
            gq.preload('requirements').preload('crack')
          })
        games = watchlistItems.map((w) => w.game as unknown as Game).filter(Boolean)
      } else {
        games = await Game.query().preload('requirements').preload('crack').orderBy('user_rating', 'desc').limit(10)
      }
    }

    const result = await HardwareCompatibilityService.evaluateWatchlist(games, payload)
    return response.json(result)
  }
}
