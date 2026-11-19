import Game from '#models/game'
import HardwareCpu from '#models/hardware_cpu'
import HardwareGpu from '#models/hardware_gpu'
import { getGamePlatformInfo } from '#utils/game_platform'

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

export interface UpgradeTierItem {
  tier: 'Budget' | 'Sweet Spot' | 'Enthusiast'
  component: 'GPU' | 'CPU' | 'RAM'
  currentModel: string
  suggestedModel: string
  vramGb?: number
  projectedFps: number
  estimatedFpsGain: number
  priceTier: string
  reason: string
  affiliateUrl: string
  gamesUnlockedCount?: number
}

export interface UpgradePathsSummary {
  limitingFactor: 'GPU' | 'CPU' | 'RAM' | 'VRAM' | 'BALANCED'
  summary: string
  tiers: UpgradeTierItem[]
}

export interface WatchlistAdvisorResult {
  pcGamesCount: number
  consoleGamesCount: number
  playableCount: number
  smooth60Count: number
  unplayableCount: number
  primaryBottleneck: 'GPU' | 'CPU' | 'RAM' | 'VRAM' | 'BALANCED'
  perGame: Record<
    string,
    {
      gameId: number
      slug: string
      title: string
      estimatedFps: number
      canRunMinimum: boolean
      canRunRecommended: boolean
      canRun60: boolean
      tier: CompatibilityVerdict['tier']
      limitingFactor: 'GPU' | 'CPU' | 'RAM' | 'VRAM' | 'BALANCED'
    }
  >
  upgradeTiers: UpgradeTierItem[]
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
  upgradePaths: UpgradePathsSummary
}

export class HardwareCompatibilityService {
  private static extractRequirementTiers(game: Game) {
    const requirements = game.requirements || []
    const defaultMin = {
      tier: 'minimum' as const,
      cpuTier: 35,
      gpuTier: 35,
      minRamGb: 8,
      minVramGb: 2,
      targetFps: 30,
      cpuLabel: 'Intel Core i5-4460 / AMD FX-6300',
      gpuLabel: 'NVIDIA GTX 960 / AMD Radeon R9 280',
    }
    const defaultRec = {
      tier: 'recommended' as const,
      cpuTier: 60,
      gpuTier: 60,
      minRamGb: 16,
      minVramGb: 6,
      targetFps: 60,
      cpuLabel: 'Intel Core i7-8700K / AMD Ryzen 5 3600',
      gpuLabel: 'NVIDIA RTX 2060 / AMD Radeon RX 5600 XT',
    }
    const defaultUltra = {
      tier: 'ultra' as const,
      cpuTier: 85,
      gpuTier: 85,
      minRamGb: 32,
      minVramGb: 12,
      targetFps: 90,
      cpuLabel: 'Intel Core i7-13700K / AMD Ryzen 7 7800X3D',
      gpuLabel: 'NVIDIA RTX 4070 / AMD Radeon RX 7800 XT',
    }

    const rawMin = requirements.find((r) => r.tier === 'minimum') || requirements[0]
    const rawRec = requirements.find((r) => r.tier === 'recommended') || (requirements.length > 1 ? requirements[1] : rawMin)
    const rawUltra = requirements.find((r) => r.tier === 'ultra') || (requirements.length > 2 ? requirements[2] : rawRec)

    return {
      minReq: {
        tier: 'minimum' as const,
        cpuTier: Number(rawMin?.cpuTier ?? defaultMin.cpuTier),
        gpuTier: Number(rawMin?.gpuTier ?? defaultMin.gpuTier),
        minRamGb: Number(rawMin?.minRamGb ?? defaultMin.minRamGb),
        minVramGb: Number(rawMin?.minVramGb ?? defaultMin.minVramGb),
        targetFps: Number(rawMin?.targetFps ?? defaultMin.targetFps),
        cpuLabel: rawMin?.cpuLabel || defaultMin.cpuLabel,
        gpuLabel: rawMin?.gpuLabel || defaultMin.gpuLabel,
      },
      recReq: {
        tier: 'recommended' as const,
        cpuTier: Number(rawRec?.cpuTier ?? defaultRec.cpuTier),
        gpuTier: Number(rawRec?.gpuTier ?? defaultRec.gpuTier),
        minRamGb: Number(rawRec?.minRamGb ?? defaultRec.minRamGb),
        minVramGb: Number(rawRec?.minVramGb ?? defaultRec.minVramGb),
        targetFps: Number(rawRec?.targetFps ?? defaultRec.targetFps),
        cpuLabel: rawRec?.cpuLabel || defaultRec.cpuLabel,
        gpuLabel: rawRec?.gpuLabel || defaultRec.gpuLabel,
      },
      ultraReq: {
        tier: 'ultra' as const,
        cpuTier: Number(rawUltra?.cpuTier ?? defaultUltra.cpuTier),
        gpuTier: Number(rawUltra?.gpuTier ?? defaultUltra.gpuTier),
        minRamGb: Number(rawUltra?.minRamGb ?? defaultUltra.minRamGb),
        minVramGb: Number(rawUltra?.minVramGb ?? defaultUltra.minVramGb),
        targetFps: Number(rawUltra?.targetFps ?? defaultUltra.targetFps),
        cpuLabel: rawUltra?.cpuLabel || defaultUltra.cpuLabel,
        gpuLabel: rawUltra?.gpuLabel || defaultUltra.gpuLabel,
      },
    }
  }

