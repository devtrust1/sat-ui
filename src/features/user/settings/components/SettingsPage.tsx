'use client';

import React, { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { UserSettingsSkeleton } from './UserSettingsSkeleton';
import { useSettings } from '../hooks/useSettings';
import { useLocalization } from '../hooks/useLocalization';
import { useThemeManager } from '../hooks/useThemeManager';
import { VoiceLanguageSection } from './VoiceLanguageSection';
import { AppearanceSection } from './AppearanceSection';
import { DataPrivacySection } from './DataPrivacySection';

export default function SettingsPage() {
  const t = useTranslations();

  const {
    settings,
    isLoading,
    localSettings,
    updateLanguage,
    updateVoiceType,
    updateSpeechSpeed,
    updateAccentColor,
    updateFontSizeHandler,
    updateSettings,
  } = useSettings();

  const { languageOptions, handleLanguageChange } = useLocalization(settings?.availableLanguages);

  // Use user's saved language from settings, not URL locale
  const currentLocale = settings?.language || 'en';

  const { theme, handleThemeChange } = useThemeManager(updateSettings);

  // Memoized event handlers to prevent unnecessary re-renders
  const handleLanguageChangeEvent = useCallback(
    async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newLocale = e.target.value;

      try {
        // First update the backend with the new language
        await updateLanguage(newLocale);
      } catch (err) {
        console.error('Failed to update language in backend:', err);
      }

      // Then change the route (this will cause a page navigation which fetches /me once)
      handleLanguageChange(newLocale);
    },
    [handleLanguageChange, updateLanguage]
  );

  const handleVoiceTypeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      updateVoiceType(e.target.value);
    },
    [updateVoiceType]
  );

  const handleSpeechSpeedChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      updateSpeechSpeed(e.target.value);
    },
    [updateSpeechSpeed]
  );

  const handleAccentColorChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      updateAccentColor(e.target.value);
    },
    [updateAccentColor]
  );

  const handleFontSizeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newSize = e.target.value as 'small' | 'medium' | 'large';
      updateFontSizeHandler(newSize);
    },
    [updateFontSizeHandler]
  );

  // Only show skeleton during initial load when no settings exist
  if (isLoading && !settings) {
    return <UserSettingsSkeleton />;
  }

  return (
    <div className="mx-auto max-w-screen-2xl">
      <h2 className="text-foreground mb-12 text-center text-4xl font-bold">
        {t('settings.title')}
      </h2>

      <div className="space-y-8">
        <VoiceLanguageSection
          languageOptions={languageOptions}
          currentLocale={currentLocale}
          voiceType={localSettings.voiceType}
          speechSpeed={localSettings.speechSpeed}
          onLanguageChange={handleLanguageChangeEvent}
          onVoiceTypeChange={handleVoiceTypeChange}
          onSpeechSpeedChange={handleSpeechSpeedChange}
        />

        <AppearanceSection
          theme={theme}
          accentColor={localSettings.accentColor}
          fontSize={settings?.fontSize || 'medium'}
          onThemeChange={handleThemeChange}
          onAccentColorChange={handleAccentColorChange}
          onFontSizeChange={handleFontSizeChange}
        />

        <DataPrivacySection />
      </div>
    </div>
  );
}
