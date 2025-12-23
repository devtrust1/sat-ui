/**
 * Centralized locale configuration
 * Single source of truth for all supported locales and display information
 */

export const SUPPORTED_LOCALES = ['en', 'es', 'hi', 'zh'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LANGUAGE_DISPLAY_MAP = {
  en: { label: 'English', flag: '🇺🇸' },
  es: { label: 'Español', flag: '🇪🇸' },
  hi: { label: 'हिन्दी', flag: '🇮🇳' },
  zh: { label: '中文', flag: '🇨🇳' },
} as const;

export const DEFAULT_LOCALE: Locale = 'en';
