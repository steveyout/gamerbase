'use client'

import { useState, useEffect, useCallback } from 'react'
import { api } from 'src/utils/api'

export interface HardwareProbeState {
  isProbing: boolean
  isManualOverride: boolean
  detectedRawGpu: string | null
  detectedVendor: string | null
  cpuCores: number
  ramGb: number
  selectedCpuId?: number
  selectedCpuModel?: string
  selectedGpuId?: number
  selectedGpuModel?: string
  targetResolution: '1080p' | '1440p' | '4k'
  gpuTier?: number
  cpuTier?: number
  overallRigScore?: number
  estimatedVramGb?: number
  gamingTier?: string
  gamingTierBadge?: 'ULTRA_4K' | 'HIGH_REFRESH_1440P' | 'MAINSTREAM_1080P' | 'ESPORTS_1080P' | 'ENTRY'
  refreshRateHz?: number
  isHdr?: boolean
  isDiscrete?: boolean
  probeMethod?: 'WebGPU' | 'WebGL 2 High-Performance' | 'WebGL 1' | 'Custom Rig'
  features?: {
    rayTracing: boolean
    dlss: boolean
    dlssFrameGen: boolean
    fsr: boolean
    fsrFrameGen: boolean
    directStorageReady: boolean
    isDiscreteGpu: boolean
  }
}

const STORAGE_KEY = 'gamerbase_hardware_probe_v2'

/**
 * Rapid client display refresh rate probe via requestAnimationFrame
 */
function probeDisplayRefreshRate(): Promise<number> {
  if (typeof window === 'undefined') return Promise.resolve(60)

  return new Promise((resolve) => {
    let frameCount = 0
    let startTimestamp = 0

    const step = (now: number) => {
      if (frameCount === 0) {
        startTimestamp = now
        frameCount++
        requestAnimationFrame(step)
        return
      }

      frameCount++
      if (frameCount < 25) {
        requestAnimationFrame(step)
      } else {
        const elapsedMs = now - startTimestamp
        const calculatedHz = Math.round((frameCount * 1000) / elapsedMs)

        // Snap to nearest gaming standard frequency
        if (calculatedHz >= 300) resolve(360)
        else if (calculatedHz >= 210) resolve(240)
        else if (calculatedHz >= 155) resolve(165)
        else if (calculatedHz >= 135) resolve(144)
        else if (calculatedHz >= 110) resolve(120)
        else if (calculatedHz >= 70) resolve(75)
        else resolve(60)
      }
    }

    requestAnimationFrame(step)
    setTimeout(() => resolve(60), 500)
  })
}

