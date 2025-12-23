'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { useUserDataStore } from '@/features/user/store/userDataStore';
import { Info } from 'lucide-react';

export const DataRetentionDisclaimer = React.memo(() => {
  const t = useTranslations();
  const { userData } = useUserDataStore();
  const settings = userData?.settings;

  // Don't show disclaimer if settings are not loaded
  if (!settings) return null;

  const { dataRetention, retentionDuration } = settings;

  // Determine the message to display
  let message = '';
  let bgColor = 'bg-blue-50 dark:bg-blue-900/20';
  let borderColor = 'border-blue-200 dark:border-blue-800';
  let textColor = 'text-blue-900 dark:text-blue-100';
  let iconColor = 'text-blue-600 dark:text-blue-400';

  if (!dataRetention || retentionDuration === 'never') {
    message = t('sessions.dataRetention.notSaving');
    bgColor = 'bg-amber-50 dark:bg-amber-900/20';
    borderColor = 'border-amber-200 dark:border-amber-800';
    textColor = 'text-amber-900 dark:text-amber-100';
    iconColor = 'text-amber-600 dark:text-amber-400';
  } else if (retentionDuration === '7') {
    message = t('sessions.dataRetention.deleteAfter7Days');
  } else if (retentionDuration === '30') {
    message = t('sessions.dataRetention.deleteAfter30Days');
  } else if (retentionDuration === '90') {
    message = t('sessions.dataRetention.deleteAfter90Days');
  } else {
    // Unknown retention duration, don't show anything
    return null;
  }

  return (
    <div className={`mt-4 flex items-start gap-3 rounded-lg border p-3 ${bgColor} ${borderColor}`}>
      <Info className={`mt-0.5 h-5 w-5 flex-shrink-0 ${iconColor}`} />
      <p className={`text-sm ${textColor}`}>{message}</p>
    </div>
  );
});

DataRetentionDisclaimer.displayName = 'DataRetentionDisclaimer';
