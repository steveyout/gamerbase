// GamerBase Mobile Notification & Interaction Sound Synthesizer
// Generates zero-dependency 16-bit PCM WAV chimes in memory for native (expo-audio)
// and Web Audio API (web), paired with tactile haptics.

import { Platform, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

export type SoundEffectType = 'post' | 'reward' | 'vote' | 'flag' | 'alert';

const SOUND_PREF_KEY = 'gamerbase_sound_enabled';
let soundEnabledCache = true;
let initializedPref = false;

export async function initNotificationSoundPreference(): Promise<boolean> {
  if (initializedPref) return soundEnabledCache;
  try {
    const saved = await AsyncStorage.getItem(SOUND_PREF_KEY);
    if (saved !== null) {
      soundEnabledCache = saved === 'true';
    }
    initializedPref = true;
  } catch {}
  return soundEnabledCache;
}

export function isNotificationSoundEnabled(): boolean {
  return soundEnabledCache;
}

export async function setNotificationSoundEnabled(enabled: boolean): Promise<void> {
  soundEnabledCache = enabled;
  try {
    await AsyncStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {}
}

// Base64 encoder for binary Uint8Array
function uint8ToBase64(bytes: Uint8Array): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < len ? bytes[i + 1] : 0;
    const b2 = i + 2 < len ? bytes[i + 2] : 0;

    result += chars[b0 >> 2];
    result += chars[((b0 & 3) << 4) | (b1 >> 4)];
    result += i + 1 < len ? chars[((b1 & 15) << 2) | (b2 >> 6)] : '=';
    result += i + 2 < len ? chars[b2 & 63] : '=';
  }
  return result;
}

// Synthesize a clean 16-bit mono WAV data URI for a sequence of notes
function buildWavDataUri(notes: { freq: number; durationSec: number; volume?: number }[]): string {
  const sampleRate = 22050;
  const totalDuration = notes.reduce((acc, n) => acc + n.durationSec, 0);
  const numSamples = Math.max(1, Math.floor(sampleRate * totalDuration));
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF WAV header
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let sampleOffset = 0;
  for (const note of notes) {
    const noteSamples = Math.floor(sampleRate * note.durationSec);
    const vol = note.volume ?? 0.35;
    for (let i = 0; i < noteSamples && sampleOffset < numSamples; i++) {
      const t = i / sampleRate;
      const progress = i / noteSamples;
      // Smooth attack & exponential decay envelope
      const attack = Math.min(1, i / (sampleRate * 0.012));
      const decay = Math.exp(-3.5 * progress);
      const env = attack * decay;
      // Fundamental + warm octave harmonic
      const wave =
        0.75 * Math.sin(2 * Math.PI * note.freq * t) +
        0.25 * Math.sin(2 * Math.PI * note.freq * 2 * t);
      const sample = Math.max(-1, Math.min(1, wave * env * vol));
      view.setInt16(44 + sampleOffset * 2, Math.floor(sample * 32767), true);
      sampleOffset++;
    }
  }

  return `data:audio/wav;base64,${uint8ToBase64(new Uint8Array(buffer))}`;
}

const WAV_CACHE: Partial<Record<SoundEffectType, string>> = {};

function getWavForType(type: SoundEffectType): string {
  if (WAV_CACHE[type]) return WAV_CACHE[type]!;
  let notes: { freq: number; durationSec: number; volume?: number }[];
  switch (type) {
    case 'reward':
      // Ascending C5 -> E5 -> G5 -> C6 chime
      notes = [
        { freq: 523.25, durationSec: 0.08, volume: 0.38 },
        { freq: 659.25, durationSec: 0.08, volume: 0.38 },
        { freq: 783.99, durationSec: 0.09, volume: 0.4 },
        { freq: 1046.5, durationSec: 0.22, volume: 0.42 },
      ];
      break;
    case 'alert':
      // Crisp 3-tone live broadcast chime (E5 -> B5 -> E6)
      notes = [
        { freq: 659.25, durationSec: 0.09, volume: 0.42 },
        { freq: 987.77, durationSec: 0.09, volume: 0.44 },
        { freq: 1318.51, durationSec: 0.24, volume: 0.45 },
      ];
      break;
    case 'vote':
      // Fire ignite pop (G5 -> B5)
      notes = [
        { freq: 783.99, durationSec: 0.05, volume: 0.3 },
        { freq: 987.77, durationSec: 0.09, volume: 0.32 },
      ];
      break;
    case 'flag':
      // Ice freeze tone (E5 -> C5)
      notes = [
        { freq: 659.25, durationSec: 0.06, volume: 0.28 },
        { freq: 523.25, durationSec: 0.1, volume: 0.28 },
      ];
      break;
    case 'post':
    default:
      // Dual chime D5 -> A5
      notes = [
        { freq: 587.33, durationSec: 0.1, volume: 0.38 },
        { freq: 880.0, durationSec: 0.2, volume: 0.4 },
      ];
      break;
  }
  const uri = buildWavDataUri(notes);
  WAV_CACHE[type] = uri;
  return uri;
}

export async function playNotificationSound(type: SoundEffectType = 'alert', force = false): Promise<void> {
  await initNotificationSoundPreference();
  if (!soundEnabledCache && !force) return;

  // 1. Trigger tactile haptic + subtle vibration feedback
  try {
    if (Platform.OS !== 'web') {
      if (type === 'alert' || type === 'reward' || type === 'post') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        Vibration.vibrate(type === 'alert' ? [0, 60, 40, 90] : 45);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    }
  } catch {}

  const wavUri = getWavDataUriSafe(type);

  // 2. Web Audio API / HTML5 Audio on Web
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const AudioClass = (window as any).Audio;
      if (AudioClass && wavUri) {
        const audio = new AudioClass(wavUri);
        audio.volume = 0.6;
        audio.play().catch(() => {});
        return;
      }
    } catch {}
  }

  // 3. Native iOS / Android via expo-audio
  try {
    // Dynamic require so it never fails if native binary is older
    const expoAudio = require('expo-audio');
    if (expoAudio && typeof expoAudio.createAudioPlayer === 'function' && wavUri) {
      const player = expoAudio.createAudioPlayer({ uri: wavUri });
      player.volume = 0.85;
      player.play();
      setTimeout(() => {
        try {
          player.remove?.();
        } catch {}
      }, 1500);
    }
  } catch {
    // Fallback if expo-audio native module is unavailable in current client
  }
}

function getWavDataUriSafe(type: SoundEffectType): string | null {
  try {
    return getWavForType(type);
  } catch {
    return null;
  }
}
