'use client';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  StatsOverview,
  AISettingsSection,
  LanguagesSection,
  PrivacySection,
} from '@/features/admin/components';
import {
  AISettingsSkeleton,
  LanguagesSkeleton,
  PrivacySkeleton,
} from '@/features/admin/components';
import { useAdminSettingsStore } from '@/features/admin/store/adminSettingsStore';
import { adminApi } from '@/features/admin/api/adminApi';

/**
 * Admin Dashboard Page
 *
 * Refactored with best practices:
 * - Separated into reusable components
 * - State management with Zustand
 * - API integration for persistence
 * - Theme variables for consistent styling
 * - Clean, maintainable code structure
 * - Individual skeleton loaders for each section
 */
export default function AdminPage() {
  const t = useTranslations();
  const loadSettings = useAdminSettingsStore((state) => state.loadSettings);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load settings from API on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoadingSettings(true);
        const settings = await adminApi.getSettings();
        loadSettings(settings);
      } catch (err) {
        console.error('Failed to load admin settings:', err);
        setError('Failed to load settings');
      } finally {
        setIsLoadingSettings(false);
      }
    };

    fetchSettings();
  }, [loadSettings]);

  if (error) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center">
        <div className="border-destructive bg-destructive/10 rounded-xl border p-6 text-center">
          <p className="text-destructive">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary text-primary-foreground hover:bg-primary/90 mt-4 rounded-lg px-4 py-2"
          >
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <div className="mx-auto max-w-screen-2xl px-4 py-6">
        {/* Page Title */}
        <h1 className="text-foreground mb-8 text-center text-4xl font-bold">{t('admin.title')}</h1>

        {/* Stats Overview - Has its own loading state via React Query */}
        <StatsOverview />

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* AI Settings */}
          {isLoadingSettings ? <AISettingsSkeleton /> : <AISettingsSection />}

          {/* Language Settings */}
          {isLoadingSettings ? <LanguagesSkeleton /> : <LanguagesSection />}

          {/* Privacy & Data Retention */}
          {isLoadingSettings ? <PrivacySkeleton /> : <PrivacySection />}
        </div>
      </div>
    </div>
  );
}
