// GamerBase Global Theme Store (Dark Emerald & Light Material Design 3)
// Persisted in AsyncStorage with reactive hook for all screens and components

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEME } from '../constants/theme';

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  backgroundCard: string;
  backgroundElevated: string;
  backgroundSubtle: string;
  border: string;
  borderHighlight: string;
  primaryLighter: string;
  primaryLight: string;
  primary: string;
  primaryDark: string;
  primaryDarker: string;
  primaryMuted: string;
  cyan: string;
  cyanMuted: string;
  secondary: string;
  secondaryMuted: string;
  purple: string;
  purpleMuted: string;
  info: string;
  infoMuted: string;
  emerald: string;
  emeraldMuted: string;
  amber: string;
  amberMuted: string;
  crimson: string;
  crimsonMuted: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textDark: string;
  online: string;
  inMatch: string;
  full: string;
  voiceDiscord: string;
}

export const DARK_COLORS: ThemeColors = {
  ...THEME.colors,
  background: '#141A21', // Web grey[900]
  backgroundCard: '#1C252E', // Web grey[800]
  backgroundElevated: '#222B36', // Web dark neutral
  backgroundSubtle: '#182029',
  border: 'rgba(145, 158, 171, 0.20)',
  borderHighlight: '#00A76F',
};

export const LIGHT_COLORS: ThemeColors = {
  ...THEME.colors,
  background: '#F8FAFC', // Web background.light.default
  backgroundCard: '#FFFFFF', // Web background.light.paper
  backgroundElevated: '#F1F5F9', // Web background.light.neutral
  backgroundSubtle: '#F4F6F8', // Web grey[200]
  border: '#DFE3E8', // Web grey[300]
  borderHighlight: '#00A76F',
  primaryLighter: '#C8FAD6',
  primaryLight: '#007867', // Readable high-contrast emerald on light surfaces
  primary: '#00A76F',
  primaryDark: '#007867',
  primaryDarker: '#004B50',
  primaryMuted: 'rgba(0, 167, 111, 0.12)',
  cyan: '#00A76F',
  cyanMuted: 'rgba(0, 167, 111, 0.12)',
  text: '#1C252E', // Web grey[800]
  textSecondary: '#637381', // Web grey[600]
  textMuted: '#919EAB', // Web grey[500]
  textDark: '#FFFFFF',
};

const STORAGE_KEY_THEME = '@gamerbase_theme_mode';

interface ThemeState {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  restoreTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'dark',
  colors: DARK_COLORS,
  isDark: true,

  toggleTheme: async () => {
    const nextMode: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
    const nextColors = nextMode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
    set({
      mode: nextMode,
      colors: nextColors,
      isDark: nextMode === 'dark',
    });
    try {
      await AsyncStorage.setItem(STORAGE_KEY_THEME, nextMode);
    } catch {}
  },

  setThemeMode: async (mode: ThemeMode) => {
    const nextColors = mode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
    set({
      mode,
      colors: nextColors,
      isDark: mode === 'dark',
    });
    try {
      await AsyncStorage.setItem(STORAGE_KEY_THEME, mode);
    } catch {}
  },

  restoreTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY_THEME);
      if (saved === 'light' || saved === 'dark') {
        set({
          mode: saved,
          colors: saved === 'dark' ? DARK_COLORS : LIGHT_COLORS,
          isDark: saved === 'dark',
        });
      }
    } catch {}
  },
}));
