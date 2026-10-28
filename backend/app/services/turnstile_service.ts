import axios from 'axios'
import { turnstileConfig } from '#config/turnstile'

export interface TurnstileVerificationResult {
  success: boolean
  errorCodes?: string[]
  challengeTs?: string
  hostname?: string
}

export class TurnstileService {
  public static async verify(token: string, remoteIp?: string): Promise<TurnstileVerificationResult> {
    if (turnstileConfig.bypassInDev && (!token || token === 'dev-bypass-token')) {
      return { success: true, hostname: 'localhost' }
    }

    if (!token) {
      return { success: false, errorCodes: ['missing-input-response'] }
    }

    try {
      const response = await axios.post(
        turnstileConfig.verifyUrl,
        new URLSearchParams({
          secret: turnstileConfig.secretKey,
          response: token,
          ...(remoteIp ? { remoteip: remoteIp } : {}),
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 4000,
        }
      )

      const data = response.data
      return {
        success: Boolean(data.success),
        errorCodes: data['error-codes'],
        challengeTs: data.challenge_ts,
        hostname: data.hostname,
      }
    } catch (error) {
      // If Cloudflare fails or times out, fail closed in production, open in development
      if (process.env.NODE_ENV === 'development') {
        return { success: true, hostname: 'dev-fallback' }
      }
      return { success: false, errorCodes: ['internal-verification-error'] }
    }
  }
}
