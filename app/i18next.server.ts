import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import i18nConfig from './i18n';

const i18next = createInstance();
const ready = i18next.use(initReactI18next).init(i18nConfig);

/** The server's i18next instance, for `<I18nextProvider>` in entry.server. */
export async function getI18nextServer() {
  await ready;
  return i18next;
}

/** A `t` function for loaders and actions. */
export async function getFixedT(_request?: Request) {
  await ready;
  return i18next.getFixedT('en');
}
