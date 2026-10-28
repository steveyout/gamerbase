import Game from '#models/game'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'

export interface UserHardwareProbe {
  cpuId?: number
  cpuModel?: string
  cpuCores?: number
  gpuId?: number
  gpuModel?: string
  ramGb: number
  vramMb?: number
  targetResolution?: '1080p' | '1440p' | '4k'
}

export interface ComponentClearance {
  component: 'CPU' | 'GPU' | 'RAM' | 'VRAM' | 'Storage'
  userSpec: string
  requiredSpec: string
  status: 'PASS' | 'MARGINAL' | 'FAIL'
  headroomPercentage: number // e.g. +35% or -15%
}

export interface CompatibilityVerdict {
  tier: 'UNPLAYABLE' | 'MINIMUM_PLAYABLE' | 'RECOMMENDED_OPTIMAL' | 'ULTRA_ENTHUSIAST'
  overallScore: number // 0 - 100
  canRunMinimum: boolean
  canRunRecommended: boolean
  estimatedFps: number
  targetResolution: string
  bottleneck: {
    percentage: number
    primaryBottleneck: 'CPU' | 'GPU' | 'BALANCED'
    explanation: string
  }
  clearance: ComponentClearance[]
  upgradeRecommendations: {
    component: 'GPU' | 'CPU' | 'RAM'
    currentModel: string
    suggestedModel: string
    estimatedFpsGain: number
    priceTier: string
    affiliateUrl: string
  }[]
}

