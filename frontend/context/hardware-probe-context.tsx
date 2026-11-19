'use client'

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react'
import { api } from 'src/utils/api'
import { useAuthContext } from 'src/auth/hooks'
import { inferFallbackGpuTier, inferFallbackVramGb } from 'src/utils/rig-compatibility'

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
  probeMethod?: 'WebGPU' | 'WebGL 2 High-Performance' | 'WebGL 1' | 'Custom Rig' | 'Saved Rig'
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

export interface HardwareProbeContextValue {
  hardware: HardwareProbeState
  updateHardware: (updates: Partial<HardwareProbeState>) => void
  resetToAutoDetect: () => void
  isProbing: boolean
  rigModalOpen: boolean
  openRigModal: () => void
  closeRigModal: () => void
}

const STORAGE_KEY = 'gamerbase_hardware_probe_v2'

const DEFAULT_STATE: HardwareProbeState = {
  isProbing: true,
  isManualOverride: false,
  detectedRawGpu: null,
  detectedVendor: null,
  cpuCores: 8,
  ramGb: 16,
  targetResolution: '1080p',
  refreshRateHz: 60,
}

const HardwareProbeContext = createContext<HardwareProbeContextValue | null>(null)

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
        const calculatedHz = Math.round((frameCount * 1000) / Math.max(elapsedMs, 1))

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

