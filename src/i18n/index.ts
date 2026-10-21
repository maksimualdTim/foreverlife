import i18next, { type i18n as I18n } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { defaultLocale, type Locale, locales } from './config';
import kk from './locales/kk';
import ru from './locales/ru';
import uz from './locales/uz';

const resources = {
  ru: { translation: ru },
  uz: { translation: uz },
  kk: { translation: kk },
};

/**
 * A translation instance for one render tree. The server renders requests in
 * different languages concurrently, so every request gets its own instance.
 */
export function createI18n(locale: Locale): I18n {
  const instance = i18next.createInstance();

  void instance.use(initReactI18next).init({
    resources,
    lng: locale,
    fallbackLng: defaultLocale,
    supportedLngs: [...locales],
    initAsync: false,
    interpolation: { escapeValue: false },
    returnNull: false,
  });

  return instance;
}

/** The browser's active instance, for code outside React (API calls). */
let active: I18n = createI18n(defaultLocale);

export function setActiveI18n(instance: I18n): void {
  active = instance;
}

const i18n = {
  get language(): string {
    return active.language;
  },
  t: ((...args: Parameters<I18n['t']>) => active.t(...args)) as I18n['t'],
};

export default i18n;
