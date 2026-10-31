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
<body style="margin: 0; padding: 0; background-color: #090D16; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #FFFFFF;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #090D16; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" style="max-width: 600px; background-color: #0F172A; border: 1px solid rgba(0, 240, 255, 0.35); border-radius: 12px; overflow: hidden; box-shadow: 0 0 35px rgba(0, 240, 255, 0.12);">
          <tr>
            <td style="padding: 28px 36px; background: linear-gradient(135deg, #090D16 0%, #131B2E 100%); border-bottom: 1px solid rgba(0, 240, 255, 0.2);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="font-size: 22px; font-weight: 900; letter-spacing: -0.5px; color: #00F0FF; text-transform: uppercase;">
                      GAMER<span style="color: #FFFFFF;">BASE</span>
                    </span>
                    <div style="font-size: 10px; font-weight: 700; color: #94A3B8; letter-spacing: 1.5px; margin-top: 4px;">
                      RIG INTELLIGENCE & TELEMETRY • GAMERBASE.CO
                    </div>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background-color: rgba(168, 85, 247, 0.2); border: 1px solid #A855F7; border-radius: 4px; font-size: 10px; font-weight: 900; color: #C084FC; letter-spacing: 1px;">
                      ${this.categoryLabel}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 36px;">
              <h1 style="margin: 0 0 18px 0; font-size: 22px; font-weight: 900; color: #FFFFFF; line-height: 1.3;">
                ${this.subjectLine.replace(/\{\{userName\}\}/g, this.recipientName || 'Gamer')}
              </h1>
              <div style="margin: 0 0 28px 0; font-size: 15px; line-height: 1.65; color: #CBD5E1;">
                ${formattedBody}
              </div>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 24px;">
                <tr>
                  <td align="center">
                    <a href="${appUrl}/dashboard" style="display: inline-block; background: #00F0FF; color: #000000; font-size: 14px; font-weight: 900; text-decoration: none; padding: 13px 28px; border-radius: 6px; letter-spacing: 0.4px;">
                      Open GamerBase Command Center &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 36px; background-color: #090D16; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #64748B;">
                &copy; 2026 GamerBase Platform (gamerbase.co) • Support: support@gamerbase.co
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