export function HardwareProbeProvider({ children }: { children: ReactNode }) {
  const { user, authenticated } = useAuthContext() as { user: any; authenticated: boolean }
  const [hardware, setHardware] = useState<HardwareProbeState>(DEFAULT_STATE)
  const [rigModalOpen, setRigModalOpen] = useState(false)

  const detectHardware = useCallback(async (forceReset = false) => {
    if (typeof window === 'undefined') return

    if (!forceReset) {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          if (parsed.selectedGpuModel) {
            setHardware({ ...parsed, isProbing: false })
            return
          }
        } catch {
          // continue to probe
        }
      }
    }

    let detectedGpu = 'Unknown GPU'
    let detectedVendor = 'Unknown Vendor'
    let webGpuInfo: any = null
    let probeMethod: HardwareProbeState['probeMethod'] = 'WebGL 1'
    let maxTextureSize = 8192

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

    let targetResolution: '1080p' | '1440p' | '4k' = '1080p'
    if (window.screen.width >= 3840) targetResolution = '4k'
    else if (window.screen.width >= 2560) targetResolution = '1440p'

    let matchedGpuModel = ''
    let matchedGpuId: number | undefined
    let matchedCpuModel = `${cpuCores}-Core Processor`
    let matchedCpuId: number | undefined
    let verdictData: any = null

    try {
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
      gpuTier: verdictData?.gpuTier ?? inferFallbackGpuTier(matchedGpuModel),
      cpuTier: verdictData?.cpuTier ?? Math.min(100, cpuCores * 9),
      overallRigScore: verdictData?.overallRigScore,
      estimatedVramGb: verdictData?.estimatedVramGb ?? inferFallbackVramGb(matchedGpuModel),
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
    detectHardware(false)
  }, [detectHardware])

  // Sync saved DB rig profile if user logs in and hasn't customized locally
  useEffect(() => {
    if (!authenticated || !user?.hardwareProfile?.gpuModel) return
    const saved = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (parsed.isManualOverride) return
      } catch {}
    }

    const hp = user.hardwareProfile
    setHardware((prev) => {
      const merged: HardwareProbeState = {
        ...prev,
        isProbing: false,
        selectedGpuModel: hp.gpuModel || prev.selectedGpuModel,
        selectedGpuId: hp.gpuId ?? prev.selectedGpuId,
        selectedCpuModel: hp.cpuModel || prev.selectedCpuModel,
        selectedCpuId: hp.cpuId ?? prev.selectedCpuId,
        ramGb: Number(hp.ramGb || prev.ramGb || 16),
        targetResolution: (['1080p', '1440p', '4k'].includes(String(hp.resolutionTarget || '').toLowerCase())
          ? String(hp.resolutionTarget).toLowerCase()
          : prev.targetResolution) as '1080p' | '1440p' | '4k',
        gpuTier: inferFallbackGpuTier(hp.gpuModel || prev.selectedGpuModel),
        estimatedVramGb: inferFallbackVramGb(hp.gpuModel || prev.selectedGpuModel),
        probeMethod: 'Saved Rig',
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
      }
      return merged
    })
  }, [authenticated, user])

  const updateHardware = useCallback(
    (updates: Partial<HardwareProbeState>) => {
      let nextSnapshot: HardwareProbeState | null = null

      setHardware((prev) => {
        const gpuName = updates.selectedGpuModel ?? prev.selectedGpuModel
        const cpuName = updates.selectedCpuModel ?? prev.selectedCpuModel
        const nextGpuTier =
          updates.gpuTier ??
          (updates.selectedGpuModel ? inferFallbackGpuTier(updates.selectedGpuModel) : prev.gpuTier)
        const nextVram =
          updates.estimatedVramGb ??
          (updates.selectedGpuModel ? inferFallbackVramGb(updates.selectedGpuModel) : prev.estimatedVramGb)

        const next: HardwareProbeState = {
          ...prev,
          ...updates,
          selectedGpuModel: gpuName,
          selectedCpuModel: cpuName,
          gpuTier: nextGpuTier,
          estimatedVramGb: nextVram,
          isManualOverride: true,
          isProbing: false,
          probeMethod: 'Custom Rig',
        }
        nextSnapshot = next
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        }
        return next
      })

      // Resolve exact DB synthetic tiers asynchronously for chosen GPU/CPU
      const gpuQuery = updates.selectedGpuModel
      const cpuQuery = updates.selectedCpuModel
      if (gpuQuery || cpuQuery) {
        Promise.all([
          gpuQuery
            ? api.get(`/hardware/search?type=gpu&query=${encodeURIComponent(gpuQuery)}`).catch(() => null)
            : Promise.resolve(null),
          cpuQuery
            ? api.get(`/hardware/search?type=cpu&query=${encodeURIComponent(cpuQuery)}`).catch(() => null)
            : Promise.resolve(null),
        ]).then(([gpuRes, cpuRes]) => {
          const matchedGpu = gpuRes?.data?.gpus?.[0]
          const matchedCpu = cpuRes?.data?.cpus?.[0]
          if (!matchedGpu && !matchedCpu) return

          setHardware((curr) => {
            const gTier = matchedGpu?.syntheticTier ?? curr.gpuTier ?? 55
            const cTier = matchedCpu?.syntheticTier ?? curr.cpuTier ?? 55
            const score = Math.round(gTier * 0.7 + cTier * 0.3)
            const refined: HardwareProbeState = {
              ...curr,
              selectedGpuId: matchedGpu?.id ?? curr.selectedGpuId,
              selectedGpuModel: matchedGpu?.model ?? curr.selectedGpuModel,
              gpuTier: gTier,
              estimatedVramGb: matchedGpu?.vramMb ? Math.round(matchedGpu.vramMb / 1024) : curr.estimatedVramGb,
              selectedCpuId: matchedCpu?.id ?? curr.selectedCpuId,
              selectedCpuModel: matchedCpu?.model ?? curr.selectedCpuModel,
              cpuTier: cTier,
              overallRigScore: score,
            }
            if (typeof window !== 'undefined') {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(refined))
            }
            return refined
          })
        })
      }

      // Persist to backend profile when signed in
      if (authenticated && nextSnapshot) {
        const snap = nextSnapshot as HardwareProbeState
        const gpuModel = snap.selectedGpuModel?.trim()
        const cpuModel = snap.selectedCpuModel?.trim()
        if (gpuModel && cpuModel && snap.ramGb >= 2) {
          api
            .patch('/user/rig-profile', {
              gpuModel,
              cpuModel,
              ramGb: Number(snap.ramGb),
              vramMb: snap.estimatedVramGb ? snap.estimatedVramGb * 1024 : undefined,
            })
            .catch(() => {})
        }
      }
    },
    [authenticated]
  )

  const resetToAutoDetect = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
    }
    setHardware((prev) => ({ ...prev, isProbing: true, isManualOverride: false }))
    detectHardware(true)
  }, [detectHardware])

  const openRigModal = useCallback(() => setRigModalOpen(true), [])
  const closeRigModal = useCallback(() => setRigModalOpen(false), [])

  const value = useMemo<HardwareProbeContextValue>(
    () => ({
      hardware,
      updateHardware,
      resetToAutoDetect,
      isProbing: hardware.isProbing,
      rigModalOpen,
      openRigModal,
      closeRigModal,
    }),
    [hardware, updateHardware, resetToAutoDetect, rigModalOpen, openRigModal, closeRigModal]
  )

  return <HardwareProbeContext.Provider value={value}>{children}</HardwareProbeContext.Provider>
}

export function useHardwareProbeContext(): HardwareProbeContextValue {
  const ctx = useContext(HardwareProbeContext)
  if (!ctx) {
    return {
      hardware: DEFAULT_STATE,
      updateHardware: () => {},
      resetToAutoDetect: () => {},
      isProbing: false,
      rigModalOpen: false,
      openRigModal: () => {},
      closeRigModal: () => {},
    }
  }
  return ctx
}