  private static estimateFps(
    cpuTier: number,
    gpuTier: number,
    recGpuTier: number,
    recTargetFps: number,
    targetRes: string
  ): number {
    const weights =
      targetRes === '4k'
        ? { cpu: 0.15, gpu: 0.85 }
        : targetRes === '1440p'
          ? { cpu: 0.3, gpu: 0.7 }
          : { cpu: 0.45, gpu: 0.55 }
    const resolutionScale = targetRes === '4k' ? 0.48 : targetRes === '1440p' ? 0.72 : 1.0
    const compositePower = (cpuTier * weights.cpu + gpuTier * weights.gpu) / Math.max(1, recGpuTier)
    return Math.max(12, Math.round(recTargetFps * compositePower * resolutionScale))
  }

  private static priceBandForGpuTier(tier: number): string {
    if (tier >= 88) return '$899 - $1,599'
    if (tier >= 72) return '$549 - $799'
    if (tier >= 55) return '$329 - $499'
    return '$199 - $299'
  }

  private static priceBandForCpuTier(tier: number): string {
    if (tier >= 85) return '$349 - $479'
    if (tier >= 65) return '$219 - $329'
    return '$129 - $199'
  }

  private static pickDistinctByTargetTier<T extends { id: number; syntheticTier: number; vramMb?: number }>(
    rows: T[],
    targets: number[],
    minVramMb = 0
  ): T[] {
    const picked: T[] = []
    const usedIds = new Set<number>()

    for (let idx = 0; idx < targets.length; idx++) {
      const target = targets[idx]
      let candidate = rows.find(
        (r) =>
          !usedIds.has(r.id) &&
          r.syntheticTier >= target &&
          (idx === 0 || !minVramMb || !r.vramMb || r.vramMb >= minVramMb)
      )
      if (!candidate) {
        candidate = rows.find((r) => !usedIds.has(r.id) && r.syntheticTier >= target)
      }
      if (!candidate && rows.length > 0) {
        candidate = [...rows].reverse().find((r) => !usedIds.has(r.id))
      }
      if (candidate) {
        usedIds.add(candidate.id)
        picked.push(candidate)
      }
    }
    return picked
  }

