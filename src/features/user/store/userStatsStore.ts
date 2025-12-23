import { create } from 'zustand';
import { userApi, UserPersonalStats, Progress, ProgressSummary } from '../api/userApi';

interface UserStatsState {
  stats: UserPersonalStats | null;
  progress: Progress[];
  progressSummary: ProgressSummary | null;
  isLoadingStats: boolean;
  isLoadingProgress: boolean;
  error: string | null;

  // Actions
  loadStats: () => Promise<void>;
  loadProgress: () => Promise<void>;
  loadProgressSummary: () => Promise<void>;
  createProgress: (data: Partial<Progress>) => Promise<void>;
  getProgressBySubject: (subject: string) => Promise<Progress[]>;
  refreshAll: () => Promise<void>;
}

export const useUserStatsStore = create<UserStatsState>((set, get) => ({
  stats: null,
  progress: [],
  progressSummary: null,
  isLoadingStats: false,
  isLoadingProgress: false,
  error: null,

  loadStats: async () => {
    try {
      set({ isLoadingStats: true, error: null });
      const stats = await userApi.getUserStats();
      set({ stats, isLoadingStats: false });
    } catch (error: any) {
      set({ error: error.message, isLoadingStats: false });
      console.error('Failed to load stats:', error);
    }
  },

  loadProgress: async () => {
    try {
      set({ isLoadingProgress: true, error: null });
      const progress = await userApi.getProgress();
      set({ progress, isLoadingProgress: false });
    } catch (error: any) {
      set({ error: error.message, isLoadingProgress: false });
      console.error('Failed to load progress:', error);
    }
  },

  loadProgressSummary: async () => {
    try {
      set({ isLoadingProgress: true, error: null });
      const progressSummary = await userApi.getProgressSummary();
      set({ progressSummary, isLoadingProgress: false });
    } catch (error: any) {
      set({ error: error.message, isLoadingProgress: false });
      console.error('Failed to load progress summary:', error);
    }
  },

  createProgress: async (data: Partial<Progress>) => {
    try {
      const newProgress = await userApi.createProgress(data);
      set((state) => ({ progress: [newProgress, ...state.progress] }));

      // Reload stats and summary
      await get().loadStats();
      await get().loadProgressSummary();
    } catch (error: any) {
      set({ error: error.message });
      console.error('Failed to create progress:', error);
      throw error;
    }
  },

  getProgressBySubject: async (subject: string) => {
    return userApi.getProgressBySubject(subject);
  },

  refreshAll: async () => {
    await Promise.all([get().loadStats(), get().loadProgress(), get().loadProgressSummary()]);
  },
}));