export function useHardwareProbe() {
  const [hardware, setHardware] = useState<HardwareProbeState>({
    isProbing: true,
    isManualOverride: false,
    detectedRawGpu: null,
    detectedVendor: null,
    cpuCores: 8,
    ramGb: 16,
    targetResolution: '1080p',
    refreshRateHz: 60,
  })

  // Deep Diagnostic Hardware Probe
  const detectHardware = useCallback(async () => {
    if (typeof window === 'undefined') return

    // 1. Check local storage cache
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.selectedGpuModel) {
          setHardware({ ...parsed, isProbing: false })
          return
        }
      } catch {
        // proceed to live diagnostic probe
      }
    }

    let detectedGpu = 'Unknown GPU'
    let detectedVendor = 'Unknown Vendor'
    let webGpuInfo: any = null
    let probeMethod: HardwareProbeState['probeMethod'] = 'WebGL 1'
    let maxTextureSize = 8192

    // 2. High-Fidelity WebGPU Probe (Modern Chromium & Safari Tech Preview)
    if (typeof navigator !== 'undefined' && 'gpu' in navigator && (navigator as any).gpu?.requestAdapter) {
      try {
        const adapter = await (navigator as any).gpu.requestAdapter({
          powerPreference: 'high-performance',
        })
        if (adapter) {
          probeMethod = 'WebGPU'
          const info = (await adapter.requestAdapterInfo?.()) || adapter.info
          if (info) {
            webGpuInfo = {
              vendor: info.vendor || '',
              architecture: info.architecture || '',
              device: info.device || '',
              description: info.description || '',
            }
            if (info.description) detectedGpu = info.description
            if (info.vendor) detectedVendor = info.vendor
          }
        }
      } catch (e) {
        console.warn('[HardwareProbe] WebGPU probe fallback:', e)
      }
    }

    // 3. WebGL 2 / WebGL with High-Performance Power Preference
    try {
      const canvas = document.createElement('canvas')
      const gl =
        canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
        canvas.getContext('webgl', { powerPreference: 'high-performance' }) ||
        (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)

      if (gl) {
        if (!webGpuInfo) probeMethod = 'WebGL 2 High-Performance'
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        if (debugInfo) {
          const unmaskedRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
          const unmaskedVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
          if (unmaskedRenderer && detectedGpu === 'Unknown GPU') detectedGpu = unmaskedRenderer
          if (unmaskedVendor && detectedVendor === 'Unknown Vendor') detectedVendor = unmaskedVendor
        }
        maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 8192
      }
    } catch (e) {
      console.warn('[HardwareProbe] WebGL probe fallback:', e)
    }

    // 4. Concurrency, Memory, and Display Diagnostics
    const cpuCores = navigator.hardwareConcurrency || 8
    // @ts-ignore
    const ramGb = navigator.deviceMemory || 16
    const refreshRateHz = await probeDisplayRefreshRate()
    const isHdr = Boolean(window.matchMedia && window.matchMedia('(dynamic-range: high)').matches)

    let isLaptop = false
    if (typeof navigator !== 'undefined' && (navigator as any).getBattery) {
      try {
        const battery = await (navigator as any).getBattery()
        if (battery) isLaptop = true
      } catch {}
    }

    // Default target resolution
    let targetResolution: '1080p' | '1440p' | '4k' = '1080p'
    if (window.screen.width >= 3840) targetResolution = '4k'
    else if (window.screen.width >= 2560) targetResolution = '1440p'

    let matchedGpuModel = ''
    let matchedGpuId: number | undefined
    let matchedCpuModel = `${cpuCores}-Core Processor`
    let matchedCpuId: number | undefined
    let verdictData: any = null

    try {
      // Query backend neural matcher
      const res = await api.post('/hardware/probe-match', {
        renderer: detectedGpu,
        vendor: detectedVendor,
        webGpuInfo,
        maxTextureSize,
        cpuCores,
        ramGb,
        refreshRateHz,
        isHdr,
        isLaptop,
      })

      if (res.data?.matchedGpu) {
        matchedGpuModel = res.data.matchedGpu.model
        matchedGpuId = res.data.matchedGpu.id
      } else {
        matchedGpuModel = res.data?.cleanedName || detectedGpu
      }

      if (res.data?.matchedCpu) {
        matchedCpuModel = res.data.matchedCpu.model
        matchedCpuId = res.data.matchedCpu.id
      }

      verdictData = res.data?.verdict
      if (verdictData?.recommendedResolution) {
        targetResolution = verdictData.recommendedResolution
      }
    } catch {
      matchedGpuModel = detectedGpu
    }

    const state: HardwareProbeState = {
      isProbing: false,
      isManualOverride: false,
      detectedRawGpu: detectedGpu,
      detectedVendor,
      cpuCores,
      ramGb,
      selectedGpuId: matchedGpuId,
      selectedGpuModel: matchedGpuModel,
      selectedCpuId: matchedCpuId,
      selectedCpuModel: matchedCpuModel,
      targetResolution,
      gpuTier: verdictData?.gpuTier,
      cpuTier: verdictData?.cpuTier,
      overallRigScore: verdictData?.overallRigScore,
      estimatedVramGb: verdictData?.estimatedVramGb,
      gamingTier: verdictData?.gamingTier,
      gamingTierBadge: verdictData?.gamingTierBadge,
      refreshRateHz,
      isHdr,
      isDiscrete: verdictData?.features?.isDiscreteGpu ?? true,
      probeMethod,
      features: verdictData?.features,
    }

    setHardware(state)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [])

  useEffect(() => {
    detectHardware()
  }, [detectHardware])

  // Update hardware specs manually
  const updateHardware = (updates: Partial<HardwareProbeState>) => {
    setHardware((prev) => {
      const next: HardwareProbeState = {
        ...prev,
        ...updates,
        isManualOverride: true,
        isProbing: false,
        probeMethod: 'Custom Rig',
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  // Reset to auto-detected hardware and run fresh diagnostic
  const resetToAutoDetect = () => {
    localStorage.removeItem(STORAGE_KEY)
    setHardware((prev) => ({ ...prev, isProbing: true }))
    detectHardware()
  }

  return {
    hardware,
    updateHardware,
    resetToAutoDetect,
    isProbing: hardware.isProbing,
  }
}
