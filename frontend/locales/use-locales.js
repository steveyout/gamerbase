'use client';

import dayjs from 'dayjs';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useRouter } from 'src/routes/hooks';
import { toast } from 'src/components/snackbar';

import { allLangs } from './all-langs';
import { fallbackLng, cookieName, changeLangMessages as messages } from './config-locales';

// ----------------------------------------------------------------------

export function useTranslate(ns = 'common') {
  const router = useRouter();

  const { t, i18n } = useTranslation(ns);

  const fallback = allLangs.find((lang) => lang.value === fallbackLng) || allLangs[0];

  const currentLang =
    allLangs.find((lang) => lang.value === (i18n.resolvedLanguage || i18n.language)) ?? fallback;

  const onChangeLang = useCallback(
    async (newLang) => {
      try {
        if (typeof document !== 'undefined') {
          document.cookie = `${cookieName}=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
          try {
            localStorage.setItem('i18nextLng', newLang);
          } catch (e) {
            // ignore storage errors
          }
        }

        const langChangePromise = i18n.changeLanguage(newLang);

        const currentMessages = messages[newLang] || messages.en;

        toast.promise(langChangePromise, {
          loading: currentMessages.loading,
          success: () => currentMessages.success,
          error: currentMessages.error,
        });

        const targetLang = allLangs.find((l) => l.value === newLang);
        if (targetLang) {
          try {
            dayjs.locale(targetLang.adapterLocale);
          } catch (e) {
            // fallback
          }
        }

        router.refresh();
      } catch (error) {
        console.error('Error changing language:', error);
      }
    },
    [i18n, router]
  );

  return {
    t,
    i18n,
    onChangeLang,
    currentLang,
  };
}