  private static async buildUpgradeTiers(params: {
    cpuTier: number
    gpuTier: number
    ramGb: number
    vramMb: number
    minReq: ReturnType<typeof HardwareCompatibilityService.extractRequirementTiers>['minReq']
    recReq: ReturnType<typeof HardwareCompatibilityService.extractRequirementTiers>['recReq']
    ultraReq: ReturnType<typeof HardwareCompatibilityService.extractRequirementTiers>['ultraReq']
    estimatedFps: number
    targetRes: string
    primaryBottleneck: 'CPU' | 'GPU' | 'BALANCED'
    userCpuModel: string
    userGpuModel: string
  }): Promise<UpgradePathsSummary> {
    const {
      cpuTier,
      gpuTier,
      ramGb,
      vramMb,
      recReq,
      ultraReq,
      estimatedFps,
      targetRes,
      primaryBottleneck,
      userCpuModel,
      userGpuModel,
    } = params

    const vramFailing = vramMb < recReq.minVramGb * 1024
    const ramFailing = ramGb < recReq.minRamGb
    let limitingFactor: UpgradePathsSummary['limitingFactor'] = 'BALANCED'

    if (ramFailing && gpuTier >= recReq.gpuTier && cpuTier >= recReq.cpuTier) {
      limitingFactor = 'RAM'
    } else if (vramFailing) {
      limitingFactor = 'VRAM'
    } else if (primaryBottleneck === 'CPU' || cpuTier < recReq.cpuTier - 5) {
      limitingFactor = 'CPU'
    } else if (gpuTier < recReq.gpuTier || primaryBottleneck === 'GPU' || estimatedFps < 60) {
      limitingFactor = 'GPU'
    } else if (ramFailing) {
      limitingFactor = 'RAM'
    }

    const tiers: UpgradeTierItem[] = []
    const [allGpus, allCpus] = await Promise.all([
      HardwareGpu.query().orderBy('synthetic_tier', 'asc'),
      HardwareCpu.query().orderBy('synthetic_tier', 'asc'),
    ])

    const tierLabels: Array<'Budget' | 'Sweet Spot' | 'Enthusiast'> = ['Budget', 'Sweet Spot', 'Enthusiast']

    if (limitingFactor === 'CPU') {
      const targets = [
        Math.min(95, Math.max(recReq.cpuTier, cpuTier + 12)),
        Math.min(97, Math.max(recReq.cpuTier + 12, cpuTier + 24)),
        Math.min(99, Math.max(ultraReq.cpuTier, cpuTier + 36)),
      ]
      const picks = this.pickDistinctByTargetTier(allCpus, targets)
      picks.forEach((cpu, idx) => {
        const projectedFps = this.estimateFps(
          cpu.syntheticTier,
          gpuTier,
          recReq.gpuTier,
          recReq.targetFps,
          targetRes
        )
        const gain = Math.max(8, projectedFps - estimatedFps)
        tiers.push({
          tier: tierLabels[idx] || 'Sweet Spot',
          component: 'CPU',
          currentModel: userCpuModel,
          suggestedModel: cpu.model,
          projectedFps,
          estimatedFpsGain: gain,
          priceTier: this.priceBandForCpuTier(cpu.syntheticTier),
          reason: `Removes CPU frame-time bottleneck (${cpu.cores}C/${cpu.threads}T, Tier ${cpu.syntheticTier}).`,
          affiliateUrl:
            cpu.affiliateUrl || `https://amazon.com/s?k=${encodeURIComponent(cpu.model)}&tag=gamerbase-20`,
        })
      })
    } else {
      const minVramTargetMb = Math.max(recReq.minVramGb * 1024, targetRes === '4k' ? 12288 : 8192)
      const targets = [
        Math.min(94, Math.max(recReq.gpuTier, gpuTier + 12)),
        Math.min(97, Math.max(recReq.gpuTier + 15, gpuTier + 24)),
        Math.min(100, Math.max(ultraReq.gpuTier, gpuTier + 38)),
      ]
      const picks = this.pickDistinctByTargetTier(allGpus, targets, minVramTargetMb)
      picks.forEach((gpu, idx) => {
        const projectedFps = this.estimateFps(
          cpuTier,
          gpu.syntheticTier,
          recReq.gpuTier,
          recReq.targetFps,
          targetRes
        )
        const gain = Math.max(12, projectedFps - estimatedFps)
        const vramGb = Math.round(gpu.vramMb / 1024)
        tiers.push({
          tier: tierLabels[idx] || 'Sweet Spot',
          component: 'GPU',
          currentModel: userGpuModel,
          suggestedModel: gpu.model,
          vramGb,
          projectedFps,
          estimatedFpsGain: gain,
          priceTier: this.priceBandForGpuTier(gpu.syntheticTier),
          reason: `${vramGb} GB VRAM eliminates ${vramFailing ? 'VRAM spillover' : 'GPU limits'} at ${targetRes.toUpperCase()}.`,
          affiliateUrl:
            gpu.affiliateUrl || `https://amazon.com/s?k=${encodeURIComponent(gpu.model)}&tag=gamerbase-20`,
        })
      })
    }

    if (ramFailing && tiers.length > 0) {
      tiers[0] = {
        tier: 'Budget',
        component: 'RAM',
        currentModel: `${ramGb} GB RAM`,
        suggestedModel: `${Math.max(16, recReq.minRamGb)}GB DDR5 / DDR4 Gaming Kit`,
        projectedFps: estimatedFps + 10,
        estimatedFpsGain: 10,
        priceTier: '$49 - $89',
        reason: `Cheapest immediate win: meets the ${recReq.minRamGb} GB memory floor to prevent asset-streaming hitches.`,
        affiliateUrl: `https://amazon.com/s?k=${Math.max(16, recReq.minRamGb)}GB+Gaming+RAM+Kit&tag=gamerbase-20`,
      }
    }

    const summaryMap: Record<UpgradePathsSummary['limitingFactor'], string> = {
      RAM: `System memory (${ramGb} GB) is below the ${recReq.minRamGb} GB target — upgrading RAM is the lowest-cost fix.`,
      VRAM: `Your GPU buffer (${(vramMb / 1024).toFixed(0)} GB VRAM) falls short of the ${recReq.minVramGb} GB texture pool target.`,
      CPU: `Your processor limits 1% lows at ${targetRes.toUpperCase()}; upgrading CPU lifts minimum frametimes.`,
      GPU: `Your graphics card is the primary bottleneck at ${targetRes.toUpperCase()}; stepping up GPU tier yields the largest FPS jump.`,
      BALANCED: `Your rig is balanced for ${targetRes.toUpperCase()}; optional GPU tiers below unlock higher refresh rates or 4K headroom.`,
    }

    return {
      limitingFactor,
      summary: summaryMap[limitingFactor],
      tiers,
    }
  }

