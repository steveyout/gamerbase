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
      .subject(`DRM Update: ${this.crack.gameTitle} (${statusLabel})`)
      .html(this.renderHtml(appUrl))
  }

  private renderHtml(appUrl: string): string {
    const crackUrl = `${appUrl}/cracks`
    const isCracked = this.crack.status === 'cracked'
    const statusColor = isCracked ? '#22C55E' : this.crack.status === 'drm_free' ? '#00B8D9' : '#FFAB00'
    const statusText = isCracked ? 'Cracked (Verified)' : this.crack.status.toUpperCase()

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DRM Status Update</title>
</head>
<body style="margin: 0; padding: 0; background-color: #141A21; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #141A21; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #1C252E; border: 1px solid #28323D; border-radius: 12px; overflow: hidden;">

          <!-- Header Bar -->
          <tr>
            <td style="padding: 24px 36px; background-color: #182029; border-bottom: 1px solid #28323D;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF;">
                      Gamer<span style="color: #00A76F;">Base</span>
                    </span>
                    <div style="font-size: 11px; font-weight: 600; color: #919EAB; margin-top: 3px;">
                      DRM &amp; Release Status
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background-color: rgba(255, 171, 0, 0.14); border: 1px solid rgba(255, 171, 0, 0.4); border-radius: 6px; font-size: 11px; font-weight: 700; color: #FFD666;">
                      Status Update
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 32px 36px 24px 36px;">
              <div style="margin-bottom: 18px;">
                <span style="display: inline-block; padding: 5px 12px; background-color: ${statusColor}22; border: 1px solid ${statusColor}; border-radius: 6px; font-size: 12px; font-weight: 700; color: ${statusColor};">
                  ${statusText}
                </span>
              </div>

              <h1 style="margin: 0 0 12px 0; font-size: 22px; font-weight: 700; color: #FFFFFF; line-height: 1.3;">
                ${this.crack.gameTitle}
              </h1>

              <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #919EAB;">
                Hello u/${this.recipientName}, the DRM status tracker has recorded a verified update for <strong>${this.crack.gameTitle}</strong>.
              </p>

              <!-- Details Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #141A21; border: 1px solid #28323D; border-radius: 8px; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 20px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #919EAB;">Protection:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #FFFFFF;">${this.crack.drmProtection || 'Denuvo'}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #919EAB;">Release Group:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #5BE49B;">${this.crack.sceneGroup || 'Community Verified'}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #919EAB;">Status:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 700; color: ${statusColor};">${this.crack.status.toUpperCase()}</td>
                      </tr>
                      ${
                        this.crack.notes
                          ? `<tr>
                              <td colspan="2" style="padding-top: 12px; font-size: 12px; color: #919EAB; border-top: 1px solid #28323D;">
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
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <a href="${crackUrl}" style="display: inline-block; background: #00A76F; color: #FFFFFF; font-size: 13px; font-weight: 700; text-decoration: none; padding: 12px 26px; border-radius: 8px;">
                      View DRM Tracker &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 20px 36px; background-color: #141A21; border-top: 1px solid #28323D; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 11px; color: #919EAB;">
                &copy; 2026 GamerBase (gamerbase.co)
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
