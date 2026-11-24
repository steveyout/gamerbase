// GamerBase API Client
// Configured with dynamic LAN/Emulator/Web BaseURL auto-detection and automatic failover

import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const STORAGE_KEY_TOKEN = '@gamerbase_auth_token';
const STORAGE_KEY_API_URL = '@gamerbase_api_url';
const PRODUCTION_API_URL = 'https://api.gamerbase.co/api/v1';

function detectInitialBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  // Production / Store builds must always default to GamerBase Production Cloud
  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return PRODUCTION_API_URL;
  }

  // 1. Extract Metro bundler host IP if running on Expo Go / Dev Client over LAN
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoClient?.hostUri ||
    (Constants as any).manifest?.debuggerHost;

  if (hostUri && typeof hostUri === 'string') {
    const hostIp = hostUri.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      return `http://${hostIp}:3333/api/v1`;
    }
  }

  // 2. Web environment
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.hostname) {
    if (window.location.hostname.includes('gamerbase.co')) {
      return PRODUCTION_API_URL;
    }
    return `http://${window.location.hostname}:3333/api/v1`;
  }

  // 3. Default LAN IP / Emulator / Production fallback
  return Platform.OS === 'android'
    ? 'http://10.0.2.2:3333/api/v1'
    : 'http://localhost:3333/api/v1';
}

export function getCandidateBaseUrls(): string[] {
  const candidates = new Set<string>();
  const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
  if (!isDev) {
    candidates.add(PRODUCTION_API_URL);
    return Array.from(candidates);
  }
  const detected = detectInitialBaseUrl();
  candidates.add(detected);
  candidates.add(PRODUCTION_API_URL);
  candidates.add('http://10.0.2.2:3333/api/v1');
  candidates.add('http://localhost:3333/api/v1');
  candidates.add('http://127.0.0.1:3333/api/v1');
  return Array.from(candidates);
}

let currentBaseUrl = detectInitialBaseUrl();
let activeToken: string | null = null;
let hasProbedEndpoint = false;

export const apiClient: AxiosInstance = axios.create({
  baseURL: currentBaseUrl,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'x-turnstile-token': 'dev-bypass-token',
  },
});

// Probe candidate endpoints and lock onto the first responsive backend server
export async function probeAndSelectBestBaseUrl(): Promise<string> {
  const candidates = getCandidateBaseUrls();
  for (const url of candidates) {
    try {
      const res = await axios.get(`${url}/games?limit=1`, { timeout: 2500 });
      if (res.status === 200) {
        currentBaseUrl = url;
        apiClient.defaults.baseURL = url;
        hasProbedEndpoint = true;
        return url;
      }
    } catch {
      // Try next candidate
    }
  }
  return currentBaseUrl;
}

// Initialize client from persistent storage and verify connectivity
export async function initializeApiClient(): Promise<void> {
  try {
    const savedToken = await AsyncStorage.getItem(STORAGE_KEY_TOKEN);
    if (savedToken) {
      activeToken = savedToken;
    }

    const savedUrl = await AsyncStorage.getItem(STORAGE_KEY_API_URL);
    if (savedUrl) {
      try {
        const check = await axios.get(`${savedUrl}/games?limit=1`, { timeout: 2000 });
        if (check.status === 200) {
          currentBaseUrl = savedUrl;
          apiClient.defaults.baseURL = savedUrl;
          hasProbedEndpoint = true;
          return;
        }
      } catch {
        // Saved URL is stale or unreachable; auto-probe live candidates
      }
    }

    await probeAndSelectBestBaseUrl();
  } catch (error) {
    console.warn('Failed to restore API configuration from storage', error);
  }
}

// Interceptor to attach Bearer token
apiClient.interceptors.request.use(
  async (config) => {
    if (!activeToken) {
      try {
        activeToken = await AsyncStorage.getItem(STORAGE_KEY_TOKEN);
      } catch {}
    }
    if (activeToken && config.headers) {
      config.headers.Authorization = `Bearer ${activeToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for automatic network failover & graceful error formatting
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // If a network error occurred (no response from server) and we haven't retried yet
    if (!error.response && originalRequest && !originalRequest._retried) {
      originalRequest._retried = true;
      const previousUrl = currentBaseUrl;
      const nextBestUrl = await probeAndSelectBestBaseUrl();
      if (nextBestUrl && nextBestUrl !== previousUrl) {
        originalRequest.baseURL = nextBestUrl;
        return apiClient(originalRequest);
      }
    }

    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.response?.data?.errors?.[0]?.message ||
      error.message ||
      'An unexpected network error occurred';
    return Promise.reject(new Error(message));
  }
);

export async function setAuthToken(token: string | null): Promise<void> {
  activeToken = token;
  if (token) {
    await AsyncStorage.setItem(STORAGE_KEY_TOKEN, token);
  } else {
    await AsyncStorage.removeItem(STORAGE_KEY_TOKEN);
  }
}

export async function getAuthToken(): Promise<string | null> {
  if (activeToken) return activeToken;
  activeToken = await AsyncStorage.getItem(STORAGE_KEY_TOKEN);
  return activeToken;
}

export async function setCustomApiBaseUrl(url: string): Promise<void> {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  currentBaseUrl = cleanUrl;
  apiClient.defaults.baseURL = cleanUrl;
  await AsyncStorage.setItem(STORAGE_KEY_API_URL, cleanUrl);
}

export function getCurrentApiBaseUrl(): string {
  return currentBaseUrl;
}

export function isApiEndpointVerified(): boolean {
  return hasProbedEndpoint;
}
