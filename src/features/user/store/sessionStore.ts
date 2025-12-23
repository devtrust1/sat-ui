import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { userApi, Session } from '../api/userApi';

interface SessionState {
  currentSession: Session | null;
  sessions: Session[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadSessions: () => Promise<void>;
  loadActiveSession: () => Promise<void>;
  startSession: (data: Partial<Session>) => Promise<void>;
  updateSession: (sessionId: string, data: Partial<Session>) => Promise<void>;
  endSession: (sessionId: string) => Promise<void>;
  clearCurrentSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      sessions: [],
      isLoading: false,
      error: null,

      loadSessions: async () => {
        try {
          set({ isLoading: true, error: null });
          const sessions = await userApi.getSessions();
          set({ sessions, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          console.error('Failed to load sessions:', error);
        }
      },

      loadActiveSession: async () => {
        try {
          set({ isLoading: true, error: null });
          const session = await userApi.getActiveSession();
          set({ currentSession: session, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          console.error('Failed to load active session:', error);
        }
      },

      startSession: async (data: Partial<Session>) => {
        try {
          set({ isLoading: true, error: null });
          const session = await userApi.createSession(data);
          set({ currentSession: session, isLoading: false });
        } catch (error: any) {
          set({ error: error.message, isLoading: false });
          console.error('Failed to start session:', error);
          throw error;
        }
      },

      updateSession: async (sessionId: string, data: Partial<Session>) => {
        try {
          const session = await userApi.updateSession(sessionId, data);
          set((state) => ({
            currentSession: state.currentSession?.id === sessionId ? session : state.currentSession,
            sessions: state.sessions.map((s) => (s.id === sessionId ? session : s)),
          }));
        } catch (error: any) {
          set({ error: error.message });
          console.error('Failed to update session:', error);
          throw error;
        }
      },

      endSession: async (sessionId: string) => {
        try {
          await userApi.updateSession(sessionId, { completed: true });
          set({ currentSession: null });
          await get().loadSessions();
        } catch (error: any) {
          set({ error: error.message });
          console.error('Failed to end session:', error);
          throw error;
        }
      },

      clearCurrentSession: () => {
        set({ currentSession: null });
      },
    }),
    {
      name: 'session-storage',
      partialize: (state) => ({ currentSession: state.currentSession }),
    }
  )
);
