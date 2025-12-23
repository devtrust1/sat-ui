// hooks/useLocalization.ts
'use client';

import { useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { LANGUAGE_DISPLAY_MAP, SUPPORTED_LOCALES } from '@/config/locales';

export const useLocalization = (
  availableLanguages?: Array<{ enabled: boolean; code: string; name: string }>
) => {
  const { currentLocale, pathname } = useLocalizedNavigation();
  const router = useRouter();

  const languageOptions = useMemo(() => {
    if (availableLanguages?.length) {
      // Only show enabled languages
      const enabledLangs = availableLanguages.filter((lang) => lang.enabled);
      if (enabledLangs.length > 0) {
        return enabledLangs.map((lang) => {
          const display = LANGUAGE_DISPLAY_MAP[lang.code as keyof typeof LANGUAGE_DISPLAY_MAP] || {
            label: lang.name,
            flag: '',
          };
          return {
            value: String(lang.code),
            label: `${display.label} ${display.flag}`,
          };
        });
      }
    }

    return [
      { value: 'en', label: 'English (🇺🇸)' },
      { value: 'es', label: 'Español (🇪🇸)' },
      { value: 'hi', label: 'हिन्दी (🇮🇳)' },
      { value: 'zh', label: '中文 (🇨🇳)' },
    ];
  }, [availableLanguages]);

  const handleLanguageChange = useCallback(
    (newLocale: string) => {
      const segments = pathname.split('/').filter(Boolean);

      if (SUPPORTED_LOCALES.includes(segments[0] as any)) {
        segments.shift();
      }

      const basePath = segments.length > 0 ? '/' + segments.join('/') : '';
      const newPathname = `/${newLocale}${basePath}`;
      router.replace(newPathname);
    },
    [pathname, router]
  );

  return {
    currentLocale,
    languageOptions,
    handleLanguageChange,
  };
};
