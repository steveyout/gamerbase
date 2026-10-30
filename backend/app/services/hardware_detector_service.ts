import HardwareGpu from '#models/hardware_gpu'
import HardwareCpu from '#models/hardware_cpu'

export interface EnhancedProbeInput {
  renderer?: string
  vendor?: string
  webGpuInfo?: {
    architecture?: string
    description?: string
    device?: string
    vendor?: string
  }
  maxTextureSize?: number
  cpuCores?: number
  ramGb?: number
  refreshRateHz?: number
  isHdr?: boolean
  isLaptop?: boolean
}

export interface EnhancedHardwareVerdict {
  detectedRawGpu: string
  cleanedGpuName: string
  matchedGpu: HardwareGpu | null
  matchedCpu: HardwareCpu | null
  gpuTier: number
  cpuTier: number
  overallRigScore: number
  estimatedVramGb: number
  gamingTier: string
  gamingTierBadge: 'ULTRA_4K' | 'HIGH_REFRESH_1440P' | 'MAINSTREAM_1080P' | 'ESPORTS_1080P' | 'ENTRY'
  features: {
    rayTracing: boolean
    dlss: boolean
    dlssFrameGen: boolean
    fsr: boolean
    fsrFrameGen: boolean
    directStorageReady: boolean
    isDiscreteGpu: boolean
  }
  recommendedResolution: '1080p' | '1440p' | '4k'
  displayTelemetry: {
    refreshRateHz: number
    isHdr: boolean
    isHighRefreshRate: boolean
  }
}

