'use client'

import {
  useHardwareProbeContext,
  type HardwareProbeState,
} from 'src/context/hardware-probe-context'

export type { HardwareProbeState }

export function useHardwareProbe() {
  const {
    hardware,
    updateHardware,
    resetToAutoDetect,
    isProbing,
    openRigModal,
    closeRigModal,
    rigModalOpen,
  } = useHardwareProbeContext()

  return {
    hardware,
    updateHardware,
    resetToAutoDetect,
    isProbing,
    openRigModal,
    closeRigModal,
    rigModalOpen,
  }
}
