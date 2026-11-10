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
  background: '#0F1614',
  backgroundCard: '#16211E',
  backgroundElevated: '#1C2B27',
  backgroundSubtle: '#131D1A',
  border: '#233630',
  borderHighlight: '#00E676',
};

export const LIGHT_COLORS: ThemeColors = {
  ...THEME.colors,
  background: '#F2F6F5',
  backgroundCard: '#FFFFFF',
  backgroundElevated: '#E8F2EE',
  backgroundSubtle: '#EBF3F0',
  border: '#D0E2DC',
  borderHighlight: '#00A76F',
  primaryLighter: '#D3FCD2',
  primaryLight: '#00A76F',
  primary: '#009E68',
  primaryDark: '#007867',
  primaryDarker: '#004B50',
  primaryMuted: 'rgba(0, 167, 111, 0.12)',
  cyan: '#009E68',
  cyanMuted: 'rgba(0, 167, 111, 0.12)',
  text: '#111B18',
  textSecondary: '#455A54',
  textMuted: '#6B827B',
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
