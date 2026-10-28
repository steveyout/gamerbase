import 'src/global.css';

import { CONFIG } from 'src/config-global';
import { primary } from 'src/theme/core/palette';
import { LocalizationProvider } from 'src/locales';
import { detectLanguage } from 'src/locales/server';
import { I18nProvider } from 'src/locales/i18n-provider';
import { ThemeProvider } from 'src/theme/theme-provider';
import { getInitColorSchemeScript } from 'src/theme/color-scheme-script';

import { Snackbar } from 'src/components/snackbar';
import { ProgressBar } from 'src/components/progress-bar';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { detectSettings } from 'src/components/settings/server';
import { SettingsDrawer, defaultSettings, SettingsProvider } from 'src/components/settings';

import { CheckoutProvider } from 'src/sections/checkout/context';
import { WebSiteJsonLd } from 'src/components/seo/schema-markup';

import { AuthProvider as JwtAuthProvider } from 'src/auth/context/jwt';
import { AuthProvider as Auth0AuthProvider } from 'src/auth/context/auth0';
import { AuthProvider as AmplifyAuthProvider } from 'src/auth/context/amplify';
import { AuthProvider as SupabaseAuthProvider } from 'src/auth/context/supabase';
import { AuthProvider as FirebaseAuthProvider } from 'src/auth/context/firebase';

// ----------------------------------------------------------------------

const AuthProvider =
  (CONFIG.auth.method === 'amplify' && AmplifyAuthProvider) ||
  (CONFIG.auth.method === 'firebase' && FirebaseAuthProvider) ||
  (CONFIG.auth.method === 'supabase' && SupabaseAuthProvider) ||
  (CONFIG.auth.method === 'auth0' && Auth0AuthProvider) ||
  JwtAuthProvider;

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: primary.main,
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.gg';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'GamerBase - Gaming Intelligence & Hardware Compatibility Platform',
    template: '%s | GamerBase',
  },
  description:
    'All-in-one gaming intelligence: IMDb-style Game Database, "Can I Run It" compatibility engine, crowdsourced telemetry benchmarks, Reddit-style community discussions, and precision hardware calculators.',
  keywords: [
    'PC Gaming',
    'Can I Run It',
    'System Requirements',
    'Hardware Compatibility',
    'GPU Benchmarks',
    'CPU Bottleneck Calculator',
    'PSU Calculator',
    'DRM Crack Tracker',
    'Denuvo Status',
    'Gamer Community',
    'Framerate Telemetry',
  ],
  authors: [{ name: 'NexusArch', url: SITE_URL }],
  creator: 'GamerBase Intelligence Lab',
  publisher: 'GamerBase',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'GamerBase',
    title: 'GamerBase - Gaming Intelligence & Hardware Compatibility Platform',
    description:
      'Can I Run It compatibility engine, crowdsourced telemetry benchmarks, gamer discussions, and multi-tool calculators.',
    images: [
      {
        url: '/assets/gamerbase-app-icon.jpg',
        width: 1200,
        height: 630,
        alt: 'GamerBase - Gaming Intelligence Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GamerBase - Gaming Intelligence & Hardware Compatibility Platform',
    description:
      'Everything Your Rig Needs: System requirements, real-world benchmarks, and gamer discussions.',
    images: ['/assets/gamerbase-app-icon.jpg'],
    creator: '@GamerBaseGG',
    site: '@GamerBaseGG',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.svg?v=2', type: 'image/svg+xml' },
      { url: '/assets/gamerbase-favicon.jpg?v=2' },
      { url: '/favicon.ico?v=2' },
    ],
    apple: [
      { url: '/assets/gamerbase-app-icon.jpg?v=2' },
    ],
  },
};

export default async function RootLayout({ children }) {
  const lang = CONFIG.isStaticExport ? 'en' : await detectLanguage();

  const settings = CONFIG.isStaticExport ? defaultSettings : await detectSettings();

  return (
    <html lang={lang ?? 'en'} suppressHydrationWarning>
      <head>
        <WebSiteJsonLd />
      </head>
      <body>
        {getInitColorSchemeScript}

        <I18nProvider lang={CONFIG.isStaticExport ? undefined : lang}>
          <LocalizationProvider>
            <AuthProvider>
              <SettingsProvider
                settings={settings}
                caches={CONFIG.isStaticExport ? 'localStorage' : 'cookie'}
              >
                <ThemeProvider>
                  <MotionLazy>
                    <CheckoutProvider>
                      <Snackbar />
                      <ProgressBar />
                      <SettingsDrawer />
                      {children}
                    </CheckoutProvider>
                  </MotionLazy>
                </ThemeProvider>
              </SettingsProvider>
            </AuthProvider>
          </LocalizationProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
