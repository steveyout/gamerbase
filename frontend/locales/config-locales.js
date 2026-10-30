export const fallbackLng = 'en';
export const languages = ['en', 'es', 'de', 'fr', 'pt', 'ru', 'cn', 'ja', 'ar', 'vi'];
export const defaultNS = 'common';
export const cookieName = 'i18next';

// ----------------------------------------------------------------------

export function i18nOptions(lng, ns = defaultNS) {
  return {
    ...(lng ? { lng } : {}),
    fallbackLng,
    ns,
    defaultNS,
    fallbackNS: defaultNS,
    supportedLngs: languages,
    detection: {
      order: ['cookie', 'localStorage', 'navigator'],
      lookupCookie: cookieName,
      lookupLocalStorage: 'i18nextLng',
      caches: ['cookie', 'localStorage'],
    },
  };
}

// ----------------------------------------------------------------------

export const changeLangMessages = {
  en: {
    success: 'Language has been changed!',
    error: 'Error changing language!',
    loading: 'Loading...',
  },
  es: {
    success: '¡El idioma ha sido cambiado!',
    error: '¡Error al cambiar de idioma!',
    loading: 'Cargando...',
  },
  de: {
    success: 'Sprache wurde geändert!',
    error: 'Fehler beim Ändern der Sprache!',
    loading: 'Wird geladen...',
  },
  fr: {
    success: 'La langue a été changée!',
    error: 'Erreur lors du changement de langue!',
    loading: 'Chargement...',
  },
  pt: {
    success: 'O idioma foi alterado!',
    error: 'Erro ao alterar o idioma!',
    loading: 'Carregando...',
  },
  ru: {
    success: 'Язык успешно изменен!',
    error: 'Ошибка при смене языка!',
    loading: 'Загрузка...',
  },
  cn: {
    success: '语言已更改！',
    error: '更改语言时出错！',
    loading: '加载中...',
  },
  ja: {
    success: '言語が変更されました！',
    error: '言語の変更中にエラーが発生しました！',
    loading: '読み込み中...',
  },
  ar: {
    success: 'تم تغيير اللغة!',
    error: 'خطأ في تغيير اللغة!',
    loading: 'جارٍ التحميل...',
  },
  vi: {
    success: 'Ngôn ngữ đã được thay đổi!',
    error: 'Lỗi khi thay đổi ngôn ngữ!',
    loading: 'Đang tải...',
  },
};
