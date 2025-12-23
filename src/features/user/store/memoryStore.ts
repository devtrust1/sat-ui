import { create } from 'zustand';
import { userApi, Memory, CreateMemoryData, LearningProfile, MemoryType } from '../api/userApi';

interface MemoryState {
  memories: Memory[];
  learningProfile: LearningProfile | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadMemories: (type?: MemoryType) => Promise<void>;
  loadLearningProfile: () => Promise<void>;
  createMemory: (data: CreateMemoryData) => Promise<void>;
  updateMemory: (id: string, data: Partial<Memory>) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;
  getMemoryById: (id: string) => Memory | undefined;
  clearMemories: () => void;
}

export const useMemoryStore = create<MemoryState>()((set, get) => ({
  memories: [],
  learningProfile: null,
  isLoading: false,
  error: null,

  loadMemories: async (type?: MemoryType) => {
    try {
      set({ isLoading: true, error: null });
      const memories = await userApi.getMemories(type);
      set({ memories, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to load memories:', error);
    }
  },

  loadLearningProfile: async () => {
    try {
      set({ isLoading: true, error: null });
      const learningProfile = await userApi.getLearningProfile();
      set({ learningProfile, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to load learning profile:', error);
    }
  },

  createMemory: async (data: CreateMemoryData) => {
    try {
      set({ isLoading: true, error: null });
      const memory = await userApi.createMemory(data);
      set((state) => ({
        memories: [memory, ...state.memories],
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to create memory:', error);
      throw error;
    }
  },

  updateMemory: async (id: string, data: Partial<Memory>) => {
    try {
      set({ isLoading: true, error: null });
      const memory = await userApi.updateMemory(id, data);
      set((state) => ({
        memories: state.memories.map((m) => (m.id === id ? memory : m)),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to update memory:', error);
      throw error;
    }
  },

  deleteMemory: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      await userApi.deleteMemory(id);
      set((state) => ({
        memories: state.memories.filter((m) => m.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to delete memory:', error);
      throw error;
    }
  },

  getMemoryById: (id: string) => {
    return get().memories.find((m) => m.id === id);
  },

  clearMemories: () => {
    set({ memories: [], learningProfile: null, error: null });
  },
}));
