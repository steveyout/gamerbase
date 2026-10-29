/**
 * GamerBase Web Audio API Synthesizer
 * Provides instant zero-asset-dependency gaming notification sounds
 * (community posts, crack alerts, karma rewards, vote clicks).
 */

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export type SoundType = 'post' | 'crack' | 'reward' | 'vote' | 'alert' | 'flag'

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return false
  const saved = localStorage.getItem('gamerbase_sound_enabled')
  return saved === null ? true : saved === 'true'
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  localStorage.setItem('gamerbase_sound_enabled', String(enabled))
}

/**
 * Play a synthesized sound effect
 */
export function playNotificationSound(type: SoundType = 'post'): void {
  if (!isSoundEnabled()) return

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime

    switch (type) {
      case 'post': {
        // High-tech dual frequency chime (D5 -> A5)
        const osc1 = ctx.createOscillator()
        const osc2 = ctx.createOscillator()
        const gain = ctx.createGain()

        osc1.type = 'sine'
        osc2.type = 'sine'

        osc1.frequency.setValueAtTime(587.33, now) // D5
        osc1.frequency.exponentialRampToValueAtTime(880.0, now + 0.12) // A5

        osc2.frequency.setValueAtTime(880.0, now)
        osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.12) // D6

        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(0.18, now + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35)

        osc1.connect(gain)
        osc2.connect(gain)
        gain.connect(ctx.destination)

        osc1.start(now)
        osc2.start(now)
        osc1.stop(now + 0.36)
        osc2.stop(now + 0.36)
        break
      }

      case 'crack': {
        // Cyberpunk status alert (resonant sliding tones)
        const osc = ctx.createOscillator()
        const subOsc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sawtooth'
        subOsc.type = 'sine'

        osc.frequency.setValueAtTime(440, now)
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.08)
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.22)

        subOsc.frequency.setValueAtTime(220, now)
        subOsc.frequency.exponentialRampToValueAtTime(440, now + 0.08)

        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(0.14, now + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45)

        osc.connect(gain)
        subOsc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now)
        subOsc.start(now)
        osc.stop(now + 0.46)
        subOsc.stop(now + 0.46)
        break
      }

      case 'reward': {
        // Triumphant ascending triad (C5 -> E5 -> G5 -> C6) for +50 Rep awards
        const notes = [523.25, 659.25, 783.99, 1046.5]
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          const start = now + idx * 0.075

          osc.type = 'triangle'
          osc.frequency.setValueAtTime(freq, start)

          gain.gain.setValueAtTime(0.001, start)
          gain.gain.linearRampToValueAtTime(0.2, start + 0.02)
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3)

          osc.connect(gain)
          gain.connect(ctx.destination)

          osc.start(start)
          osc.stop(start + 0.32)
        })
        break
      }

      case 'vote': {
        // Crisp mechanical blip
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'sine'
        osc.frequency.setValueAtTime(1046.5, now)
        osc.frequency.exponentialRampToValueAtTime(1567.98, now + 0.04)

        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(0.12, now + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now)
        osc.stop(now + 0.09)
        break
      }

      case 'flag':
      case 'alert': {
        // Warning buzz / caution ping
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'triangle'
        osc.frequency.setValueAtTime(329.63, now) // E4
        osc.frequency.linearRampToValueAtTime(220.0, now + 0.15) // A3

        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(0.15, now + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(now)
        osc.stop(now + 0.26)
        break
      }
    }
  } catch (e) {
    // AudioContext blocked or not allowed by browser autoplay policy
    console.debug('Audio notification not permitted by browser yet:', e)
  }
}
