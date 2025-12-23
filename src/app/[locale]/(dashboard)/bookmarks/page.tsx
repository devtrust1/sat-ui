'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBookmarkStore } from '@/features/user/store/bookmarkStore';
import { Bookmark } from '@/features/user/api/userApi';
import BookmarkList from '@/features/user/bookmark/components/BookmarkList';
import BookmarkFilters from '@/features/user/bookmark/components/BookmarkFilters';
import { Bookmark as BookmarkIcon } from 'lucide-react';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

export default function BookmarksPage() {
  const t = useTranslations();
  const { bookmarks, loadBookmarks, removeBookmark, isLoading } = useBookmarkStore();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBookmarks, setFilteredBookmarks] = useState<Bookmark[]>([]);
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();

  useEffect(() => {
    // Load bookmarks on mount
    loadBookmarks();
  }, [loadBookmarks]);

  useEffect(() => {
    // Filter bookmarks based on type and search query
    let filtered = bookmarks;

    // Filter by type
    if (selectedType) {
      filtered = filtered.filter((b) => b.type === selectedType);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.title.toLowerCase().includes(query) ||
          b.type.toLowerCase().includes(query) ||
          b.resourceId.toLowerCase().includes(query)
      );
    }

    setFilteredBookmarks(filtered);
  }, [bookmarks, selectedType, searchQuery]);

  const handleRemoveBookmark = async (id: string) => {
    try {
      await removeBookmark(id);
      toast.success(t('bookmarks.bookmarkRemoved'));
    } catch (error) {
      console.error('Failed to remove bookmark:', error);
      toast.error(t('bookmarks.failedToUpdate'));
    }
  };

  const handleOpenBookmark = (bookmark: Bookmark) => {
    // Navigate based on bookmark type
    switch (bookmark.type) {
      case 'lesson':
        router.push(getLocalizedPath(`/lessons/${bookmark.resourceId}`));
        break;
      case 'chat':
        if (bookmark.isSessionCompleted) {
          router.push(getLocalizedPath(`/sessions?viewSessionId=${bookmark.resourceId}`));
        } else {
          router.push(getLocalizedPath(`/sessions?resumeSessionId=${bookmark.resourceId}`));
        }
        break;
      case 'exercise':
        router.push(getLocalizedPath(`/exercises/${bookmark.resourceId}`));
        break;
      case 'whiteboard':
        router.push(getLocalizedPath(`/whiteboards/${bookmark.resourceId}`));
        break;
      case 'tutor_response':
        // For tutor responses, navigate with both sessionId and messageId for autoscroll
        // resourceId is the message.id, sessionId from bookmark is the session ID
        const sessionId = bookmark.sessionId;
        const messageId = bookmark.resourceId;
        if (bookmark.isSessionCompleted) {
          router.push(
            getLocalizedPath(`/sessions?viewSessionId=${sessionId}&messageId=${messageId}`)
          );
        } else {
          router.push(
            getLocalizedPath(`/sessions?resumeSessionId=${sessionId}&messageId=${messageId}`)
          );
        }
        break;
      default:
        console.warn('Unknown bookmark type:', bookmark.type);
    }
  };

  return (
    <div className="bg-gray-50 p-6 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-3">
            <BookmarkIcon className="h-8 w-8 text-blue-600 dark:text-blue-500" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('bookmarks.title')}
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">{t('bookmarks.quickAccess')}</p>
        </div>

        {/* Stats - Commented out but with dark mode support if enabled later */}
        {/* <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{bookmarks.length}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{t('bookmarks.totalBookmarks')}</div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-500">
              {bookmarks.filter((b) => b.type === 'lesson').length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{t('bookmarks.lessons')}</div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="text-2xl font-bold text-green-600 dark:text-green-500">
              {bookmarks.filter((b) => b.type === 'chat').length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{t('bookmarks.chats')}</div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-500">
              {bookmarks.filter((b) => b.type === 'whiteboard').length}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{t('bookmarks.whiteboards')}</div>
          </div>
        </div> */}

        {/* Filters */}
        <div className="mb-6">
          <BookmarkFilters
            selectedType={selectedType}
            searchQuery={searchQuery}
            onTypeChange={setSelectedType}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Bookmark List */}
        <BookmarkList
          bookmarks={filteredBookmarks}
          onRemove={handleRemoveBookmark}
          onOpen={handleOpenBookmark}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
