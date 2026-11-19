import { BaseMail } from '@adonisjs/mail'

export default class MassCampaignMail extends BaseMail {
  constructor(
    private recipientEmail: string,
    private recipientName: string,
    private subjectLine: string,
    private bodyContent: string,
    private categoryLabel: string = 'PLATFORM BROADCAST'
  ) {
    super()
  }

  prepare() {
    const appUrl = process.env.APP_URL || 'https://gamerbase.co'

    this.message
      .to(this.recipientEmail)
      .subject(this.subjectLine)
      .html(this.renderHtml(appUrl))
  }

  private renderHtml(appUrl: string): string {
    const formattedBody = this.bodyContent
      .replace(/\{\{userName\}\}/g, this.recipientName || 'Gamer')
      .replace(/\{\{email\}\}/g, this.recipientEmail)
      .replace(/\n/g, '<br/>')

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.subjectLine}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #141A21; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #141A21; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #1C252E; border: 1px solid #28323D; border-radius: 12px; overflow: hidden;">
          <tr>
            <td style="padding: 26px 36px; background-color: #182029; border-bottom: 1px solid #28323D;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px; color: #FFFFFF;">
                      Gamer<span style="color: #00A76F;">Base</span>
                    </span>
                    <div style="font-size: 11px; font-weight: 600; color: #919EAB; margin-top: 4px;">
                      gamerbase.co
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background-color: rgba(0, 167, 111, 0.14); border: 1px solid rgba(0, 167, 111, 0.4); border-radius: 6px; font-size: 11px; font-weight: 700; color: #5BE49B;">
                      ${this.categoryLabel}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 36px;">
              <h1 style="margin: 0 0 18px 0; font-size: 22px; font-weight: 700; color: #FFFFFF; line-height: 1.3;">
                ${this.subjectLine.replace(/\{\{userName\}\}/g, this.recipientName || 'Member')}
              </h1>
              <div style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.65; color: #C4CDD5;">
                ${formattedBody}
              </div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 24px;">
                <tr>
                  <td align="center">
                    <a href="${appUrl}/dashboard" style="display: inline-block; background: #00A76F; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 8px;">
                      Open Dashboard &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 36px; background-color: #141A21; border-top: 1px solid #28323D; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #919EAB;">
                &copy; 2026 GamerBase (gamerbase.co) • Support: support@gamerbase.co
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
