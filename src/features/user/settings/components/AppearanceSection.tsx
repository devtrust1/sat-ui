// components/settings/AppearanceSection.tsx
'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Sun, Moon } from 'lucide-react';
import { Select } from '@/components/ui/select';
import { ToggleGroup } from '@/components/ui/ToggleGroup';
import { cn } from '@/lib/utils';
import { SETTINGS_OPTIONS } from '@/lib/constants/settingsOptions';

interface AppearanceSectionProps {
  theme: string | undefined;
  accentColor: string;
  fontSize: string;
  onThemeChange: (newTheme: 'light' | 'dark') => void;
  onAccentColorChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onFontSizeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export const AppearanceSection = React.memo<AppearanceSectionProps>(
  ({ theme, accentColor, fontSize, onThemeChange, onAccentColorChange, onFontSizeChange }) => {
    const t = useTranslations();

    // Translate accentColor and fontSize options
    const translatedAccentColors = SETTINGS_OPTIONS.accentColors.map((option) => ({
      value: option.value,
      label: t(option.labelKey),
    }));

    const translatedFontSizes = SETTINGS_OPTIONS.fontSizes.map((option) => ({
      value: option.value,
      label: t(option.labelKey),
    }));

    return (
      <div className="border-border bg-card rounded-xl border p-8 shadow-sm">
        <h3 className="text-card-foreground mb-6 text-xl font-semibold">
          {t('settings.appearance')}
        </h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          <div>
            <label className="text-muted-foreground mb-2 block text-sm font-medium">
              {t('settings.theme')}
            </label>
            <ToggleGroup>
              <button
                onClick={() => onThemeChange('light')}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 px-6 py-3 text-sm font-medium transition-all duration-200',
                  theme === 'light'
                    ? 'bg-teal-500 text-white shadow-sm'
                    : 'bg-transparent text-gray-500 hover:text-gray-700'
                )}
              >
                <Sun size={16} />
                {t('settings.themes.light')}
              </button>
              <button
                onClick={() => onThemeChange('dark')}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 px-6 py-3 text-sm font-medium transition-all duration-200',
                  theme === 'dark'
                    ? 'bg-teal-500 text-white shadow-sm'
                    : 'bg-transparent text-gray-500 hover:text-gray-700'
                )}
              >
                <Moon size={16} />
                {t('settings.themes.dark')}
              </button>
            </ToggleGroup>
          </div>

          <Select
            label={t('settings.accentColor')}
            options={translatedAccentColors}
            value={accentColor}
            onChange={onAccentColorChange}
          />
          <Select
            label={t('settings.fontSize')}
            options={translatedFontSizes}
            value={fontSize}
            onChange={onFontSizeChange}
          />
        </div>
      </div>
    );
  }
);

AppearanceSection.displayName = 'AppearanceSection';
