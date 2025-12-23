import { getRequestConfig } from 'next-intl/server';
import { SUPPORTED_LOCALES, type Locale } from '@/config/locales';

export const locales = SUPPORTED_LOCALES;
export type { Locale };

export default getRequestConfig(async ({ requestLocale }) => {
  // This typically corresponds to the `[locale]` segment
  let locale = await requestLocale;

  // Ensure that the incoming locale is valid
  if (!locale || !locales.includes(locale as Locale)) {
    locale = 'en';
  }

  try {
    const messages = (await import(`@/locales/${locale}/common.json`)).default;
    return {
      locale,
      messages,
    };
  } catch (error) {
    console.error('Error loading messages for locale:', locale, error);

    // Fallback to English
    const messages = (await import(`@/locales/en/common.json`)).default;
    return {
      locale: 'en',
      messages,
    };
  }
});
