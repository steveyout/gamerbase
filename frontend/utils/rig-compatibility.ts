import { getGamePlatformInfo } from './game-platform'

export interface RigCompatibilityEstimate {
  estimatedFps: number
  canRunMinimum: boolean
  canRunRecommended: boolean
  canRun60: boolean
  tier: 'ULTRA_ENTHUSIAST' | 'RECOMMENDED_OPTIMAL' | 'MINIMUM_PLAYABLE' | 'UNPLAYABLE'
  vramWarning: string | null
  bottleneck: 'CPU' | 'GPU' | 'RAM' | 'VRAM' | 'BALANCED'
  badgeLabel: string
  badgeColor: 'success' | 'primary' | 'warning' | 'error'
}

export function inferFallbackGpuTier(gpuModel?: string | null): number {
  const s = (gpuModel || '').toLowerCase()
  if (!s) return 55
  if (/4090|5090/.test(s)) return 98
  if (/4080|5080|7900\s*xtx/.test(s)) return 91
  if (/4070\s*ti|7900\s*xt|5070\s*ti/.test(s)) return 86
  if (/4070|7800\s*xt|3080\s*ti|3090/.test(s)) return 79
  if (/3080|6800\s*xt|7700\s*xt/.test(s)) return 74
  if (/4060\s*ti|3070|6750\s*xt|6700\s*xt|b580/.test(s)) return 66
  if (/4060|3060\s*ti|7600|a770|2080/.test(s)) return 59
  if (/3060|6600\s*xt|6650\s*xt|2070|1080\s*ti/.test(s)) return 52
  if (/3050|6600|2060|1660|1070/.test(s)) return 44
  if (/1650|1060|1050|rx\s*580|uhd|iris|radeon\(tm\)\s*graphics/i.test(s)) return 32
  return 55
}

export function inferFallbackVramGb(gpuModel?: string | null, storedVramGb?: number): number {
  if (storedVramGb && storedVramGb > 0) return storedVramGb
  const s = (gpuModel || '').toLowerCase()
  if (/4090|7900\s*xtx|3090/.test(s)) return 24
  if (/7900\s*xt/.test(s)) return 20
  if (/4080|4070\s*ti\s*super|7800\s*xt|6800|a770\s*16/.test(s)) return 16
  if (/4070|3060(?!\s*ti)|7700|6700|b580/.test(s)) return 12
  if (/4060|3070|3080|3060\s*ti|7600|6600|2070|2080|1080/.test(s)) return 8
  if (/1660|2060|1060/.test(s)) return 6
  return 8
}

