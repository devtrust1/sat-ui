export const i18n = {
  locales: ['en', 'es', 'hi', 'zh'],
  defaultLocale: 'en',
  localePrefix: 'always',
} as const;

export type Locale = (typeof i18n)['locales'][number];
