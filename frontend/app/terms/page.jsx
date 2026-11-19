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
  title: 'Terms of Service | GamerBase',
  description:
    'GamerBase Terms of Service, Acceptable Use Policy, copyright compliance rules, and hardware compatibility disclaimers.',
  alternates: {
    canonical: '/terms',
  },
};

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: [
      'By accessing or using GamerBase (gamerbase.co), you agree to follow these Terms of Service and our Privacy Policy. If you do not agree with these terms, please discontinue use of the platform.',
    ],
  },
  {
    title: '2. Acceptable Use & Strict Anti-Piracy Policy',
    body: [
      'GamerBase provides legitimate technical reference tools including official system requirements, PC hardware calculators, community performance benchmarks, and informational DRM / anti-cheat compatibility notes.',
      'Users are strictly prohibited from posting, linking to, requesting, or distributing pirated games, unauthorized downloads, torrents, software cracks, bypass binaries, keygens, cheats, or copyrighted assets in community posts, reviews, or submissions.',
      'Accounts found posting unauthorized downloads, circumvention tools, or spam may have offending content removed immediately and may be permanently suspended.',
    ],
  },
  {
    title: '3. Informational Estimates Disclaimer',
    body: [
      'Hardware compatibility results ("Can I Run It?"), bottleneck percentages, PSU wattage estimates, display cable bandwidth calculations, and community FPS benchmarks are provided for informational reference only.',
      'Actual in-game frame rates vary depending on background processes, driver versions, thermal throttling, game patches, and hardware configuration. GamerBase makes no warranty of specific real-world performance.',
    ],
  },
  {
    title: '4. Accounts & Moderation',
    body: [
      'You are responsible for keeping your account credentials secure and ensuring submitted benchmarks or technical notes remain factual and respectful. Moderators reserve the right to edit, unverify, or remove inaccurate telemetry and off-topic posts.',
    ],
  },
  {
    title: '5. Intellectual Property & Trademarks',
    body: [
      'Game titles, artwork, logos, CPU/GPU model names, and DRM/anti-cheat product names referenced on GamerBase remain the property of their respective publishers and manufacturers. Game metadata and artwork are sourced and attributed in part via IGDB and publisher documentation.',
    ],
  },
  {
    title: '6. Changes & Contact',
    body: [
      'We may update these Terms of Service periodically as platform tools evolve. For takedown notices, metadata corrections, or legal inquiries, contact support@gamerbase.co.',
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Terms of Service', url: 'https://gamerbase.co/terms' },
        ]}
      />

      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 5, md: 7 }, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="md">
          <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}>
            PLATFORM RULES &amp; COMPLIANCE
          </Typography>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 800, mt: 0.5, mb: 1 }}>
            Terms of Service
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
              Need legal or copyright assistance? Contact{' '}
              <a href="mailto:support@gamerbase.co" style={{ fontWeight: 600 }}>
                support@gamerbase.co
              </a>
              .
            </Typography>
            <Link href="/privacy-policy" style={{ fontSize: 14, fontWeight: 600 }}>
              Read Privacy Policy →
            </Link>
          </Stack>
        </Card>
      </Container>
    </MainLayout>
  );
}
