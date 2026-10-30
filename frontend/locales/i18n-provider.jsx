'use client';

import i18next from 'i18next';
import { useEffect } from 'react';
import resourcesToBackend from 'i18next-resources-to-backend';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next, I18nextProvider as Provider } from 'react-i18next';

import { localStorageGetItem } from 'src/utils/storage-available';
import { CONFIG } from 'src/config-global';

import { i18nOptions, fallbackLng, cookieName } from './config-locales';

// ----------------------------------------------------------------------

function getInitialLang() {
  if (typeof window === 'undefined') return fallbackLng;
  const fromStorage = localStorageGetItem('i18nextLng');
  if (fromStorage) return fromStorage;
  const cookieMatch = document.cookie.match(new RegExp(`(^| )${cookieName}=([^;]+)`));
  if (cookieMatch) return cookieMatch[2];
  return fallbackLng;
}

if (!i18next.isInitialized) {
  i18next
    .use(LanguageDetector)
    .use(initReactI18next)
    .use(resourcesToBackend((lang, ns) => import(`./langs/${lang}/${ns}.json`)))
    .init(i18nOptions());
}

// ----------------------------------------------------------------------

export function I18nProvider({ lang, children }) {
  useEffect(() => {
    const active = lang || getInitialLang();
    if (active && i18next.language !== active) {
      i18next.changeLanguage(active);
    }
  }, [lang]);

  return <Provider i18n={i18next}>{children}</Provider>;
}
