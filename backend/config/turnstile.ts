export const turnstileConfig = {
  secretKey: process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA', // Cloudflare test secret key
  siteKey: process.env.TURNSTILE_SITE_KEY || '1x00000000000000000000AA', // Cloudflare test site key
  verifyUrl: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
  bypassInDev:
    process.env.NODE_ENV === 'development' ||
    !process.env.TURNSTILE_SECRET_KEY ||
    process.env.TURNSTILE_SECRET_KEY === '1x0000000000000000000000000000000AA',
}
