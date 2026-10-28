import type { HttpContext } from '@adonisjs/core/http'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import Game from '#models/game'
import { HardwareCompatibilityService } from '#services/hardware_compatibility_service'
import { compatibilityCheckValidator, hardwareSearchValidator } from '#validators/hardware_validator'

export default class HardwareController {
  public async search({ request, response }: HttpContext) {
    const { query, type = 'all' } = await request.validateUsing(hardwareSearchValidator)

    let cpus: HardwareCpu[] = []
    let gpus: HardwareGpu[] = []

    if (type === 'cpu' || type === 'all') {
      cpus = await HardwareCpu.query()
        .whereILike('model', `%${query}%`)
        .orWhereILike('brand', `%${query}%`)
        .orderBy('synthetic_tier', 'desc')
        .limit(15)
    }

    if (type === 'gpu' || type === 'all') {
      gpus = await HardwareGpu.query()
        .whereILike('model', `%${query}%`)
        .orWhereILike('brand', `%${query}%`)
        .orderBy('synthetic_tier', 'desc')
        .limit(15)
    }

    return response.json({ cpus, gpus })
  }

  public async probeMatch({ request, response }: HttpContext) {
    const rawRenderer = request.input('renderer', '')
    const rawVendor = request.input('vendor', '')

    // Clean browser WebGL strings (e.g. ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0, D3D11))
    let cleanedGpuName = rawRenderer
      .replace(/ANGLE \(/i, '')
      .replace(/Direct3D\d+.*?$/i, '')
      .replace(/OpenGL.*?$/i, '')
      .replace(/\(0x[0-9a-fA-F]+\)/g, '')
      .replace(/,\s*.*$/, '')
      .trim()

    // Query closest GPU match
    const matchedGpu = await HardwareGpu.query()
      .whereILike('model', `%${cleanedGpuName}%`)
      .first()

    return response.json({
      detectedRenderer: rawRenderer,
      detectedVendor: rawVendor,
      cleanedName: cleanedGpuName,
      matchedGpu,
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
    const result = await HardwareCompatibilityService.evaluate(game, payload)

    return response.json(result)
  }
}
