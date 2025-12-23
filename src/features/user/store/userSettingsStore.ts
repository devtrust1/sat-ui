import { create } from 'zustand';
import { userApi, UserSettings } from '../api/userApi';
import { useUserDataStore } from './userDataStore';

interface UserSettingsState {
  settings: UserSettings | null;
  isLoading: boolean;
  error: string | null;

  loadSettings: () => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  setLanguage: (language: 'en' | 'es' | 'hi' | 'zh') => Promise<void>;
  setTheme: (theme: 'light' | 'dark' | 'auto') => Promise<void>;
  setFontSize: (fontSize: 'small' | 'medium' | 'large') => Promise<void>;
  setDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  setVoiceType: (voiceType: string) => Promise<void>;
  setSpeechSpeed: (speechSpeed: string) => Promise<void>;
  setAccentColor: (accentColor: string) => Promise<void>;
  updateStudyGoal: (hours: number) => Promise<void>;
  updatePreferredSubjects: (subjects: string[]) => Promise<void>;
  updateSessionSettings: (sessionDuration: number, breakDuration: number) => Promise<void>;
}

export const useUserSettingsStore = create<UserSettingsState>()((set, get) => ({
  settings: null,
  isLoading: false,
  error: null,

  loadSettings: async () => {
    try {
      set({ isLoading: true, error: null });
      const settings = await userApi.getUserSettings();
      set({ settings, isLoading: false });
    } catch (error: any) {
      console.error('Failed to load user settings:', error);
      set({ error: error.message, isLoading: false });
    }
  },

  updateSettings: async (updates) => {
    try {
      set({ isLoading: true });
      const settings = await userApi.updateUserSettings(updates);
      set({ settings, isLoading: false });

      // Also update the global userDataStore
      useUserDataStore.getState().updateSettings(updates);

      // Dispatch event for theme updates
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('userSettingsUpdated', { detail: settings }));
      }
    } catch (error: any) {
      console.error('Failed to update user settings:', error);
      set({ error: error.message, isLoading: false });
    }
  },
  setLanguage: async (language) => get().updateSettings({ language }),
  setTheme: async (theme) => get().updateSettings({ theme }),
  setFontSize: async (fontSize) => get().updateSettings({ fontSize }),
  setDifficulty: async (difficulty) => get().updateSettings({ difficulty }),
  setVoiceType: async (voiceType) => get().updateSettings({ voiceType }),
  setSpeechSpeed: async (speechSpeed) => get().updateSettings({ speechSpeed }),
  setAccentColor: async (accentColor) => get().updateSettings({ accentColor }),
  updateStudyGoal: async (studyGoalHours) => get().updateSettings({ studyGoalHours }),
  updatePreferredSubjects: async (preferredSubjects) => get().updateSettings({ preferredSubjects }),
  updateSessionSettings: async (sessionDuration, breakDuration) =>
    get().updateSettings({ sessionDuration, breakDuration }),
}));
