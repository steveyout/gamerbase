import { BaseMail } from '@adonisjs/mail'
import GameCrack from '#models/game_crack'

export default class CrackAlertMail extends BaseMail {
  constructor(
    private recipientEmail: string,
    private crack: GameCrack,
    private recipientName: string = 'Gamer'
  ) {
    super()
  }

  prepare() {
    const appUrl = process.env.APP_URL || 'http://localhost:3032'
    const statusLabel = this.crack.status.toUpperCase()

    this.message
      .to(this.recipientEmail)
      .subject(`🚨 DRM Alert: ${this.crack.gameTitle} status updated to ${statusLabel}`)
      .html(this.renderHtml(appUrl))
  }

  private renderHtml(appUrl: string): string {
    const crackUrl = `${appUrl}/cracks`
    const isCracked = this.crack.status === 'cracked'
    const statusColor = isCracked ? '#10B981' : this.crack.status === 'drm_free' ? '#3B82F6' : '#F59E0B'
    const statusText = isCracked ? 'CRACKED & PEER VALIDATED' : this.crack.status.toUpperCase()

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DRM Status Alert</title>
</head>
<body style="margin: 0; padding: 0; background-color: #090D16; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #090D16; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #0F172A; border: 1px solid rgba(0, 240, 255, 0.35); border-radius: 12px; overflow: hidden; box-shadow: 0 0 35px rgba(0, 240, 255, 0.12);">

          <!-- Header Bar -->
          <tr>
            <td style="padding: 25px 40px; background: linear-gradient(135deg, #090D16 0%, #131B2E 100%); border-bottom: 1px solid rgba(0, 240, 255, 0.2);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 900; letter-spacing: -0.5px; color: #00F0FF; text-transform: uppercase;">
                      GAMER<span style="color: #FFFFFF;">BASE</span>
                    </span>
                    <div style="font-size: 10px; font-weight: 800; color: #94A3B8; letter-spacing: 1.5px; margin-top: 3px;">
                      DRM & ANTI-TAMPER TELEMETRY
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background-color: rgba(255, 87, 34, 0.15); border: 1px solid #FF5722; border-radius: 4px; font-size: 10px; font-weight: 900; color: #FF5722; letter-spacing: 1px;">
                      SECURITY DISPATCH
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 35px 40px 25px 40px;">
              <div style="margin-bottom: 20px;">
                <span style="display: inline-block; padding: 6px 14px; background-color: ${statusColor}22; border: 1.5px solid ${statusColor}; border-radius: 6px; font-size: 12px; font-weight: 900; color: ${statusColor}; letter-spacing: 0.5px;">
                  ● ${statusText}
                </span>
              </div>

              <h1 style="margin: 0 0 12px 0; font-size: 24px; font-weight: 900; color: #FFFFFF; line-height: 1.3;">
                ${this.crack.gameTitle}
              </h1>

              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #94A3B8;">
                Hello u/${this.recipientName}, the anti-tamper tracking registry has recorded a verified update for <strong>${this.crack.gameTitle}</strong>.
              </p>

              <!-- Telemetry Breakdown Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #131B2E; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Protection Engine:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 800; color: #FFFFFF;">${this.crack.drmProtection || 'Denuvo Anti-Tamper'}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Scene / Release Group:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 700; color: #00F0FF;">${this.crack.sceneGroup || 'Community Verified'}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Status:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 900; color: ${statusColor};">${this.crack.status.toUpperCase()}</td>
                      </tr>
                      ${
                        this.crack.notes
                          ? `<tr>
                              <td colspan="2" style="padding-top: 12px; font-size: 12px; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.06);">
                                <em>Notes: ${this.crack.notes}</em>
                              </td>
                            </tr>`
                          : ''
                      }
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Call to Action -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 25px;">
                <tr>
                  <td align="center">
                    <a href="${crackUrl}" style="display: inline-block; background: #00F0FF; color: #000000; font-size: 13px; font-weight: 900; text-decoration: none; padding: 13px 28px; border-radius: 6px; letter-spacing: 0.5px; box-shadow: 0 0 18px rgba(0, 240, 255, 0.35);">
                      View DRM Tracker & Telemetry &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 40px; background-color: #090D16; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 11px; color: #64748B;">
                &copy; 2026 GamerBase Anti-Tamper Telemetry Desk. Strictly educational & DRM performance impact research.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `
  }
}
