import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { profileApi } from '../services/apiServices';

const STORAGE_KEY_RIG = '@gamerbase_my_pc_rig';

export interface HardwareCatalogItem {
  modelName: string;
  tierScore: number;
}

export function estimateHardwareTier(
  modelName: string,
  type: 'cpu' | 'gpu',
  catalog?: HardwareCatalogItem[]
): number {
  const normalized = (modelName || '').trim().toLowerCase();
  if (!normalized) return 65;

  if (catalog && catalog.length > 0) {
    const exact = catalog.find(
      (item) => item.modelName.trim().toLowerCase() === normalized
    );
    if (exact) return exact.tierScore;

    const fuzzy = catalog.find((item) => {
      const target = item.modelName.trim().toLowerCase();
      return target.includes(normalized) || normalized.includes(target);
    });
    if (fuzzy) return fuzzy.tierScore;
  }

  // Flagship / Enthusiast tier
  if (
    /4090|4080|5090|5080|5070\s*ti|7900\s*xtx|7900\s*xt|7800x3d|9800x3d|9950x|7950x|14900|13900|ultra\s*9/.test(
      normalized
    )
  ) {
    return 94;
  }

  // High-end 1440p/4K tier
  if (
    /4070|5070|3090|3080|7800\s*xt|7900\s*gre|6950|6900|6800|14700|13700|12900|7700x|9700x|5800x3d|5700x3d|ultra\s*7/.test(
      normalized
    )
  ) {
    return 84;
  }

  // Mainstream / Modern 1080p-1440p tier
  if (
    /4060|3070|3060|6750|6700|7700\s*xt|7600|b580|a770|5600x|7600x|7500f|12400|13400|14400|12600|13600|14600|ultra\s*5/.test(
      normalized
    )
  ) {
    return 68;
  }

  // Mid-budget / Older mid-range tier
  if (/2080|2070|2060|1660|1080|1070|5600\b|5500|3600|3700|10400|11400|10600|11600/.test(normalized)) {
    return 52;
  }

  // Entry-level / Legacy tier
  if (/1650|1630|1060|1050|rx\s*580|rx\s*570|rx\s*6500|rx\s*6400|i3|ryzen\s*3|apu|vega|uhd|iris/.test(normalized)) {
    return 38;
  }

  // Subtle distinction for desktop vs laptop chips if unspecified
  return type === 'gpu' && /laptop|mobile|max-q/.test(normalized) ? 58 : 65;
}

export interface RigState {
  cpu: string;
  gpu: string;
  ramGb: number;
  displayResolution: string;
  refreshRateHz: number;
  isHydrated: boolean;
  hydrateRig: () => Promise<void>;
  saveRig: (
    partial: Partial<{
      cpu: string;
      gpu: string;
      ramGb: number;
      displayResolution: string;
      refreshRateHz: number;
    }>,
    syncCloud?: boolean
  ) => Promise<void>;
}

export const useRigStore = create<RigState>((set, get) => ({
  cpu: 'AMD Ryzen 5 5600X',
  gpu: 'NVIDIA GeForce RTX 3060',
  ramGb: 16,
  displayResolution: '1920x1080',
  refreshRateHz: 144,
  isHydrated: false,

  hydrateRig: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY_RIG);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({
          cpu: typeof parsed.cpu === 'string' && parsed.cpu.trim() ? parsed.cpu.trim() : get().cpu,
          gpu: typeof parsed.gpu === 'string' && parsed.gpu.trim() ? parsed.gpu.trim() : get().gpu,
          ramGb: Number(parsed.ramGb) > 0 ? Number(parsed.ramGb) : get().ramGb,
          displayResolution:
            typeof parsed.displayResolution === 'string' && parsed.displayResolution.trim()
              ? parsed.displayResolution.trim()
              : get().displayResolution,
          refreshRateHz:
            Number(parsed.refreshRateHz) > 0 ? Number(parsed.refreshRateHz) : get().refreshRateHz,
          isHydrated: true,
        });
        return;
      }
    } catch {}
    set({ isHydrated: true });
  },

  saveRig: async (partial, syncCloud = false) => {
    const current = get();
    const nextCpu =
      partial.cpu !== undefined && partial.cpu.trim() ? partial.cpu.trim() : current.cpu;
    const nextGpu =
      partial.gpu !== undefined && partial.gpu.trim() ? partial.gpu.trim() : current.gpu;
    const nextRam =
      partial.ramGb !== undefined && Number(partial.ramGb) > 0
        ? Math.min(512, Math.max(2, Math.round(Number(partial.ramGb))))
        : current.ramGb;
    const nextRes =
      partial.displayResolution !== undefined && partial.displayResolution.trim()
        ? partial.displayResolution.trim()
        : current.displayResolution;
    const nextHz =
      partial.refreshRateHz !== undefined && Number(partial.refreshRateHz) > 0
        ? Math.min(1000, Math.max(30, Math.round(Number(partial.refreshRateHz))))
        : current.refreshRateHz;

    set({
      cpu: nextCpu,
      gpu: nextGpu,
      ramGb: nextRam,
      displayResolution: nextRes,
      refreshRateHz: nextHz,
      isHydrated: true,
    });

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY_RIG,
        JSON.stringify({
          cpu: nextCpu,
          gpu: nextGpu,
          ramGb: nextRam,
          displayResolution: nextRes,
          refreshRateHz: nextHz,
        })
      );
    } catch {}

    if (syncCloud) {
      try {
        await profileApi.updateRigProfile({
          cpu: nextCpu,
          gpu: nextGpu,
          ramGb: nextRam,
          displayResolution: nextRes,
          refreshRateHz: nextHz,
        });
      } catch {
        // Keep local saved rig intact if network or auth is offline
      }
    }
  },
}));
