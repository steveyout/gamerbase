import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'

export interface BottleneckRequest {
  cpuId: number
  gpuId: number
  targetResolution: '1080p' | '1440p' | '4k'
  workload?: 'general_gaming' | 'cpu_heavy_simulation' | 'gpu_heavy_aaa'
}

export interface BottleneckResult {
  bottleneckPercentage: number
  primaryBottleneck: 'CPU' | 'GPU' | 'BALANCED'
  resolution: string
  cpuModel: string
  gpuModel: string
  recommendation: string
  estimatedFpsLoss: number
  framePacingQuality: 'EXCELLENT' | 'GOOD' | 'INCONSISTENT' | 'STUTTER_PRONE'
}

export interface PsuCalculatorRequest {
  cpuId?: number
  cpuCustomWatts?: number
  gpuId?: number
  gpuCustomWatts?: number
  ramSticks: number
  nvmeDrives: number
  sataDrives: number
  caseFans: number
  hasAioCooler: boolean
  isOverclocked: boolean
  includeAgingMargin: boolean
}

export interface PsuCalculatorResult {
  totalPeakWatts: number
  recommendedPsuWattage: number
  transientSpikeProtectionWatts: number
  efficiencySweetSpotWatts: number // 50% load for peak 80-Plus efficiency
  breakdown: {
    cpuWatts: number
    gpuWatts: number
    motherboardWatts: number
    ramWatts: number
    storageWatts: number
    coolingWatts: number
    transientMarginWatts: number
    agingMarginWatts: number
  }
  suggestedRating: '80+ Bronze' | '80+ Gold' | '80+ Platinum'
}

export interface DisplayBandwidthRequest {
  horizontalPixels: number
  verticalPixels: number
  refreshRateHz: number
  colorBitDepth: 8 | 10 | 12
  chromaSubsampling: '4:4:4' | '4:2:2' | '4:2:0'
  hasHdr: boolean
}

export interface DisplayBandwidthResult {
  uncompressedGbps: number
  compressedWithDscGbps: number
  requiresDsc: boolean
  interfaces: {
    name: string
    maxBandwidthGbps: number
    isCompatibleUncompressed: boolean
    isCompatibleWithDsc: boolean
  }[]
}

export class CalculatorService {
  /**
   * Evaluates CPU vs GPU processing bottleneck across resolution paradigms.
   */
  public static async calculateBottleneck(req: BottleneckRequest): Promise<BottleneckResult> {
    const cpu = await HardwareCpu.findOrFail(req.cpuId)
    const gpu = await HardwareGpu.findOrFail(req.gpuId)

    // Baseline synthetic tiers (1 - 100)
    let cpuWeight = 0.45
    let gpuWeight = 0.55

    if (req.targetResolution === '1440p') {
      cpuWeight = 0.30
      gpuWeight = 0.70
    } else if (req.targetResolution === '4k') {
      cpuWeight = 0.15
      gpuWeight = 0.85
    }

    if (req.workload === 'cpu_heavy_simulation') {
      cpuWeight += 0.15
      gpuWeight -= 0.15
    } else if (req.workload === 'gpu_heavy_aaa') {
      cpuWeight -= 0.10
      gpuWeight += 0.10
    }

    const effectiveCpu = cpu.syntheticTier * (1 / cpuWeight)
    const effectiveGpu = gpu.syntheticTier * (1 / gpuWeight)

    const rawDiff = Math.abs(effectiveCpu - effectiveGpu)
    const maxVal = Math.max(effectiveCpu, effectiveGpu)
    const bottleneckPercentage = Math.min(60, Math.round((rawDiff / maxVal) * 100))

    let primaryBottleneck: 'CPU' | 'GPU' | 'BALANCED' = 'BALANCED'
    let recommendation = 'Your CPU and GPU balance is harmonious for this resolution.'
    let framePacing: BottleneckResult['framePacingQuality'] = 'EXCELLENT'

    if (bottleneckPercentage > 14) {
      if (effectiveCpu < effectiveGpu) {
        primaryBottleneck = 'CPU'
        recommendation = `${cpu.model} cannot feed ${gpu.model} fast enough at ${req.targetResolution}. Consider moving to 1440p/4K or upgrading to a higher IPC CPU.`
        framePacing = bottleneckPercentage > 30 ? 'STUTTER_PRONE' : 'INCONSISTENT'
      } else {
        primaryBottleneck = 'GPU'
        recommendation = `${gpu.model} is maxed out at ${req.targetResolution}. This is the ideal scenario for modern gaming; your CPU has headroom for background tasks.`
        framePacing = 'GOOD'
      }
    }

    const estimatedFpsLoss = Math.round(bottleneckPercentage * 0.45)

    return {
      bottleneckPercentage,
      primaryBottleneck,
      resolution: req.targetResolution,
      cpuModel: cpu.model,
      gpuModel: gpu.model,
      recommendation,
      estimatedFpsLoss,
      framePacingQuality: framePacing,
    }
  }

