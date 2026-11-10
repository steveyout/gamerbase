import type { HttpContext } from '@adonisjs/core/http'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import { CalculatorService } from '#services/calculator_service'
import {
  bottleneckCalculatorValidator,
  psuCalculatorValidator,
  displayBandwidthValidator,
} from '#validators/calculator_validator'

export default class CalculatorsController {
  private async resolveCpuId(cpuIdInput: any, cpuNameInput: any): Promise<number> {
    if (cpuIdInput && Number(cpuIdInput) > 0) return Number(cpuIdInput)
    if (cpuNameInput) {
      const found = await HardwareCpu.query()
        .whereILike('model', `%${String(cpuNameInput).replace(/AMD|Intel|Core/gi, '').trim()}%`)
        .first()
      if (found) return found.id
    }
    const fallback = await HardwareCpu.query().orderBy('synthetic_tier', 'desc').first()
    return fallback?.id || 1
  }

  private async resolveGpuId(gpuIdInput: any, gpuNameInput: any): Promise<number> {
    if (gpuIdInput && Number(gpuIdInput) > 0) return Number(gpuIdInput)
    if (gpuNameInput) {
      const found = await HardwareGpu.query()
        .whereILike('model', `%${String(gpuNameInput).replace(/NVIDIA|GeForce|AMD|Radeon/gi, '').trim()}%`)
        .first()
      if (found) return found.id
    }
    const fallback = await HardwareGpu.query().orderBy('synthetic_tier', 'desc').first()
    return fallback?.id || 1
  }

  public async bottleneck({ request, response }: HttpContext) {
    const cpuId = await this.resolveCpuId(request.input('cpuId'), request.input('cpu'))
    const gpuId = await this.resolveGpuId(request.input('gpuId'), request.input('gpu'))
    const rawRes = String(request.input('targetResolution') || request.input('resolution') || '1440p').toLowerCase()
    const targetResolution = (['1080p', '1440p', '4k'].includes(rawRes) ? rawRes : '1440p') as
      | '1080p'
      | '1440p'
      | '4k'

    const rawWorkload = String(request.input('workload') || 'general_gaming').toLowerCase()
    const workload = ['general_gaming', 'cpu_heavy_simulation', 'gpu_heavy_aaa'].includes(rawWorkload)
      ? (rawWorkload as 'general_gaming' | 'cpu_heavy_simulation' | 'gpu_heavy_aaa')
      : rawWorkload.includes('cpu') || rawWorkload.includes('esports')
        ? 'cpu_heavy_simulation'
        : rawWorkload.includes('gpu') || rawWorkload.includes('ray')
          ? 'gpu_heavy_aaa'
          : 'general_gaming'

    const payload = await bottleneckCalculatorValidator.validate({
      cpuId,
      gpuId,
      targetResolution,
      workload,
    })
    const result = await CalculatorService.calculateBottleneck(payload)
    return response.json(result)
  }

  public async psu({ request, response }: HttpContext) {
    const cpuId = await this.resolveCpuId(request.input('cpuId'), request.input('cpu'))
    const gpuId = await this.resolveGpuId(request.input('gpuId'), request.input('gpu'))
    const payload = await psuCalculatorValidator.validate({
      cpuId,
      cpuCustomWatts: request.input('cpuCustomWatts'),
      gpuId,
      gpuCustomWatts: request.input('gpuCustomWatts'),
      ramSticks: Number(request.input('ramSticks') ?? request.input('ramModules') ?? 2),
      nvmeDrives: Number(request.input('nvmeDrives') ?? request.input('storageDrives') ?? 1),
      sataDrives: Number(request.input('sataDrives') ?? 0),
      caseFans: Number(request.input('caseFans') ?? request.input('fans') ?? 3),
      hasAioCooler: Boolean(request.input('hasAioCooler') ?? false),
      isOverclocked: Boolean(request.input('isOverclocked') ?? request.input('overclocked') ?? false),
      includeAgingMargin: Boolean(request.input('includeAgingMargin') ?? true),
    })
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
    let horizontalPixels = Number(request.input('horizontalPixels') || 0)
    let verticalPixels = Number(request.input('verticalPixels') || 0)
    const resStr = String(request.input('resolution') || '').toLowerCase()

    if (!horizontalPixels || !verticalPixels) {
      if (resStr.includes('3840') || resStr.includes('4k')) {
        horizontalPixels = 3840
        verticalPixels = 2160
      } else if (resStr.includes('3440')) {
        horizontalPixels = 3440
        verticalPixels = 1440
      } else if (resStr.includes('2560') || resStr.includes('1440')) {
        horizontalPixels = 2560
        verticalPixels = 1440
      } else {
        horizontalPixels = 1920
        verticalPixels = 1080
      }
    }

    const rawDepth = Number(request.input('colorBitDepth') ?? request.input('colorDepth') ?? 10)
    const colorBitDepth = ([8, 10, 12].includes(rawDepth) ? rawDepth : 10) as 8 | 10 | 12

    const payload = await displayBandwidthValidator.validate({
      horizontalPixels,
      verticalPixels,
      refreshRateHz: Number(request.input('refreshRateHz') ?? request.input('refreshRate') ?? 144),
      colorBitDepth,
      chromaSubsampling: (request.input('chromaSubsampling') || '4:4:4') as '4:4:4' | '4:2:2' | '4:2:0',
      hasHdr: Boolean(request.input('hasHdr') ?? request.input('hdr') ?? true),
    })
    const result = CalculatorService.calculateDisplayBandwidth(payload)
    return response.json(result)
  }
}
