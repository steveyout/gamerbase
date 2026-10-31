import { BaseMail } from '@adonisjs/mail'
import User from '#models/user'

export default class WelcomeMail extends BaseMail {
  constructor(private user: User) {
    super()
  }

  prepare() {
    const appUrl = process.env.APP_URL || 'https://gamerbase.co'

    this.message
      .to(this.user.email)
      .subject(`🎮 Welcome to GamerBase, ${this.user.fullName} — Rig Intelligence Activated`)
      .html(this.renderHtml(appUrl))
  }

  public renderHtml(appUrl: string = process.env.APP_URL || 'https://gamerbase.co'): string {
    const dashboardUrl = `${appUrl}/dashboard`
    const benchmarksUrl = `${appUrl}/benchmarks`

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to GamerBase</title>
</head>
<body style="margin: 0; padding: 0; background-color: #090D16; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #090D16; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #0F172A; border: 1px solid rgba(0, 240, 255, 0.35); border-radius: 12px; overflow: hidden; box-shadow: 0 0 35px rgba(0, 240, 255, 0.12);">

          <!-- Header Bar -->
          <tr>
            <td style="padding: 30px 40px; background: linear-gradient(135deg, #090D16 0%, #131B2E 100%); border-bottom: 1px solid rgba(0, 240, 255, 0.2);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #00F0FF; text-transform: uppercase;">
                      GAMER<span style="color: #FFFFFF;">BASE</span>
                    </span>
                    <div style="font-size: 11px; font-weight: 700; color: #94A3B8; letter-spacing: 1.5px; margin-top: 4px;">
                      RIG INTELLIGENCE & TELEMETRY
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background-color: rgba(0, 240, 255, 0.15); border: 1px solid #00F0FF; border-radius: 4px; font-size: 10px; font-weight: 900; color: #00F0FF; letter-spacing: 1px;">
                      ONLINE
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Content -->
          <tr>
            <td style="padding: 40px 40px 30px 40px;">
              <h1 style="margin: 0 0 16px 0; font-size: 26px; font-weight: 900; color: #FFFFFF; line-height: 1.25;">
                Welcome to the Squad, <span style="color: #00F0FF;">${this.user.fullName}</span>!
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #94A3B8;">
                Your GamerBase rig intelligence profile is live. You now have access to verified real-world 1% low frame pacing data, crowdsourced shader stutter fixes, and automated DRM anti-tamper tracking.
              </p>

              <!-- Rig HUD Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #131B2E; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 20px;">
                    <div style="font-size: 11px; font-weight: 800; color: #00F0FF; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">
                      ⚡ Member Credentials Activated
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Registered User:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 700; color: #FFFFFF;">u/${this.user.fullName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Account Email:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 700; color: #FFFFFF;">${this.user.email}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #64748B;">Contributor Tier:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 800; color: #00F0FF;">Gamer Initiate (0 Rep)</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Call to Action Buttons -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <a href="${dashboardUrl}" style="display: inline-block; background: #00F0FF; color: #000000; font-size: 14px; font-weight: 900; text-decoration: none; padding: 14px 32px; border-radius: 6px; letter-spacing: 0.5px; box-shadow: 0 0 20px rgba(0, 240, 255, 0.4);">
                      Launch Command Center &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #64748B; text-align: center;">
                Need help with your GPU benchmarks or frame pacing? Explore our <a href="${benchmarksUrl}" style="color: #00F0FF; text-decoration: none; font-weight: 700;">Community Telemetry Feed</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #090D16; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center;">
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #64748B;">
                &copy; 2026 GamerBase Platform (gamerbase.co). Support: support@gamerbase.co
              </p>
              <p style="margin: 0; font-size: 11px; color: #475569;">
                You received this email because you created an account on GamerBase.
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
