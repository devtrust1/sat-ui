import { format, intervalToDuration } from 'date-fns';

export const formatDuration = (seconds: number): string => {
  if (seconds <= 0) return '0s';

  const duration = intervalToDuration({ start: 0, end: seconds * 1000 });
  const parts: string[] = [];

  if (duration.hours && duration.hours > 0) {
    parts.push(`${duration.hours}h`);
  }

  if (duration.minutes !== undefined && duration.minutes >= 0) {
    // Always show minutes with leading zero if hours exist
    if (duration.hours && duration.hours > 0) {
      parts.push(`${String(duration.minutes).padStart(2, '0')}m`);
    } else if (duration.minutes > 0) {
      parts.push(`${duration.minutes}m`);
    }
  }

  // Always show seconds
  if (duration.seconds !== undefined) {
    // Add leading zero if minutes or hours exist
    if (parts.length > 0) {
      parts.push(`${String(duration.seconds).padStart(2, '0')}s`);
    } else {
      parts.push(`${duration.seconds}s`);
    }
  }

  return parts.join(' ') || '0s';
};

/**
 * @deprecated Use formatDateLocalized instead for proper i18n support
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();

  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return 'Today';
  } else if (diffInDays === 1) {
    return 'Yesterday';
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
};

/**
 * Format date with localization support
 * @param dateString ISO date string
 * @param t Translation function from useTranslations()
 * @param locale Optional locale code for date formatting (en, es, hi, zh)
 * @returns Localized date string
 */
export const formatDateLocalized = (dateString: string, t: any, locale?: string): string => {
  const date = new Date(dateString);
  const now = new Date();

  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) {
    return t('sessions.today');
  } else if (diffInDays === 1) {
    return t('sessions.yesterday');
  } else if (diffInDays < 7) {
    return t('sessions.daysAgo', { days: diffInDays });
  } else {
    // Use locale-specific date formatting
    const localeMap: Record<string, string> = {
      en: 'en-US',
      es: 'es-ES',
      hi: 'hi-IN',
      zh: 'zh-CN',
    };
    const dateLocale = locale ? localeMap[locale] || 'en-US' : undefined;
    return date.toLocaleDateString(dateLocale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
};

export const getFormattedTimestamp = (): string => {
  return format(new Date(), 'HH:mm:ss');
};

/**
 * Returns full date + time like "2025-11-01 14:35:22"
 */
export const getFullDateTime = (): string => {
  return format(new Date(), 'yyyy-MM-dd HH:mm:ss');
};
