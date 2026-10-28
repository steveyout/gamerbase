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
}

const STORAGE_KEY = 'gamerbase_hardware_probe_v1'

export function useHardwareProbe() {
  const [hardware, setHardware] = useState<HardwareProbeState>({
    isProbing: true,
    isManualOverride: false,
    detectedRawGpu: null,
    detectedVendor: null,
    cpuCores: 8,
    ramGb: 16,
    targetResolution: '1080p',
  })

  // Detect Hardware from WebGL and Navigator
  const detectHardware = useCallback(async () => {
    if (typeof window === 'undefined') return

    // 1. Check local storage cache
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setHardware({ ...parsed, isProbing: false })
        return
      } catch {
        // proceed to probe
      }
    }

    let detectedGpu = 'Unknown GPU'
    let detectedVendor = 'Unknown Vendor'

    try {
      const canvas = document.createElement('canvas')
      const gl =
        canvas.getContext('webgl') ||
        (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)

      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        if (debugInfo) {
          detectedGpu = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || detectedGpu
          detectedVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || detectedVendor
        }
      }
    } catch (e) {
      console.warn('WebGL hardware probe unavailable:', e)
    }

    // 2. Query hardware concurrency and device memory
    const cpuCores = navigator.hardwareConcurrency || 8
    // @ts-ignore: deviceMemory is non-standard but supported in modern Chromium
    const ramGb = navigator.deviceMemory || 16

    // Default target resolution based on screen width
    let targetResolution: '1080p' | '1440p' | '4k' = '1080p'
    if (window.screen.width >= 3840) targetResolution = '4k'
    else if (window.screen.width >= 2560) targetResolution = '1440p'

    let matchedGpuModel = ''
    let matchedGpuId: number | undefined

    try {
      // Query backend to resolve the WebGL string to the closest known GPU
      const res = await api.post('/hardware/probe-match', {
        renderer: detectedGpu,
        vendor: detectedVendor,
      })

      if (res.data?.matchedGpu) {
        matchedGpuModel = res.data.matchedGpu.model
        matchedGpuId = res.data.matchedGpu.id
      } else {
        matchedGpuModel = res.data?.cleanedName || detectedGpu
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
      selectedCpuModel: `${cpuCores}-Core Processor`,
      targetResolution,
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
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  // Reset to auto-detected hardware
  const resetToAutoDetect = () => {
    localStorage.removeItem(STORAGE_KEY)
    detectHardware()
  }

  return {
    hardware,
    updateHardware,
    resetToAutoDetect,
    isProbing: hardware.isProbing,
  }
}
