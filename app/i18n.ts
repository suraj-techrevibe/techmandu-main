import type { InitOptions } from 'i18next';
import en from '../public/locales/en.json';

/** The store is English-only; strings are bundled so server and client match. */
export default {
  supportedLngs: ['en'],
  fallbackLng: 'en',
  lng: 'en',
  resources: { en: { translation: en } },
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
} satisfies InitOptions;
