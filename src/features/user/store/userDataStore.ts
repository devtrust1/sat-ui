import { create } from 'zustand';
import { userApi, UserSettings } from '../api/userApi';

interface UserData {
  id: string;
  clerkId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  preferredLang: string;
  createdAt: string;
  updatedAt: string;
  settings?: UserSettings;
}

interface UserDataState {
  userData: UserData | null;
  isLoading: boolean;
  error: string | null;

  loadUserData: () => Promise<void>;
  updateSettings: (settings: Partial<UserSettings>) => void;
  clearUserData: () => void;
}

// Singleton promise to prevent duplicate concurrent requests
let loadUserDataPromise: Promise<void> | null = null;

export const useUserDataStore = create<UserDataState>()((set, get) => ({
  userData: null,
  isLoading: false,
  error: null,

  loadUserData: async () => {
    // If user data already loaded, skip
    if (get().userData) {
      return;
    }

    // If a request is already in flight, wait for it
    if (loadUserDataPromise) {
      return loadUserDataPromise;
    }

    // Create new request
    loadUserDataPromise = (async () => {
      try {
        set({ isLoading: true, error: null });
        const data = await userApi.getCurrentUser();
        set({ userData: data, isLoading: false });
      } catch (error: any) {
        console.error('Failed to load user data:', error);
        set({ error: error.message, isLoading: false });
      } finally {
        loadUserDataPromise = null;
      }
    })();

    return loadUserDataPromise;
  },

  updateSettings: (settings: Partial<UserSettings>) => {
    const { userData } = get();
    if (userData?.settings) {
      set({
        userData: {
          ...userData,
          settings: { ...userData.settings, ...settings },
        },
      });
    }
  },

  clearUserData: () => {
    set({ userData: null, error: null, isLoading: false });
  },
}));
