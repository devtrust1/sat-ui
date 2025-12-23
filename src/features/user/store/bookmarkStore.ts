import { create } from 'zustand';
import { userApi, Bookmark, CreateBookmarkData } from '../api/userApi';

interface BookmarkState {
  bookmarks: Bookmark[];
  bookmarkCache: Map<string, boolean>; // composite key: "sessionId-resourceId" -> isBookmarked
  isLoading: boolean;
  error: string | null;

  // Actions
  loadBookmarks: (type?: string) => Promise<void>;
  addBookmark: (data: CreateBookmarkData) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  isBookmarked: (resourceId: string, sessionId: string) => boolean;
  checkBookmark: (resourceId: string, sessionId: string) => Promise<boolean>;
  getBookmarkByResourceId: (resourceId: string, sessionId: string) => Bookmark | undefined;
  clearBookmarks: () => void;
}

export const useBookmarkStore = create<BookmarkState>()((set, get) => ({
  bookmarks: [],
  bookmarkCache: new Map(),
  isLoading: false,
  error: null,

  loadBookmarks: async (type?: string) => {
    try {
      set({ isLoading: true, error: null });
      const bookmarks = await userApi.getBookmarks(type);

      // Update cache with composite key: sessionId-resourceId
      const cache = new Map<string, boolean>();
      bookmarks.forEach((bookmark) => {
        const compositeKey = `${bookmark.sessionId}-${bookmark.resourceId}`;
        cache.set(compositeKey, true);
      });

      set({ bookmarks, bookmarkCache: cache, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to load bookmarks:', error);
    }
  },

  addBookmark: async (data: CreateBookmarkData) => {
    try {
      set({ isLoading: true, error: null });
      const bookmark = await userApi.createBookmark(data);

      set((state) => {
        const newCache = new Map(state.bookmarkCache);
        const compositeKey = `${bookmark.sessionId}-${bookmark.resourceId}`;
        newCache.set(compositeKey, true);

        return {
          bookmarks: [bookmark, ...state.bookmarks],
          bookmarkCache: newCache,
          isLoading: false,
        };
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to add bookmark:', error);
      throw error;
    }
  },

  removeBookmark: async (id: string) => {
    try {
      set({ isLoading: true, error: null });
      const bookmark = get().bookmarks.find((b) => b.id === id);

      await userApi.deleteBookmark(id);

      set((state) => {
        const newCache = new Map(state.bookmarkCache);
        if (bookmark && bookmark.sessionId) {
          const compositeKey = `${bookmark.sessionId}-${bookmark.resourceId}`;
          newCache.delete(compositeKey);
        }

        return {
          bookmarks: state.bookmarks.filter((b) => b.id !== id),
          bookmarkCache: newCache,
          isLoading: false,
        };
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error('Failed to remove bookmark:', error);
      throw error;
    }
  },

  isBookmarked: (resourceId: string, sessionId: string) => {
    const compositeKey = `${sessionId}-${resourceId}`;
    return get().bookmarkCache.get(compositeKey) || false;
  },

  checkBookmark: async (resourceId: string, sessionId: string) => {
    try {
      const isBookmarked = await userApi.checkIfBookmarked(resourceId, sessionId);

      set((state) => {
        const newCache = new Map(state.bookmarkCache);
        const compositeKey = `${sessionId}-${resourceId}`;
        newCache.set(compositeKey, isBookmarked);
        return { bookmarkCache: newCache };
      });

      return isBookmarked;
    } catch (error: any) {
      console.error('Failed to check bookmark:', error);
      return false;
    }
  },

  getBookmarkByResourceId: (resourceId: string, sessionId: string) => {
    return get().bookmarks.find((b) => b.resourceId === resourceId && b.sessionId === sessionId);
  },

  clearBookmarks: () => {
    set({ bookmarks: [], bookmarkCache: new Map(), error: null });
  },
}));