  /**
   * Evaluates user hardware configuration against a specific game's requirements.
   */
  public static async evaluate(
    game: Game,
    probe: UserHardwareProbe
  ): Promise<CompatibilityVerdict> {
    await game.load('requirements')
    const { minReq, recReq, ultraReq } = this.extractRequirementTiers(game)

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

    const estimatedFps = this.estimateFps(cpuTier, gpuTier, recReq.gpuTier, recReq.targetFps, targetRes)
    const overallScore = Math.min(100, Math.round(((cpuTier + gpuTier) / 2) * (ramGb >= recReq.minRamGb ? 1 : 0.8)))

    const upgradePaths = await this.buildUpgradeTiers({
      cpuTier,
      gpuTier,
      ramGb,
      vramMb,
      minReq,
      recReq,
      ultraReq,
      estimatedFps,
      targetRes,
      primaryBottleneck,
      userCpuModel: userCpu?.model || probe.cpuModel || 'Current CPU',
      userGpuModel: userGpu?.model || probe.gpuModel || 'Current GPU',
    })

    const upgradeRecommendations: CompatibilityVerdict['upgradeRecommendations'] = upgradePaths.tiers
      .slice(0, 2)
      .map((t) => ({
        component: t.component,
        currentModel: t.currentModel,
        suggestedModel: t.suggestedModel,
        estimatedFpsGain: t.estimatedFpsGain,
        priceTier: t.priceTier,
        affiliateUrl: t.affiliateUrl,
      }))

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
      upgradePaths,
    }
  }

  /**
   * Evaluates a user's entire watchlist/backlog and finds the highest-value bottleneck upgrade path.
   */
  public static async evaluateWatchlist(
    games: Game[],
    probe: UserHardwareProbe
  ): Promise<WatchlistAdvisorResult> {
    let userCpu: HardwareCpu | null = null
    if (probe.cpuId) {
      userCpu = await HardwareCpu.find(probe.cpuId)
    } else if (probe.cpuModel) {
      userCpu = await HardwareCpu.query().whereILike('model', `%${probe.cpuModel.trim()}%`).first()
    }

    let userGpu: HardwareGpu | null = null
    if (probe.gpuId) {
      userGpu = await HardwareGpu.find(probe.gpuId)
    } else if (probe.gpuModel) {
      userGpu = await HardwareGpu.query().whereILike('model', `%${probe.gpuModel.trim()}%`).first()
    }

    const cpuTier = userCpu?.syntheticTier ?? (probe.cpuCores ? Math.min(100, probe.cpuCores * 10) : 45)
    const gpuTier = userGpu?.syntheticTier ?? (probe.vramMb ? Math.min(100, Math.round(probe.vramMb / 160)) : 40)
    const ramGb = probe.ramGb || 16
    const vramMb = userGpu?.vramMb || probe.vramMb || 4096
    const targetRes = probe.targetResolution || '1080p'

    const pcGames = games.filter((g) => getGamePlatformInfo(g).isPc)
    const consoleGamesCount = games.length - pcGames.length

    const perGame: WatchlistAdvisorResult['perGame'] = {}
    const bottleneckCounts: Record<'GPU' | 'CPU' | 'RAM' | 'VRAM', number> = {
      GPU: 0,
      CPU: 0,
      RAM: 0,
      VRAM: 0,
    }
    let playableCount = 0
    let smooth60Count = 0
    let unplayableCount = 0

    let heaviestRecReq = {
      tier: 'recommended' as const,
      cpuTier: 60,
      gpuTier: 60,
      minRamGb: 16,
      minVramGb: 8,
      targetFps: 60,
      cpuLabel: 'Intel Core i7-8700K / AMD Ryzen 5 3600',
      gpuLabel: 'NVIDIA RTX 2060 / AMD Radeon RX 5600 XT',
    }
    let heaviestMinReq = {
      tier: 'minimum' as const,
      cpuTier: 35,
      gpuTier: 35,
      minRamGb: 8,
      minVramGb: 4,
      targetFps: 30,
      cpuLabel: 'Intel Core i5-4460',
      gpuLabel: 'NVIDIA GTX 960',
    }
    let heaviestUltraReq = {
      tier: 'ultra' as const,
      cpuTier: 85,
      gpuTier: 85,
      minRamGb: 32,
      minVramGb: 12,
      targetFps: 90,
      cpuLabel: 'Intel Core i7-13700K',
      gpuLabel: 'NVIDIA RTX 4070',
    }
    let fpsSum = 0

    const pcReqs: Array<{
      minReq: ReturnType<typeof HardwareCompatibilityService.extractRequirementTiers>['minReq']
      recReq: ReturnType<typeof HardwareCompatibilityService.extractRequirementTiers>['recReq']
    }> = []

    for (const g of pcGames) {
      const { minReq, recReq, ultraReq } = this.extractRequirementTiers(g)
      pcReqs.push({ minReq, recReq })
      if (recReq.gpuTier > heaviestRecReq.gpuTier) {
        heaviestRecReq = recReq
        heaviestMinReq = minReq
        heaviestUltraReq = ultraReq
      }

      const estimatedFps = this.estimateFps(cpuTier, gpuTier, recReq.gpuTier, recReq.targetFps, targetRes)
      fpsSum += estimatedFps
      const canRunMinimum = cpuTier >= minReq.cpuTier && gpuTier >= minReq.gpuTier && ramGb >= minReq.minRamGb
      const canRunRecommended = cpuTier >= recReq.cpuTier && gpuTier >= recReq.gpuTier && ramGb >= recReq.minRamGb
      const canRunUltra = cpuTier >= ultraReq.cpuTier && gpuTier >= ultraReq.gpuTier && ramGb >= ultraReq.minRamGb
      const canRun60 = estimatedFps >= 60

      if (canRunMinimum) playableCount++
      else unplayableCount++
      if (canRun60) smooth60Count++

      let limitingFactor: 'GPU' | 'CPU' | 'RAM' | 'VRAM' | 'BALANCED' = 'BALANCED'
      if (ramGb < recReq.minRamGb) {
        limitingFactor = 'RAM'
        bottleneckCounts.RAM++
      } else if (vramMb < recReq.minVramGb * 1024) {
        limitingFactor = 'VRAM'
        bottleneckCounts.VRAM++
      } else if (cpuTier < recReq.cpuTier && cpuTier < gpuTier) {
        limitingFactor = 'CPU'
        bottleneckCounts.CPU++
      } else if (!canRun60 || gpuTier < recReq.gpuTier) {
        limitingFactor = 'GPU'
        bottleneckCounts.GPU++
      }

      let tier: CompatibilityVerdict['tier'] = 'UNPLAYABLE'
      if (canRunUltra) tier = 'ULTRA_ENTHUSIAST'
      else if (canRunRecommended) tier = 'RECOMMENDED_OPTIMAL'
      else if (canRunMinimum) tier = 'MINIMUM_PLAYABLE'

      perGame[g.slug] = {
        gameId: g.id,
        slug: g.slug,
        title: g.title,
        estimatedFps,
        canRunMinimum,
        canRunRecommended,
        canRun60,
        tier,
        limitingFactor,
      }
    }

    let primaryBottleneck: WatchlistAdvisorResult['primaryBottleneck'] = 'BALANCED'
    let maxBottleneckCount = 0
    for (const [k, count] of Object.entries(bottleneckCounts) as Array<['GPU' | 'CPU' | 'RAM' | 'VRAM', number]>) {
      if (count > maxBottleneckCount) {
        maxBottleneckCount = count
        primaryBottleneck = k
      }
    }

    const avgFps = pcGames.length > 0 ? Math.round(fpsSum / pcGames.length) : 60
    const upgradeSummary = await this.buildUpgradeTiers({
      cpuTier,
      gpuTier,
      ramGb,
      vramMb,
      minReq: heaviestMinReq,
      recReq: heaviestRecReq,
      ultraReq: heaviestUltraReq,
      estimatedFps: avgFps,
      targetRes,
      primaryBottleneck: primaryBottleneck === 'CPU' ? 'CPU' : primaryBottleneck === 'GPU' || primaryBottleneck === 'VRAM' ? 'GPU' : 'BALANCED',
      userCpuModel: userCpu?.model || probe.cpuModel || 'Current CPU',
      userGpuModel: userGpu?.model || probe.gpuModel || 'Current GPU',
    })

    // Compute how many additional watchlist games reach 60+ FPS with each tier
    const allGpus = await HardwareGpu.query()
    const allCpus = await HardwareCpu.query()
    const enrichedTiers = upgradeSummary.tiers.map((tier) => {
      if (pcReqs.length === 0) return { ...tier, gamesUnlockedCount: 0 }
      let nextCpuTier = cpuTier
      let nextGpuTier = gpuTier
      let nextRamGb = ramGb

      if (tier.component === 'GPU') {
        const gMatch = allGpus.find((g) => g.model === tier.suggestedModel)
        if (gMatch) nextGpuTier = gMatch.syntheticTier
      } else if (tier.component === 'CPU') {
        const cMatch = allCpus.find((c) => c.model === tier.suggestedModel)
        if (cMatch) nextCpuTier = cMatch.syntheticTier
      } else if (tier.component === 'RAM') {
        nextRamGb = Math.max(32, ramGb)
      }

      let newSmooth = 0
      for (const { recReq, minReq } of pcReqs) {
        const proj = this.estimateFps(nextCpuTier, nextGpuTier, recReq.gpuTier, recReq.targetFps, targetRes)
        const ramBoost = nextRamGb >= minReq.minRamGb ? 1 : 0
        if (proj >= 60 && ramBoost) newSmooth++
      }

      return {
        ...tier,
        gamesUnlockedCount: Math.max(0, newSmooth - smooth60Count),
      }
    })

    return {
      pcGamesCount: pcGames.length,
      consoleGamesCount,
      playableCount,
      smooth60Count,
      unplayableCount,
      primaryBottleneck,
      perGame,
      upgradeTiers: enrichedTiers,
    }
  }
}
