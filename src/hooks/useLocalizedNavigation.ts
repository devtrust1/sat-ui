import { usePathname, useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { SUPPORTED_LOCALES } from '@/config/locales';

const supportedLocales = SUPPORTED_LOCALES;

export function useLocalizedNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  // Extract current locale from pathname (e.g., /en/home -> en)
  const segments = pathname.split('/').filter(Boolean);
  const currentLocale =
    segments.length > 0 && supportedLocales.includes(segments[0] as any) ? segments[0] : 'en';

  /**
   * Get a localized path by replacing or adding the locale
   * @param path - The path with or without locale
   * @param locale - Optional locale to use (defaults to currentLocale)
   * @returns Localized path with the specified locale
   */
  const getLocalizedPath = useCallback(
    (path: string, locale?: string): string => {
      const targetLocale = locale || currentLocale;
      const pathSegments = path.split('/').filter(Boolean);

      // If the first segment is a supported locale, replace it
      if (pathSegments.length > 0 && supportedLocales.includes(pathSegments[0] as any)) {
        pathSegments[0] = targetLocale;
      } else {
        // Otherwise, prepend the locale
        pathSegments.unshift(targetLocale);
      }

      return `/${pathSegments.join('/')}`;
    },
    [currentLocale]
  );

  /**
   * Navigate to a path with automatic locale handling
   * @param path - The path with or without locale
   * @param locale - Optional locale to use
   */
  const navigate = useCallback(
    (path: string, locale?: string) => {
      router.push(getLocalizedPath(path, locale));
    },
    [router, getLocalizedPath]
  );

  /**
   * Replace current route with a new path (no history entry)
   * @param path - The path with or without locale
   * @param locale - Optional locale to use
   */
  const replace = useCallback(
    (path: string, locale?: string) => {
      router.replace(getLocalizedPath(path, locale));
    },
    [router, getLocalizedPath]
  );

  /**
   * Navigate back in history
   */
  const back = useCallback(() => {
    router.back();
  }, [router]);

  /**
   * Refresh the current route
   */
  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  return {
    navigate,
    replace,
    back,
    refresh,
    currentLocale,
    getLocalizedPath,
    pathname,
  };
}