export class HardwareDetectorService {
  /**
   * Advanced multi-stage GPU string normalization
   */
  public static cleanGpuString(rawRenderer: string, _rawVendor: string = ''): string {
    if (!rawRenderer || rawRenderer === 'Unknown GPU') {
      return _rawVendor ? `${_rawVendor} Graphics` : 'Unknown GPU'
    }

    let str = rawRenderer.trim()

    // 1. Handle ANGLE wrapper: ANGLE (Vendor, Detailed Model Direct3D..., ...)
    if (/^ANGLE\s*\(/i.test(str)) {
      // Extract contents inside outermost parentheses
      const inner = str.replace(/^ANGLE\s*\(/i, '').replace(/\)\s*$/, '')
      const parts = inner.split(',').map((p) => p.trim())
      // The second part or the longest part usually contains the actual GPU model
      if (parts.length > 1) {
        // Find part with keywords like RTX, GTX, GeForce, Radeon, Arc, Iris, GeForce
        const gpuPart = parts.find((p) =>
          /(?:RTX|GTX|GeForce|Radeon|Arc|Iris|M1|M2|M3|M4)/i.test(p)
        )
        str = gpuPart || parts[1] || parts[0]
      } else {
        str = parts[0]
      }
    }

    // 2. Remove common driver API noise
    str = str
      .replace(/Direct3D\d+.*?$/i, '')
      .replace(/OpenGL.*?$/i, '')
      .replace(/Vulkan.*?$/i, '')
      .replace(/vs_\d+_\d+.*?$/i, '')
      .replace(/ps_\d+_\d+.*?$/i, '')
      .replace(/D3D\d+.*?$/i, '')
      .replace(/\/PCIe\/SSE2/i, '')
      .replace(/\(RADV.*?\)/i, '')
      .replace(/\(TM\)/gi, '')
      .replace(/\(R\)/gi, '')
      .replace(/\(0x[0-9a-fA-F]+\)/gi, '') // Strip hex device IDs like (0x000024A0)
      .replace(/,\s*.*$/, '') // Strip trailing comma clauses
      .trim()

    // 3. Normalize vendor prefix duplicates (e.g. "NVIDIA, NVIDIA GeForce RTX 3080")
    str = str.replace(/^(?:NVIDIA|AMD|Intel|Apple)\s+(?:NVIDIA|AMD|Intel|Apple)\s+/i, (match) => {
      return match.split(/\s+/)[0] + ' '
    })

    return str.trim()
  }

  /**
   * Resolve GPU against database or calculate synthetic fallback
   */
  public static async resolveGpu(
    rawRenderer: string,
    rawVendor: string = '',
    webGpuInfo?: EnhancedProbeInput['webGpuInfo']
  ): Promise<{ matchedGpu: HardwareGpu | null; cleanedName: string; isDiscrete: boolean }> {
    // If WebGPU provided high-fidelity adapter description, prefer it
    const candidateStr = webGpuInfo?.description || rawRenderer
    const cleaned = this.cleanGpuString(candidateStr, rawVendor)

    // Check if integrated
    const isDiscrete = !/(?:Intel.*UHD|Iris|Radeon.*Graphics|Vega\s+\d+|Microsoft Basic Render|Apple M\d+$)/i.test(
      cleaned
    )

    // 1. Exact match attempt
    let matched = await HardwareGpu.query().whereILike('model', cleaned).first()

    // 2. Substring match attempt
    if (!matched) {
      matched = await HardwareGpu.query()
        .whereILike('model', `%${cleaned}%`)
        .orderBy('synthetic_tier', 'desc')
        .first()
    }

    // 3. Multi-token boundary search (e.g. "4070" + "SUPER")
    if (!matched) {
      const tokens = cleaned
        .split(/[\s-]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && !['gpu', 'graphics', 'edition'].includes(t.toLowerCase()))

      const query = HardwareGpu.query()
      for (const token of tokens) {
        query.whereILike('model', `%${token}%`)
      }
      matched = await query.orderBy('synthetic_tier', 'desc').first()
    }

    // 4. Fallback search by key GPU identifier (e.g. "4090", "4080", "4070", "7900", "7800", "A770")
    if (!matched) {
      const modelNumMatch = cleaned.match(/\b(4090|4080|4070|4060|3090|3080|3070|3060|2080|2070|2060|1660|1650|1080|1060|7900|7800|7700|7600|6950|6800|6700|6600|A770|A750|A580|M3|M2|M1)\b/i)
      if (modelNumMatch) {
        const num = modelNumMatch[1]
        const isSuper = /SUPER/i.test(cleaned)
        const isTi = /\bTi\b/i.test(cleaned)
        const isXt = /\bXT\b/i.test(cleaned)
        const isXtx = /\bXTX\b/i.test(cleaned)
        const isLaptop = /Laptop|Mobile/i.test(cleaned)

        let q = HardwareGpu.query().whereILike('model', `%${num}%`)
        if (isSuper) q = q.whereILike('model', '%SUPER%')
        if (isTi) q = q.whereILike('model', '%Ti%')
        if (isXtx) q = q.whereILike('model', '%XTX%')
        else if (isXt) q = q.whereILike('model', '%XT%')
        if (isLaptop) q = q.whereILike('model', '%Laptop%')

        matched = await q.first()
      }
    }

    return {
      matchedGpu: matched,
      cleanedName: matched?.model || cleaned,
      isDiscrete,
    }
  }

  /**
   * Match CPU concurrency & specs to database CPU models
   */
  public static async resolveCpu(
    cpuCores: number = 8,
    rawCpuString?: string
  ): Promise<HardwareCpu | null> {
    if (rawCpuString) {
      const match = await HardwareCpu.query()
        .whereILike('model', `%${rawCpuString.trim()}%`)
        .first()
      if (match) return match
    }

    // Match based on logical thread count
    if (cpuCores >= 32) {
      return (
        (await HardwareCpu.query().where('threads', '>=', 32).orderBy('synthetic_tier', 'desc').first()) ||
        null
      )
    } else if (cpuCores >= 24) {
      return (
        (await HardwareCpu.query().where('threads', 28).first()) ||
        (await HardwareCpu.query().where('threads', 24).first()) ||
        null
      )
    } else if (cpuCores >= 16) {
      return (
        (await HardwareCpu.query().where('threads', 16).orderBy('synthetic_tier', 'desc').first()) ||
        null
      )
    } else if (cpuCores >= 12) {
      return (
        (await HardwareCpu.query().where('threads', 12).orderBy('synthetic_tier', 'desc').first()) ||
        null
      )
    }

    return (
      (await HardwareCpu.query().where('threads', '<=', 12).orderBy('synthetic_tier', 'desc').first()) ||
      null
    )
  }

  /**
   * Synthesize complete Gaming Verdict and Display Telemetry
   */
  public static evaluateRig(
    input: EnhancedProbeInput,
    gpu: HardwareGpu | null,
    cpu: HardwareCpu | null,
    cleanedGpuName: string
  ): EnhancedHardwareVerdict {
    const gpuTier = gpu?.syntheticTier ?? (input.maxTextureSize && input.maxTextureSize >= 16384 ? 70 : 45)
    const cpuTier = cpu?.syntheticTier ?? Math.min(100, (input.cpuCores || 8) * 8)
    const overallScore = Math.round(gpuTier * 0.7 + cpuTier * 0.3)

    const estimatedVramGb = gpu ? Math.round(gpu.vramMb / 1024) : input.maxTextureSize && input.maxTextureSize >= 16384 ? 8 : 4
    const isDiscrete = !/(?:Intel.*UHD|Iris|Radeon.*Graphics|Vega\s+\d+|Microsoft Basic Render)/i.test(cleanedGpuName)

    // Feature capability derivation
    const isRtx = /RTX/i.test(cleanedGpuName)
    const isRtx40 = /RTX\s*40/i.test(cleanedGpuName)
    const isRadeonRx = /Radeon\s*RX\s*[67]/i.test(cleanedGpuName)
    const isArc = /Arc/i.test(cleanedGpuName)

    const rayTracing = isRtx || isRadeonRx || isArc || gpuTier >= 60
    const dlss = isRtx
    const dlssFrameGen = isRtx40
    const fsr = true
    const fsrFrameGen = isRtx || isRadeonRx || gpuTier >= 55
    const directStorageReady = gpuTier >= 40

    // Gaming Tier Classification
    let gamingTier = 'Mainstream 1080p Gaming'
    let gamingTierBadge: EnhancedHardwareVerdict['gamingTierBadge'] = 'MAINSTREAM_1080P'
    let recommendedResolution: '1080p' | '1440p' | '4k' = '1080p'

    if (overallScore >= 90) {
      gamingTier = 'Tier S+: Enthusiast 4K Ultra (Path Tracing Ready)'
      gamingTierBadge = 'ULTRA_4K'
      recommendedResolution = '4k'
    } else if (overallScore >= 75) {
      gamingTier = 'Tier A+: High-Refresh 1440p (Optimal Ray Tracing)'
      gamingTierBadge = 'HIGH_REFRESH_1440P'
      recommendedResolution = '1440p'
    } else if (overallScore >= 55) {
      gamingTier = 'Tier B+: Esports 144Hz & 1080p Ultra'
      gamingTierBadge = 'ESPORTS_1080P'
      recommendedResolution = '1080p'
    } else if (overallScore >= 35) {
      gamingTier = 'Tier C: 1080p Medium / High 60 FPS'
      gamingTierBadge = 'MAINSTREAM_1080P'
      recommendedResolution = '1080p'
    } else {
      gamingTier = 'Tier D: Casual & Low Settings 30-60 FPS'
      gamingTierBadge = 'ENTRY'
      recommendedResolution = '1080p'
    }

    const refreshRate = input.refreshRateHz || 60
    const isHighRefreshRate = refreshRate >= 120

    return {
      detectedRawGpu: input.renderer || 'Unknown GPU',
      cleanedGpuName,
      matchedGpu: gpu,
      matchedCpu: cpu,
      gpuTier,
      cpuTier,
      overallRigScore: overallScore,
      estimatedVramGb,
      gamingTier,
      gamingTierBadge,
      features: {
        rayTracing,
        dlss,
        dlssFrameGen,
        fsr,
        fsrFrameGen,
        directStorageReady,
        isDiscreteGpu: isDiscrete,
      },
      recommendedResolution,
      displayTelemetry: {
        refreshRateHz: refreshRate,
        isHdr: Boolean(input.isHdr),
        isHighRefreshRate,
      },
    }
  }
}
