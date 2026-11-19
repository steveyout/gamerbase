import 'src/global.css';

import Script from 'next/script';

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
    default: 'GamerBase - PC Game Database, System Requirements & Benchmarks',
    template: '%s | GamerBase',
  },
  description:
    'Check PC system requirements against your hardware, browse community FPS benchmarks, track DRM status, and plan PC upgrades.',
  keywords: [
    'PC Gaming',
    'Can I Run It',
    'System Requirements',
    'Hardware Compatibility',
    'GPU Benchmarks',
    'CPU Bottleneck Calculator',
    'PSU Calculator',
    'PC DRM Database',
    'Anti-Cheat Compatibility',
    'Denuvo Status',
    'PC Gaming Community',
    'FPS Benchmarks',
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
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'GamerBase',
    title: 'GamerBase - PC Game Database, System Requirements & Benchmarks',
    description:
      'System requirement checks, community FPS benchmarks, PC hardware calculators, and game discussions.',
    images: [
      {
        url: '/icon-512.png',
        width: 512,
        height: 512,
        alt: 'GamerBase - PC Game Database & Benchmarks',
      },
      {
        url: '/assets/gamerbase-app-icon.jpg',
        width: 1200,
        height: 630,
        alt: 'GamerBase - PC Game Database & Benchmarks',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GamerBase - PC Game Database, System Requirements & Benchmarks',
    description:
      'Check PC specs, compare real FPS benchmarks, and join PC gaming discussions.',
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

export default async function RootLayout({ children }) {
  const lang = CONFIG.isStaticExport ? 'en' : await detectLanguage();

  const settings = CONFIG.isStaticExport ? defaultSettings : await detectSettings();

  return (
    <html lang={lang ?? 'en'} suppressHydrationWarning>
      <head>
        <WebSiteJsonLd />
        <OrganizationJsonLd />
        {/* Canonical Favicon and Web App Manifest links */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="apple-mobile-web-app-title" content="GamerBase" />
        <meta name="application-name" content="GamerBase" />
        {/* Google Analytics (gtag.js) */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-64KBQTEWEE"
        />
        <Script
          id="google-analytics-gtag"
          strategy="afterInteractive"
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

        <I18nProvider lang={CONFIG.isStaticExport ? undefined : lang}>
          <LocalizationProvider>
            <AuthProvider>
              <HardwareProbeProvider>
                <SettingsProvider
                  settings={settings}
                  caches={CONFIG.isStaticExport ? 'localStorage' : 'cookie'}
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
