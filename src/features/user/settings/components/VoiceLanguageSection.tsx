// components/settings/VoiceLanguageSection.tsx
'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Select } from '@/components/ui/select';
import { SETTINGS_OPTIONS } from '@/lib/constants/settingsOptions';

interface VoiceLanguageSectionProps {
  languageOptions: Array<{ value: string; label: string }>;
  currentLocale: string;
  voiceType: string;
  speechSpeed: string;
  onLanguageChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onVoiceTypeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onSpeechSpeedChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export const VoiceLanguageSection = React.memo<VoiceLanguageSectionProps>(
  ({
    languageOptions,
    currentLocale,
    // voiceType,
    speechSpeed,
    onLanguageChange,
    // onVoiceTypeChange,
    onSpeechSpeedChange,
  }) => {
    const t = useTranslations();

    // Translate voiceType options
    // const translatedVoiceTypes = SETTINGS_OPTIONS.voiceTypes.map((option) => ({
    //   value: option.value,
    //   label: t(option.labelKey),
    // }));

    return (
      <div className="border-border bg-card rounded-xl border p-8 shadow-sm">
        <h3 className="text-card-foreground mb-6 text-xl font-semibold">
          {t('settings.voiceLanguage')}
        </h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-2">
          <Select
            label={t('settings.language')}
            options={languageOptions}
            value={currentLocale}
            onChange={onLanguageChange}
          />
          {/* <Select
            label={t('settings.voiceType')}
            options={translatedVoiceTypes}
            value={voiceType}
            onChange={onVoiceTypeChange}
          /> */}
          <Select
            label={t('settings.speechSpeed')}
            options={SETTINGS_OPTIONS.speechSpeeds}
            value={speechSpeed}
            onChange={onSpeechSpeedChange}
          />
        </div>
      </div>
    );
  }
);

VoiceLanguageSection.displayName = 'VoiceLanguageSection';
