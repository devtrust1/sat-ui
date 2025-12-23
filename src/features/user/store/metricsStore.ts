import { create } from 'zustand';
import { userApi, ProgressMetrics } from '../api/userApi';

interface MetricsState {
  metrics: ProgressMetrics | null;
  starProgress: number;
  isLoadingMetrics: boolean;
  isLoadingStarProgress: boolean;
  error: string | null;

  // Actions
  setMetrics: (metrics: ProgressMetrics) => void;
  loadMetrics: () => Promise<void>;
  loadStarProgress: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

export const useMetricsStore = create<MetricsState>((set, get) => ({
  metrics: null,
  starProgress: 0,
  isLoadingMetrics: false,
  isLoadingStarProgress: false,
  error: null,

  setMetrics: (metrics: ProgressMetrics) => {
    set({ metrics });
  },

  loadMetrics: async () => {
    try {
      set({ isLoadingMetrics: true, error: null });
      const metrics = await userApi.getProgressMetrics();
      set({ metrics, isLoadingMetrics: false });
    } catch (error: any) {
      set({ error: error.message, isLoadingMetrics: false });
      console.error('Failed to load metrics:', error);
    }
  },

  loadStarProgress: async () => {
    try {
      set({ isLoadingStarProgress: true, error: null });
      const starProgress = await userApi.getStarProgress();
      set({ starProgress, isLoadingStarProgress: false });
    } catch (error: any) {
      set({ error: error.message, isLoadingStarProgress: false });
      console.error('Failed to load star progress:', error);
    }
  },

  refreshAll: async () => {
    await Promise.all([get().loadMetrics(), get().loadStarProgress()]);
  },
}));
