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
      .subject(`Welcome to GamerBase, ${this.user.fullName}`)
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
<body style="margin: 0; padding: 0; background-color: #141A21; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #141A21; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #1C252E; border: 1px solid #28323D; border-radius: 12px; overflow: hidden;">

          <!-- Header Bar -->
          <tr>
            <td style="padding: 28px 36px; background-color: #182029; border-bottom: 1px solid #28323D;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF;">
                      Gamer<span style="color: #00A76F;">Base</span>
                    </span>
                    <div style="font-size: 11px; font-weight: 600; color: #919EAB; margin-top: 4px;">
                      PC Game Database &amp; Benchmarks
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background-color: rgba(0, 167, 111, 0.14); border: 1px solid rgba(0, 167, 111, 0.4); border-radius: 6px; font-size: 11px; font-weight: 700; color: #5BE49B;">
                      Active
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Content -->
          <tr>
            <td style="padding: 36px 36px 28px 36px;">
              <h1 style="margin: 0 0 14px 0; font-size: 24px; font-weight: 700; color: #FFFFFF; line-height: 1.3;">
                Welcome to GamerBase, <span style="color: #5BE49B;">${this.user.fullName}</span>
              </h1>
              <p style="margin: 0 0 24px 0; font-size: 15px; line-height: 1.6; color: #919EAB;">
                Your GamerBase account is ready. You can now save your PC specifications, submit FPS benchmarks, join community optimization threads, and follow DRM status updates.
              </p>

              <!-- Account Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #141A21; border: 1px solid #28323D; border-radius: 8px; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 20px;">
                    <div style="font-size: 12px; font-weight: 700; color: #5BE49B; margin-bottom: 12px;">
                      Account Summary
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #919EAB;">Username:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #FFFFFF;">u/${this.user.fullName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #919EAB;">Email:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 600; color: #FFFFFF;">${this.user.email}</td>
                      </tr>
                      <tr>
                        <td style="padding: 6px 0; font-size: 13px; color: #919EAB;">Contributor Rank:</td>
                        <td align="right" style="padding: 6px 0; font-size: 13px; font-weight: 700; color: #5BE49B;">New Member (0 Rep)</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Call to Action Buttons -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 28px;">
                <tr>
                  <td align="center">
                    <a href="${dashboardUrl}" style="display: inline-block; background: #00A76F; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 8px;">
                      Open Dashboard &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #919EAB; text-align: center;">
                Compare GPU and CPU performance in our <a href="${benchmarksUrl}" style="color: #5BE49B; text-decoration: none; font-weight: 600;">Community Benchmarks</a>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 22px 36px; background-color: #141A21; border-top: 1px solid #28323D; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #919EAB;">
                &copy; 2026 GamerBase (gamerbase.co). Support: support@gamerbase.co
              </p>
              <p style="margin: 0; font-size: 11px; color: #637381;">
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
