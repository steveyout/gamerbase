import type { HttpContext } from '@adonisjs/core/http'
import { CalculatorService } from '#services/calculator_service'
import {
  bottleneckCalculatorValidator,
  psuCalculatorValidator,
  displayBandwidthValidator,
} from '#validators/calculator_validator'

export default class CalculatorsController {
  public async bottleneck({ request, response }: HttpContext) {
    const payload = await request.validateUsing(bottleneckCalculatorValidator)
    const result = await CalculatorService.calculateBottleneck(payload)
    return response.json(result)
  }

  public async psu({ request, response }: HttpContext) {
    const payload = await request.validateUsing(psuCalculatorValidator)
    const result = await CalculatorService.calculatePsu({
      cpuId: payload.cpuId,
      cpuCustomWatts: payload.cpuCustomWatts,
      gpuId: payload.gpuId,
      gpuCustomWatts: payload.gpuCustomWatts,
      ramSticks: payload.ramSticks ?? 2,
      nvmeDrives: payload.nvmeDrives ?? 1,
      sataDrives: payload.sataDrives ?? 0,
      caseFans: payload.caseFans ?? 3,
      hasAioCooler: payload.hasAioCooler ?? false,
      isOverclocked: payload.isOverclocked ?? false,
      includeAgingMargin: payload.includeAgingMargin ?? true,
    })
    return response.json(result)
  }

  public async displayBandwidth({ request, response }: HttpContext) {
    const payload = await request.validateUsing(displayBandwidthValidator)
    const result = CalculatorService.calculateDisplayBandwidth(payload)
    return response.json(result)
  }
}
