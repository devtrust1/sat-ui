'use client';

import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';

/**
 * UserThemeProvider
 * Fetches user settings from backend API and applies accent color and font size
 * ONLY for user routes (not admin routes) by setting CSS custom properties on the document root
 */
export function UserThemeProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<any>(null);

  // Check if current route is an admin route
  const isAdminRoute = pathname?.includes('/admin');

  // Ensure component is mounted (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Get settings from React Query cache
  useEffect(() => {
    if (!mounted) return;

    const updateSettingsFromCache = () => {
      const cachedData = queryClient.getQueryData<any>(['currentUser']);
      if (cachedData?.settings) {
        // Use setTimeout to avoid setState during render
        setTimeout(() => setSettings(cachedData.settings), 0);
      }
    };

    // Initial read from cache
    updateSettingsFromCache();

    // Subscribe to cache changes
    const unsubscribe = queryClient.getQueryCache().subscribe(() => {
      updateSettingsFromCache();
    });

    return () => unsubscribe();
  }, [mounted, queryClient]);

  // Listen for immediate settings updates (before /me refetch completes)
  useEffect(() => {
    if (!mounted) return;

    const handleSettingsUpdate = (event: CustomEvent) => {
      if (event.detail) {
        setSettings((prev: any) => ({ ...prev, ...event.detail }));
      }
    };

    window.addEventListener('userSettingsUpdated', handleSettingsUpdate as EventListener);
    return () =>
      window.removeEventListener('userSettingsUpdated', handleSettingsUpdate as EventListener);
  }, [mounted]);

  // Apply theme when settings change
  // ONLY apply theme for non-admin routes
  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;

    // Don't apply user theme settings on admin routes
    if (isAdminRoute) {
      // Reset to defaults for admin
      applyAccentColor('cyan');
      applyFontSize('medium');
      return;
    }

    // Apply accent color from backend
    if (settings?.accentColor) {
      applyAccentColor(settings.accentColor);
    } else {
      // Apply default accent color (matches backend default)
      applyAccentColor('cyan');
    }

    // Apply font size from backend
    if (settings?.fontSize) {
      applyFontSize(settings.fontSize);
    } else {
      // Apply default font size (matches backend default)
      applyFontSize('medium');
    }
  }, [mounted, isAdminRoute, settings?.accentColor, settings?.fontSize]);

  return <>{children}</>;
}

/**
 * Apply accent color theme
 */
function applyAccentColor(color: string) {
  const root = document.documentElement;

  // Define accent color palettes
  const accentColors: Record<
    string,
    { primary: string; ring: string; light: string; dark: string }
  > = {
    cyan: {
      primary: '#06b6d4', // cyan-500
      ring: '#06b6d4',
      light: '#cffafe', // cyan-100
      dark: '#0e7490', // cyan-700
    },
    blue: {
      primary: '#3b82f6', // blue-500
      ring: '#3b82f6',
      light: '#dbeafe', // blue-100
      dark: '#1d4ed8', // blue-700
    },
    green: {
      primary: '#10b981', // green-500
      ring: '#10b981',
      light: '#d1fae5', // green-100
      dark: '#047857', // green-700
    },
    purple: {
      primary: '#8b5cf6', // purple-500
      ring: '#8b5cf6',
      light: '#ede9fe', // purple-100
      dark: '#6d28d9', // purple-700
    },
    pink: {
      primary: '#ec4899', // pink-500
      ring: '#ec4899',
      light: '#fce7f3', // pink-100
      dark: '#be185d', // pink-700
    },
    orange: {
      primary: '#f97316', // orange-500
      ring: '#f97316',
      light: '#ffedd5', // orange-100
      dark: '#c2410c', // orange-700
    },
    teal: {
      primary: '#14b8a6', // teal-500
      ring: '#14b8a6',
      light: '#ccfbf1', // teal-100
      dark: '#0f766e', // teal-700
    },
  };

  const selectedColor = accentColors[color] || accentColors.cyan;

  // Apply CSS custom properties
  root.style.setProperty('--color-primary', selectedColor.primary);
  root.style.setProperty('--color-ring', selectedColor.ring);
  root.style.setProperty('--color-brand-primary', selectedColor.primary);

  // For light mode accent backgrounds
  root.style.setProperty('--color-accent-light', selectedColor.light);

  // For dark mode or hover states
  root.style.setProperty('--color-accent-dark', selectedColor.dark);

  // Update data attribute for potential CSS targeting
  root.setAttribute('data-accent-color', color);

  console.log(`Applied accent color: ${color}`);
}

/**
 * Apply font size scaling
 */
function applyFontSize(size: string) {
  const root = document.documentElement;

  // Define font size values in percentage
  const fontSizeValues: Record<string, string> = {
    small: '87.5%', // 14px if base is 16px
    medium: '100%', // 16px (default)
    large: '112.5%', // 18px if base is 16px
  };

  const fontSize = fontSizeValues[size] || '100%';

  // Apply font size directly to html element
  // This scales all rem-based font sizes throughout the app
  root.style.fontSize = fontSize;

  // Update data attribute for potential CSS targeting
  root.setAttribute('data-font-size', size);

  console.log(`Applied font size: ${size} (${fontSize})`);
}
