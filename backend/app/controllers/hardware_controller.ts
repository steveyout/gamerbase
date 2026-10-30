import type { HttpContext } from '@adonisjs/core/http'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import Game from '#models/game'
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
    const game = await Game.query()
      .where('slug', params.slug)
      .preload('requirements')
      .first()

    if (!game) {
      return response.status(404).json({ error: 'Game not found', code: 'E_NOT_FOUND' })
    }

    const payload = await request.validateUsing(compatibilityCheckValidator)
    const cacheKey = `hardware:compat:${params.slug}:${payload.cpuId}:${payload.gpuId}:${payload.ramGb}`

    const result = await redisService.remember(cacheKey, 1800, async () => {
      return await HardwareCompatibilityService.evaluate(game, payload)
    })

    return response.json(result)
  }
}
