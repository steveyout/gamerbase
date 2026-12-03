'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { Logo } from 'src/components/logo';
import { SocialIcon } from 'src/components/iconify';

// ----------------------------------------------------------------------

const SOCIALS = [
  { name: 'twitter', href: 'https://x.com' },
  { name: 'github', href: 'https://github.com' },
  { name: 'linkedin', href: 'https://linkedin.com' },
];

const LINKS = [
  {
    headline: 'GamerBase',
    children: [
      { name: 'Games Database', href: paths.games.root },
      { name: 'Can I Run It?', href: paths.canIRunIt },
      { name: 'Crack Tracker', href: paths.cracks },
      { name: 'Benchmarks', href: paths.benchmarks },
      { name: 'Community', href: paths.community.root },
      { name: 'Hardware Calculators', href: paths.calculators },
    ],
  },
  {
    headline: 'Platform',
    children: [
      { name: 'About GamerBase', href: paths.about },
      { name: 'Contact Support', href: paths.contact },
      { name: 'FAQs & Rules', href: paths.faqs },
      { name: 'Dashboard', href: paths.dashboard.root },
    ],
  },
  {
    headline: 'Legal & Contact',
    children: [
      { name: 'Privacy Policy', href: paths.privacy },
      { name: 'Terms of Service', href: paths.terms },
      { name: 'Contact Us', href: paths.contact },
    ],
  },
];

// ----------------------------------------------------------------------

export function Footer({ layoutQuery, sx }) {
  const theme = useTheme();

  return (
    <Box component="footer" sx={{ position: 'relative', bgcolor: 'background.default', ...sx }}>
      <Divider />

      <Container
        sx={{
          pb: 5,
          pt: 10,
          textAlign: 'center',
          [theme.breakpoints.up(layoutQuery)]: { textAlign: 'unset' },
        }}
      >
        <Logo />

        <Grid
          container
          sx={{
            mt: 3,
            justifyContent: 'center',
            [theme.breakpoints.up(layoutQuery)]: { justifyContent: 'space-between' },
          }}
        >
          <Grid {...{ xs: 12, [layoutQuery]: 3 }}>
            <Typography
              variant="body2"
              sx={{
                mx: 'auto',
                maxWidth: 280,
                color: 'text.secondary',
                lineHeight: 1.6,
                [theme.breakpoints.up(layoutQuery)]: { mx: 'unset' },
              }}
            >
              PC game database and hardware tools for checking system requirements, comparing real-world FPS benchmarks, tracking DRM status, and planning upgrades.
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                mt: 3,
                mb: 2,
                justifyContent: 'center',
                [theme.breakpoints.up(layoutQuery)]: { mb: 2, justifyContent: 'flex-start' },
              }}
            >
              {SOCIALS.map((social) => (
                <IconButton
                  key={social.name}
                  component="a"
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow GamerBase on ${social.label || social.name}`}
                  sx={{ width: 44, height: 44 }}
                >
                  <SocialIcon icon={social.name} />
                </IconButton>
              ))}
            </Stack>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
                mb: 5,
                [theme.breakpoints.up(layoutQuery)]: { mb: 0, alignItems: 'flex-start' },
              }}
            >
              <a
                href="https://startupfa.me/s/gamerbase?utm_source=gamerbase.co"
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}
              >
                <img
                  src="https://startupfa.me/badges/featured-badge-small.webp"
                  alt="GamerBase - Featured on Startup Fame"
                  width={224}
                  height={36}
                  loading="lazy"
                  decoding="async"
                />
              </a>

              <a
                href="https://turbo0.com/item/gamerbase"
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', minHeight: 54 }}
              >
                <img
                  src="https://img.turbo0.com/badge-listed-light.svg"
                  alt="Listed on Turbo0"
                  style={{ height: 54, width: 'auto' }}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </Box>
          </Grid>

          <Grid {...{ xs: 12, [layoutQuery]: 6 }}>
            <Stack
              spacing={5}
              sx={{
                flexDirection: 'column',
                [theme.breakpoints.up(layoutQuery)]: { flexDirection: 'row' },
              }}
            >
              {LINKS.map((list) => (
                <Stack
                  key={list.headline}
                  spacing={1}
                  sx={{
                    width: 1,
                    alignItems: 'center',
                    [theme.breakpoints.up(layoutQuery)]: { alignItems: 'flex-start' },
                  }}
                >
                  <Typography component="div" variant="overline" sx={{ fontWeight: 800, color: 'text.primary' }}>
                    {list.headline}
                  </Typography>

                  {list.children.map((link) => {
                    const isExternalOrMail =
                      link.href.startsWith('mailto:') || link.href.startsWith('http');

                    return (
                      <Link
                        key={link.name}
                        component={isExternalOrMail ? 'a' : RouterLink}
                        href={link.href}
                        color="inherit"
                        variant="body2"
                        sx={{
                          minHeight: 40,
                          py: 0.5,
                          display: 'inline-flex',
                          alignItems: 'center',
                          color: 'text.secondary',
                          transition: 'color 0.2s',
                          '&:hover': { color: 'primary.main' },
                        }}
                      >
                        {link.name}
                      </Link>
                    );
                  })}
                </Stack>
              ))}
            </Stack>
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: 6,
            p: 2,
            borderRadius: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.neutral',
          }}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.6 }}>
            <strong>Disclaimer:</strong> GamerBase is strictly informational. We do not host, distribute, or promote any download links, crack files, or copyrighted software. All DRM, release group, and telemetry entries are published solely for PC compatibility tracking and educational reference.
          </Typography>
        </Box>

        <Typography variant="body2" sx={{ mt: 3, color: 'text.secondary' }}>
          © 2026 GamerBase (gamerbase.co). All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}

// ----------------------------------------------------------------------

export function HomeFooter({ sx }) {
  return <Footer sx={sx} />;
}
