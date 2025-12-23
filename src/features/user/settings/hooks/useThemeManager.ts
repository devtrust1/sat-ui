// hooks/useThemeManager.ts
'use client';

import { useCallback } from 'react';
import { useTheme } from 'next-themes';

export const useThemeManager = (updateSettings: (settings: any) => Promise<void>) => {
  const { theme, setTheme } = useTheme();

  const handleThemeChange = useCallback(
    async (newTheme: 'light' | 'dark') => {
      setTheme(newTheme);
      await updateSettings({ theme: newTheme });
    },
    [setTheme, updateSettings]
  );

  return {
    theme,
    handleThemeChange,
  };
};
