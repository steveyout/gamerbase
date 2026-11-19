import Link from 'next/link';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata = {
  title: 'Privacy Policy | GamerBase',
  description:
    'Learn how GamerBase handles account details, client-side hardware detection, cookies, analytics, and advertising partners.',
  alternates: {
    canonical: '/privacy-policy',
  },
};

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: [
      'When you create a GamerBase account, we collect the details you provide such as your email address, display name, username, and optional PC hardware build specifications you choose to save on your profile.',
      'When you browse the site without signing in, standard server request logs (IP address, user agent, requested URLs, and timestamps) may be processed temporarily for security, rate-limiting, and reliability.',
    ],
  },
  {
    title: '2. Browser Hardware Detection ("Can I Run It?")',
    body: [
      'Our hardware compatibility probe uses standard browser APIs (such as WebGL renderer strings, logical processor core counts, and approximate device memory hints) locally in your browser to estimate compatibility against game system requirements.',
      'Hardware probe data stays in your browser session unless you explicitly choose to save a PC profile or submit a community benchmark.',
    ],
  },
  {
    title: '3. Cookies, Preferences & Local Storage',
    body: [
      'We use essential cookies and browser storage to keep you signed in, remember theme preferences (light/dark mode, contrast, and layout direction), and save language selection.',
      'You can clear or restrict cookies at any time through your browser settings, though some personalized features may stop remembering your preferences.',
    ],
  },
  {
    title: '4. Analytics & Advertising Partners (Google Ads & Display Partners)',
    body: [
      'We may work with third-party advertising and analytics providers, including Google, to serve relevant sponsorships or measure aggregated traffic and performance.',
      'Third-party ad vendors may use cookies or similar identifiers to deliver ads based on a user’s prior visits to GamerBase or other websites. Visitors may manage personalized ad preferences through Google Ads Settings or industry opt-out tools such as aboutads.info.',
    ],
  },
  {
    title: '5. Community Content & Public Profiles',
    body: [
      'Benchmarks, discussions, reviews, and public profile bios you submit on GamerBase are visible to other visitors. Do not post private personal contact information or sensitive credentials in public threads.',
    ],
  },
  {
    title: '6. Data Retention, Deletion & Contact',
    body: [
      'We retain account information while your account remains active or as needed to operate community records and moderation logs. To request account deletion, data export, or privacy assistance, email support@gamerbase.co or use our Contact Us form.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Privacy Policy', url: 'https://gamerbase.co/privacy-policy' },
        ]}
      />

      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 5, md: 7 }, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}>
            LEGAL &amp; DATA TRANSPARENCY
          </Typography>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 800, mt: 0.5, mb: 1 }}>
            Privacy Policy
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Last updated: November 2026 • Applies to GamerBase (gamerbase.co)
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 6 }}>
        <Card variant="outlined" sx={{ p: { xs: 3, md: 4 }, borderRadius: 2.5 }}>
          <Stack spacing={3.5} divider={<Divider />}>
            {SECTIONS.map((sec) => (
              <Box key={sec.title}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.25 }}>
                  {sec.title}
                </Typography>
                <Stack spacing={1.25}>
                  {sec.body.map((p) => (
                    <Typography key={p} variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                      {p}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            ))}
          </Stack>

          <Divider sx={{ my: 3.5 }} />

          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1.5}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Questions about privacy? Email{' '}
              <a href="mailto:support@gamerbase.co" style={{ fontWeight: 600 }}>
                support@gamerbase.co
              </a>{' '}
              or visit{' '}
              <Link href="/contact-us" style={{ fontWeight: 600 }}>
                Contact Us
              </Link>
              .
            </Typography>
            <Link href="/terms" style={{ fontSize: 14, fontWeight: 600 }}>
              Read Terms of Service →
            </Link>
          </Stack>
        </Card>
      </Container>
    </MainLayout>
  );
}
