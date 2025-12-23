import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UITipsState {
  hasSeenWhiteboardTip: boolean;
  dismissWhiteboardTip: () => void;
  resetTips: () => void;
}

export const useUITipsStore = create<UITipsState>()(
  persist(
    (set) => ({
      hasSeenWhiteboardTip: false,

      dismissWhiteboardTip: () => {
        set({ hasSeenWhiteboardTip: true });
      },

      resetTips: () => {
        set({ hasSeenWhiteboardTip: false });
      },
    }),
    {
      name: 'ui-tips-storage',
    }
  )
);