export function estimateGameForRig(
  game: any,
  hardware: {
    isProbing?: boolean
    selectedGpuModel?: string
    selectedCpuModel?: string
    gpuTier?: number
    cpuTier?: number
    cpuCores?: number
    ramGb?: number
    estimatedVramGb?: number
    targetResolution?: '1080p' | '1440p' | '4k' | string
  } | null | undefined
): RigCompatibilityEstimate | null {
  if (!game || !hardware || hardware.isProbing) return null
  if (!hardware.selectedGpuModel && !hardware.gpuTier) return null

  const platformInfo = getGamePlatformInfo(game)
  if (!platformInfo.isPc) return null

  const reqs = Array.isArray(game.requirements) ? game.requirements : []
  const minRaw = reqs.find((r: any) => r.tier === 'minimum') || reqs[0]
  const recRaw = reqs.find((r: any) => r.tier === 'recommended') || (reqs.length > 1 ? reqs[1] : minRaw)
  const ultraRaw = reqs.find((r: any) => r.tier === 'ultra') || (reqs.length > 2 ? reqs[2] : recRaw)

  const minCpuTier = Number(minRaw?.cpuTier ?? 35)
  const minGpuTier = Number(minRaw?.gpuTier ?? 35)
  const minRamGb = Number(minRaw?.minRamGb ?? 8)

  const recCpuTier = Number(recRaw?.cpuTier ?? 60)
  const recGpuTier = Number(recRaw?.gpuTier ?? 60)
  const recRamGb = Number(recRaw?.minRamGb ?? 16)
  const recVramGb = Number(recRaw?.minVramGb ?? 6)
  const recTargetFps = Number(recRaw?.targetFps ?? 60)

  const ultraCpuTier = Number(ultraRaw?.cpuTier ?? 85)
  const ultraGpuTier = Number(ultraRaw?.gpuTier ?? 85)
  const ultraRamGb = Number(ultraRaw?.minRamGb ?? 32)

  const gpuTier = Number(hardware.gpuTier ?? inferFallbackGpuTier(hardware.selectedGpuModel))
  const cpuTier = Number(hardware.cpuTier ?? Math.min(100, (hardware.cpuCores || 8) * 9))
  const ramGb = Number(hardware.ramGb || 16)
  const vramGb = inferFallbackVramGb(hardware.selectedGpuModel, hardware.estimatedVramGb)
  const targetRes = String(hardware.targetResolution || '1080p').toLowerCase()

  const weights =
    targetRes === '4k'
      ? { cpu: 0.15, gpu: 0.85 }
      : targetRes === '1440p'
        ? { cpu: 0.3, gpu: 0.7 }
        : { cpu: 0.45, gpu: 0.55 }
  const resolutionScale = targetRes === '4k' ? 0.48 : targetRes === '1440p' ? 0.72 : 1.0
  const compositePower = (cpuTier * weights.cpu + gpuTier * weights.gpu) / Math.max(1, recGpuTier)
  const estimatedFps = Math.max(12, Math.round(recTargetFps * compositePower * resolutionScale))

  const canRunMinimum = cpuTier >= minCpuTier && gpuTier >= minGpuTier && ramGb >= minRamGb
  const canRunRecommended = cpuTier >= recCpuTier && gpuTier >= recGpuTier && ramGb >= recRamGb
  const canRunUltra = cpuTier >= ultraCpuTier && gpuTier >= ultraGpuTier && ramGb >= ultraRamGb
  const canRun60 = estimatedFps >= 60

  let tier: RigCompatibilityEstimate['tier'] = 'UNPLAYABLE'
  if (canRunUltra) tier = 'ULTRA_ENTHUSIAST'
  else if (canRunRecommended) tier = 'RECOMMENDED_OPTIMAL'
  else if (canRunMinimum) tier = 'MINIMUM_PLAYABLE'

  const vramIdx = game.intel?.vramIndex
  const expectedVramGb =
    targetRes === '4k' && vramIdx?.vram4kMb
      ? Number((vramIdx.vram4kMb / 1024).toFixed(1))
      : targetRes === '1440p' && vramIdx?.vram1440pMb
        ? Number((vramIdx.vram1440pMb / 1024).toFixed(1))
        : targetRes === '1080p' && vramIdx?.vram1080pMb
          ? Number((vramIdx.vram1080pMb / 1024).toFixed(1))
          : recVramGb

  const vramWarning =
    vramGb < expectedVramGb
      ? `VRAM Bottleneck: ${vramGb}GB vs ${expectedVramGb}GB`
      : null

  let bottleneck: RigCompatibilityEstimate['bottleneck'] = 'BALANCED'
  if (ramGb < recRamGb) bottleneck = 'RAM'
  else if (vramWarning) bottleneck = 'VRAM'
  else if (cpuTier < gpuTier - 12 && cpuTier < recCpuTier) bottleneck = 'CPU'
  else if (gpuTier < recGpuTier || !canRun60) bottleneck = 'GPU'

  const resUpper = targetRes.toUpperCase()
  const badgeColor: RigCompatibilityEstimate['badgeColor'] =
    estimatedFps >= 60 && !vramWarning
      ? 'success'
      : canRunMinimum
        ? vramWarning
          ? 'warning'
          : 'primary'
        : 'error'

  const badgeLabel = vramWarning
    ? `~${estimatedFps} FPS • VRAM Limit`
    : `~${estimatedFps} FPS @ ${resUpper}`

  return {
    estimatedFps,
    canRunMinimum,
    canRunRecommended,
    canRun60,
    tier,
    vramWarning,
    bottleneck,
    badgeLabel,
    badgeColor,
  }
}