export class HardwareCompatibilityService {
  /**
   * Evaluates user hardware configuration against a specific game's requirements.
   */
  public static async evaluate(
    game: Game,
    probe: UserHardwareProbe
  ): Promise<CompatibilityVerdict> {
    await game.load('requirements')
    const requirements = game.requirements

    const minReq = requirements.find((r) => r.tier === 'minimum') || requirements[0]
    const recReq = requirements.find((r) => r.tier === 'recommended') || minReq
    const ultraReq = requirements.find((r) => r.tier === 'ultra') || recReq

    // Resolve or estimate user CPU and GPU
    let userCpu: HardwareCpu | null = null
    if (probe.cpuId) {
      userCpu = await HardwareCpu.find(probe.cpuId)
    } else if (probe.cpuModel) {
      userCpu = await HardwareCpu.query()
        .whereILike('model', `%${probe.cpuModel.trim()}%`)
        .first()
    }

    let userGpu: HardwareGpu | null = null
    if (probe.gpuId) {
      userGpu = await HardwareGpu.find(probe.gpuId)
    } else if (probe.gpuModel) {
      userGpu = await HardwareGpu.query()
        .whereILike('model', `%${probe.gpuModel.trim()}%`)
        .first()
    }

    // Baseline fallbacks if exact models not found in DB
    const cpuTier = userCpu?.syntheticTier ?? (probe.cpuCores ? Math.min(100, probe.cpuCores * 10) : 45)
    const gpuTier = userGpu?.syntheticTier ?? (probe.vramMb ? Math.min(100, Math.round(probe.vramMb / 160)) : 40)
    const ramGb = probe.ramGb || 8
    const vramMb = userGpu?.vramMb || probe.vramMb || 4096
    const targetRes = probe.targetResolution || '1080p'

    // Component clearances against recommended
    const cpuHeadroom = Math.round(((cpuTier - recReq.cpuTier) / recReq.cpuTier) * 100)
    const gpuHeadroom = Math.round(((gpuTier - recReq.gpuTier) / recReq.gpuTier) * 100)
    const ramHeadroom = Math.round(((ramGb - recReq.minRamGb) / recReq.minRamGb) * 100)
    const vramHeadroom = Math.round(((vramMb - recReq.minVramGb * 1024) / (recReq.minVramGb * 1024)) * 100)

    const clearance: ComponentClearance[] = [
      {
        component: 'CPU',
        userSpec: userCpu?.model || probe.cpuModel || `${probe.cpuCores || 4}-Core CPU`,
        requiredSpec: recReq.cpuLabel,
        status: cpuTier >= recReq.cpuTier ? 'PASS' : cpuTier >= minReq.cpuTier ? 'MARGINAL' : 'FAIL',
        headroomPercentage: cpuHeadroom,
      },
      {
        component: 'GPU',
        userSpec: userGpu?.model || probe.gpuModel || `${Math.round(vramMb / 1024)}GB GPU`,
        requiredSpec: recReq.gpuLabel,
        status: gpuTier >= recReq.gpuTier ? 'PASS' : gpuTier >= minReq.gpuTier ? 'MARGINAL' : 'FAIL',
        headroomPercentage: gpuHeadroom,
      },
      {
        component: 'RAM',
        userSpec: `${ramGb} GB RAM`,
        requiredSpec: `${recReq.minRamGb} GB RAM`,
        status: ramGb >= recReq.minRamGb ? 'PASS' : ramGb >= minReq.minRamGb ? 'MARGINAL' : 'FAIL',
        headroomPercentage: ramHeadroom,
      },
      {
        component: 'VRAM',
        userSpec: `${(vramMb / 1024).toFixed(1)} GB VRAM`,
        requiredSpec: `${recReq.minVramGb} GB VRAM`,
        status: vramMb >= recReq.minVramGb * 1024 ? 'PASS' : vramMb >= minReq.minVramGb * 1024 ? 'MARGINAL' : 'FAIL',
        headroomPercentage: vramHeadroom,
      },
    ]

    // Bottleneck calculation weighted by resolution
    // At 1080p: CPU weight = 45%, GPU weight = 55%
    // At 1440p: CPU weight = 30%, GPU weight = 70%
    // At 4K:    CPU weight = 15%, GPU weight = 85%
    const weights = targetRes === '4k' ? { cpu: 0.15, gpu: 0.85 } : targetRes === '1440p' ? { cpu: 0.3, gpu: 0.7 } : { cpu: 0.45, gpu: 0.55 }

    const rawDiff = Math.abs(cpuTier - gpuTier)
    const maxTier = Math.max(cpuTier, gpuTier, 1)
    const bottleneckPercent = Math.min(65, Math.round((rawDiff / maxTier) * 100))

    let primaryBottleneck: 'CPU' | 'GPU' | 'BALANCED' = 'BALANCED'
    let bottleneckExplanation = 'System components are well balanced for this workload.'

    if (bottleneckPercent > 12) {
      if (cpuTier < gpuTier) {
        primaryBottleneck = 'CPU'
        bottleneckExplanation = `Your CPU (${userCpu?.model || 'Current CPU'}) is bottlenecking the GPU by ~${bottleneckPercent}%. Especially in heavy scenes, frame times may fluctuate.`
      } else {
        primaryBottleneck = 'GPU'
        bottleneckExplanation = `Your GPU is the primary limiting factor at ${targetRes}. The CPU has ample spare throughput.`
      }
    }

    // Determine overall capability verdict
    const canRunMinimum = cpuTier >= minReq.cpuTier && gpuTier >= minReq.gpuTier && ramGb >= minReq.minRamGb
    const canRunRecommended = cpuTier >= recReq.cpuTier && gpuTier >= recReq.gpuTier && ramGb >= recReq.minRamGb
    const canRunUltra = cpuTier >= ultraReq.cpuTier && gpuTier >= ultraReq.gpuTier && ramGb >= ultraReq.minRamGb

    let tier: CompatibilityVerdict['tier'] = 'UNPLAYABLE'
    if (canRunUltra) tier = 'ULTRA_ENTHUSIAST'
    else if (canRunRecommended) tier = 'RECOMMENDED_OPTIMAL'
    else if (canRunMinimum) tier = 'MINIMUM_PLAYABLE'

    // Estimated FPS calculation
    const resolutionScale = targetRes === '4k' ? 0.48 : targetRes === '1440p' ? 0.72 : 1.0
    const compositePower = (cpuTier * weights.cpu + gpuTier * weights.gpu) / recReq.gpuTier
    const estimatedFps = Math.max(12, Math.round(recReq.targetFps * compositePower * resolutionScale))

    const overallScore = Math.min(100, Math.round(((cpuTier + gpuTier) / 2) * (ramGb >= recReq.minRamGb ? 1 : 0.8)))

    // Contextual Affiliate Upgrades
    const upgradeRecommendations: CompatibilityVerdict['upgradeRecommendations'] = []

    if (gpuTier < recReq.gpuTier || primaryBottleneck === 'GPU') {
      const suggestedGpu = await HardwareGpu.query()
        .where('synthetic_tier', '>=', Math.max(recReq.gpuTier, gpuTier + 20))
        .orderBy('synthetic_tier', 'asc')
        .first()

      if (suggestedGpu) {
        const potentialFpsGain = Math.round(estimatedFps * ((suggestedGpu.syntheticTier - gpuTier) / 100))
        upgradeRecommendations.push({
          component: 'GPU',
          currentModel: userGpu?.model || 'Current GPU',
          suggestedModel: suggestedGpu.model,
          estimatedFpsGain: Math.max(18, potentialFpsGain),
          priceTier: '$399 - $599',
          affiliateUrl: suggestedGpu.affiliateUrl || `https://amazon.com/s?k=${encodeURIComponent(suggestedGpu.model)}&tag=gamerbase-20`,
        })
      }
    }

    if (cpuTier < recReq.cpuTier || primaryBottleneck === 'CPU') {
      const suggestedCpu = await HardwareCpu.query()
        .where('synthetic_tier', '>=', Math.max(recReq.cpuTier, cpuTier + 20))
        .orderBy('synthetic_tier', 'asc')
        .first()

      if (suggestedCpu) {
        const potentialFpsGain = Math.round(estimatedFps * ((suggestedCpu.syntheticTier - cpuTier) / 120))
        upgradeRecommendations.push({
          component: 'CPU',
          currentModel: userCpu?.model || 'Current CPU',
          suggestedModel: suggestedCpu.model,
          estimatedFpsGain: Math.max(14, potentialFpsGain),
          priceTier: '$249 - $379',
          affiliateUrl: suggestedCpu.affiliateUrl || `https://amazon.com/s?k=${encodeURIComponent(suggestedCpu.model)}&tag=gamerbase-20`,
        })
      }
    }

    if (ramGb < recReq.minRamGb) {
      upgradeRecommendations.push({
        component: 'RAM',
        currentModel: `${ramGb} GB`,
        suggestedModel: `32GB DDR5 / DDR4 Kit`,
        estimatedFpsGain: 12,
        priceTier: '$69 - $99',
        affiliateUrl: `https://amazon.com/s?k=32GB+Gaming+RAM+Kit&tag=gamerbase-20`,
      })
    }

    return {
      tier,
      overallScore,
      canRunMinimum,
      canRunRecommended,
      estimatedFps,
      targetResolution: targetRes,
      bottleneck: {
        percentage: bottleneckPercent,
        primaryBottleneck,
        explanation: bottleneckExplanation,
      },
      clearance,
      upgradeRecommendations,
    }
  }
}
