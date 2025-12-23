import { create } from 'zustand';

// Types
export interface ToneSelectors {
  friendly: boolean;
  academic: boolean;
  neutral: boolean;
  motivational: boolean;
}

export interface SubjectSettings {
  math: boolean;
  science: boolean;
  history: boolean;
  languages: boolean;
}

export interface LanguageSettings {
  english: boolean;
  spanish: boolean;
  hindi: boolean;
  chinese: boolean;
}

export type RetentionDuration = '7' | '30' | '90' | 'never';

export interface AdminSettings {
  // AI Settings
  toneSelectors: ToneSelectors;
  subjects: SubjectSettings;
  aiSystemPrompt: string[];

  // Language Settings
  languages: LanguageSettings;
  speechEngine: string; // ASR provider
  voiceEngine: string; // TTS provider

  // Privacy Settings
  dataRetention: boolean;
  retentionDuration: RetentionDuration;
  safetyMode: boolean;
}

interface AdminSettingsStore extends AdminSettings {
  // Actions for AI Settings
  toggleTone: (tone: keyof ToneSelectors) => void;
  toggleSubject: (subject: keyof SubjectSettings, value: boolean) => void;
  updateAISystemPrompt: (prompt: string[]) => void;

  // Actions for Language Settings
  toggleLanguage: (language: keyof LanguageSettings) => void;
  setSpeechEngine: (engine: string) => void;
  setVoiceEngine: (engine: string) => void;

  // Actions for Privacy Settings
  setDataRetention: (enabled: boolean) => void;
  setRetentionDuration: (duration: RetentionDuration) => void;
  setSafetyMode: (enabled: boolean) => void;

  // Load settings from API
  loadSettings: (settings: AdminSettings) => void;

  // Reset to defaults
  resetToDefaults: () => void;
}

const defaultSettings: AdminSettings = {
  // AI Settings
  toneSelectors: {
    friendly: true,
    academic: false,
    neutral: false,
    motivational: false,
  },
  subjects: {
    math: true,
    science: true,
    history: true,
    languages: true,
  },
  aiSystemPrompt: [
    'You are an encouraging learning assistant that uses Socratic questioning.',
    'You are an encouraging learning assistant that uses Socratic questioning.',
  ],

  // Language Settings
  languages: {
    english: true,
    spanish: false,
    hindi: true,
    chinese: true,
  },
  speechEngine: 'whisper',
  voiceEngine: 'azure',

  // Privacy Settings
  dataRetention: true,
  retentionDuration: '7',
  safetyMode: true,
};

/**
 * Admin settings store without persistence
 * Settings are always fetched fresh from the API on page load
 * This prevents stale localStorage data from showing after reload
 */
export const useAdminSettingsStore = create<AdminSettingsStore>()((set) => ({
  ...defaultSettings,

  // AI Settings Actions
  toggleTone: (tone) =>
    set((state) => ({
      toneSelectors: {
        ...state.toneSelectors,
        [tone]: !state.toneSelectors[tone],
      },
    })),

  toggleSubject: (subject, value) =>
    set((state) => ({
      subjects: {
        ...state.subjects,
        [subject]: value,
      },
    })),

  updateAISystemPrompt: (prompt) =>
    set(() => ({
      aiSystemPrompt: prompt,
    })),

  // Language Settings Actions
  toggleLanguage: (language) =>
    set((state) => ({
      languages: {
        ...state.languages,
        [language]: !state.languages[language],
      },
    })),

  setSpeechEngine: (engine) =>
    set(() => ({
      speechEngine: engine,
    })),

  setVoiceEngine: (engine) =>
    set(() => ({
      voiceEngine: engine,
    })),

  // Privacy Settings Actions
  setDataRetention: (enabled) =>
    set(() => ({
      dataRetention: enabled,
    })),

  setRetentionDuration: (duration) =>
    set(() => ({
      retentionDuration: duration,
    })),

  setSafetyMode: (enabled) =>
    set(() => ({
      safetyMode: enabled,
    })),

  // Load settings from API
  loadSettings: (settings) =>
    set(() => ({
      ...settings,
    })),

  // Reset to defaults
  resetToDefaults: () => set(defaultSettings),
}));
