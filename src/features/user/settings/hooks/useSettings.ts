// hooks/useSettings.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi, UserSettings } from '../../api/userApi';

export const useSettings = () => {
  const queryClient = useQueryClient();

  // Get settings from currentUser query (shares cache with dashboard layout)
  const { data: settings, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const userData = await userApi.getCurrentUser();
      return userData;
    },
    staleTime: 5 * 60 * 1000,
    select: (data: any) => data?.settings || null,
  });

  const [localSettings, setLocalSettings] = useState({
    voiceType: '',
    speechSpeed: '',
    accentColor: '',
    language: 'en',
  });

  useEffect(() => {
    if (settings) {
      setLocalSettings({
        voiceType: settings.voiceType || '',
        speechSpeed: settings.speechSpeed || '',
        accentColor: settings.accentColor || '',
        language: settings.language || 'en',
      });
    }
  }, [settings]);

  // Update settings - call API then invalidate query to refetch /me
  const updateSettings = useCallback(
    async (updates: Partial<UserSettings>, skipInvalidation = false) => {
      // Optimistically update local state
      setLocalSettings((prev) => ({ ...prev, ...updates }));

      // Dispatch event for theme updates immediately
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('userSettingsUpdated', {
            detail: settings ? { ...settings, ...updates } : updates,
          })
        );
      }

      try {
        // Call settings API
        await userApi.updateUserSettings(updates);
        // On success, invalidate currentUser query to refetch /me
        // Skip invalidation for language changes since route change will refetch anyway
        if (!skipInvalidation) {
          queryClient.invalidateQueries({ queryKey: ['currentUser'] });
        }
      } catch (error) {
        console.error('Failed to update settings:', error);
        throw error;
      }
    },
    [queryClient, settings]
  );

  const setFontSize = useCallback(
    async (fontSize: 'small' | 'medium' | 'large') => {
      await updateSettings({ fontSize });
    },
    [updateSettings]
  );

  const updateLanguage = useCallback(
    async (language: string) => {
      // Skip invalidation since route change will trigger a fresh fetch anyway
      await updateSettings({ language }, true);
    },
    [updateSettings]
  );

  const updateVoiceType = useCallback(
    async (voiceType: string) => {
      await updateSettings({ voiceType });
    },
    [updateSettings]
  );

  const updateSpeechSpeed = useCallback(
    async (speechSpeed: string) => {
      await updateSettings({ speechSpeed });
    },
    [updateSettings]
  );

  const updateAccentColor = useCallback(
    async (accentColor: string) => {
      await updateSettings({ accentColor });
    },
    [updateSettings]
  );

  const updateFontSizeHandler = useCallback(
    async (fontSize: 'small' | 'medium' | 'large') => {
      await setFontSize(fontSize);
    },
    [setFontSize]
  );

  return {
    settings,
    isLoading,
    localSettings,
    updateLanguage,
    updateVoiceType,
    updateSpeechSpeed,
    updateAccentColor,
    updateFontSizeHandler,
    updateSettings,
  };
};