  /**
   * Calculates realistic system power supply wattage requirements.
   */
  public static async calculatePsu(req: PsuCalculatorRequest): Promise<PsuCalculatorResult> {
    let cpuBaseTdp = req.cpuCustomWatts || 65
    if (req.cpuId) {
      const cpu = await HardwareCpu.find(req.cpuId)
      if (cpu) cpuBaseTdp = cpu.tdpWatts
    }

    let gpuBaseTdp = req.gpuCustomWatts || 200
    if (req.gpuId) {
      const gpu = await HardwareGpu.find(req.gpuId)
      if (gpu) gpuBaseTdp = gpu.tdpWatts
    }

    // Modern CPU turbo multiplier
    const cpuPeakWatts = Math.round(cpuBaseTdp * (req.isOverclocked ? 1.4 : 1.25))

    // GPU transient power spike margin (modern cards can spike up to 1.35x TDP for 10-20ms)
    const gpuTransientWatts = Math.round(gpuBaseTdp * 0.35)
    const gpuEffectiveWatts = gpuBaseTdp + (req.isOverclocked ? Math.round(gpuBaseTdp * 0.15) : 0)

    const motherboardWatts = 65
    const ramWatts = Math.max(8, req.ramSticks * 4.5)
    const storageWatts = req.nvmeDrives * 7.5 + req.sataDrives * 3.5
    const coolingWatts = (req.hasAioCooler ? 20 : 5) + req.caseFans * 3.5

    const baseSum = cpuPeakWatts + gpuEffectiveWatts + motherboardWatts + ramWatts + storageWatts + coolingWatts
    const agingMarginWatts = req.includeAgingMargin ? Math.round(baseSum * 0.20) : 0
    const totalPeakWatts = baseSum + gpuTransientWatts + agingMarginWatts

    // Round up to nearest standard PSU wattage step: 550, 650, 750, 850, 1000, 1200, 1600
    const standardPsuSizes = [450, 550, 650, 750, 850, 1000, 1200, 1600]
    const recommendedPsuWattage = standardPsuSizes.find((w) => w >= totalPeakWatts * 1.15) || 1600

    let suggestedRating: PsuCalculatorResult['suggestedRating'] = '80+ Bronze'
    if (recommendedPsuWattage >= 850) suggestedRating = '80+ Platinum'
    else if (recommendedPsuWattage >= 650) suggestedRating = '80+ Gold'

    return {
      totalPeakWatts,
      recommendedPsuWattage,
      transientSpikeProtectionWatts: gpuTransientWatts,
      efficiencySweetSpotWatts: Math.round(recommendedPsuWattage * 0.5),
      breakdown: {
        cpuWatts: cpuPeakWatts,
        gpuWatts: gpuEffectiveWatts,
        motherboardWatts,
        ramWatts: Math.round(ramWatts),
        storageWatts: Math.round(storageWatts),
        coolingWatts: Math.round(coolingWatts),
        transientMarginWatts: gpuTransientWatts,
        agingMarginWatts,
      },
      suggestedRating,
    }
  }

  /**
   * Calculates display video bandwidth and interface limits.
   */
  public static calculateDisplayBandwidth(req: DisplayBandwidthRequest): DisplayBandwidthResult {
    const chromaFactor = req.chromaSubsampling === '4:4:4' ? 1.0 : req.chromaSubsampling === '4:2:2' ? 0.667 : 0.5
    const bitDepth = req.hasHdr ? Math.max(req.colorBitDepth, 10) : req.colorBitDepth

    // CVT-RB v2 standard adds ~15% blanking interval overhead
    const totalPixelsPerSec = req.horizontalPixels * req.verticalPixels * req.refreshRateHz * 1.15
    const bitsPerPixel = bitDepth * 3 * chromaFactor
    const uncompressedBps = totalPixelsPerSec * bitsPerPixel

    // 8b/10b or 128b/132b line coding efficiency factor (~1.12)
    const uncompressedGbps = Math.round((uncompressedBps / 1e9) * 1.12 * 100) / 100

    // VESA DSC provides visually lossless 3:1 compression
    const compressedWithDscGbps = Math.round((uncompressedGbps / 3.0) * 100) / 100

    const interfaces = [
      { name: 'HDMI 2.0', maxBandwidthGbps: 18.0 },
      { name: 'HDMI 2.1 (FRL 48G)', maxBandwidthGbps: 48.0 },
      { name: 'DisplayPort 1.4 (HBR3)', maxBandwidthGbps: 32.4 },
      { name: 'DisplayPort 2.1 (UHBR10)', maxBandwidthGbps: 40.0 },
      { name: 'DisplayPort 2.1 (UHBR20)', maxBandwidthGbps: 80.0 },
    ].map((iface) => ({
      name: iface.name,
      maxBandwidthGbps: iface.maxBandwidthGbps,
      isCompatibleUncompressed: uncompressedGbps <= iface.maxBandwidthGbps,
      isCompatibleWithDsc: compressedWithDscGbps <= iface.maxBandwidthGbps,
    }))

    const requiresDsc = !interfaces.find((i) => i.name === 'DisplayPort 1.4')?.isCompatibleUncompressed

    return {
      uncompressedGbps,
      compressedWithDscGbps,
      requiresDsc,
      interfaces,
    }
  }
}
