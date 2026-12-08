import 'src/global.css';

import Script from 'next/script';

import { CONFIG } from 'src/config-global';
import { primary } from 'src/theme/core/palette';
import { LocalizationProvider } from 'src/locales';
import { I18nProvider } from 'src/locales/i18n-provider';
import { ThemeProvider } from 'src/theme/theme-provider';
import { getInitColorSchemeScript } from 'src/theme/color-scheme-script';

import { Snackbar } from 'src/components/snackbar';
import { ProgressBar } from 'src/components/progress-bar';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { SettingsDrawer, defaultSettings, SettingsProvider } from 'src/components/settings';

import { WebSiteJsonLd, OrganizationJsonLd } from 'src/components/seo/schema-markup';

import { AuthProvider } from 'src/auth/context/jwt';
import { HardwareProbeProvider } from 'src/context/hardware-probe-context';

// ----------------------------------------------------------------------

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: primary.main,
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://gamerbase.co';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'GamerBase — PC Game Specs, System Requirements & FPS Benchmarks',
    template: '%s | GamerBase',
  },
  description:
    'Check PC system requirements, compare real community FPS benchmarks, fix stutters, and track PC game DRM status in one place.',
  keywords: [
    'GamerBase',
    'PC Game System Requirements',
    'Can I Run It',
    'PC FPS Benchmarks',
    'GPU Bottleneck Calculator',
    'PC Game DRM Tracker',
    'Anti-Cheat Compatibility',
    'PC Gaming Database',
  ],
  authors: [{ name: 'GamerBase', url: SITE_URL }],
  creator: 'GamerBase',
  publisher: 'GamerBase',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${SITE_URL}/`,
    siteName: 'GamerBase',
    title: 'GamerBase — PC Game Specs, System Requirements & FPS Benchmarks',
    description:
      'Check PC system requirements, compare real community FPS benchmarks, fix stutters, and track PC game DRM status in one place.',
    images: [
      {
        url: `${SITE_URL}/icon-512.png`,
        width: 512,
        height: 512,
        alt: 'GamerBase — PC Game Database & Benchmarks',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GamerBase — PC Game Specs, System Requirements & FPS Benchmarks',
    description:
      'Check PC system requirements, compare real community FPS benchmarks, fix stutters, and track PC game DRM status in one place.',
    images: ['/icon-512.png'],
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
      { url: '/favicon.ico', sizes: '48x48 32x32 16x16', type: 'image/x-icon' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <WebSiteJsonLd />
        <OrganizationJsonLd />
        <link rel="preconnect" href="https://images.igdb.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.igdb.com" />
        <link rel="dns-prefetch" href="https://thumb.wikimedia.org" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        {/* Canonical Favicon and Web App Manifest links */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="apple-mobile-web-app-title" content="GamerBase" />
        <meta name="application-name" content="GamerBase" />
        {/* Google Analytics (gtag.js) */}
        <Script
          strategy="lazyOnload"
          src="https://www.googletagmanager.com/gtag/js?id=G-64KBQTEWEE"
        />
        <Script
          id="google-analytics-gtag"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-64KBQTEWEE', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
      </head>
      <body>
        {getInitColorSchemeScript}

        <I18nProvider lang={undefined}>
          <LocalizationProvider>
            <AuthProvider>
              <HardwareProbeProvider>
                <SettingsProvider
                  settings={defaultSettings}
                  caches="localStorage"
                >
                  <ThemeProvider>
                    <MotionLazy>
                      <Snackbar />
                      <ProgressBar />
                      <SettingsDrawer />
                      {children}
                    </MotionLazy>
                  </ThemeProvider>
                </SettingsProvider>
              </HardwareProbeProvider>
            </AuthProvider>
          </LocalizationProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
