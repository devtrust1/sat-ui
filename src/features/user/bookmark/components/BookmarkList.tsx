'use client';

import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Bookmark } from '../../api/userApi';
import BookmarkCard from './BookmarkCard';
import { BookmarkX } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface BookmarkListProps {
  bookmarks: Bookmark[];
  onRemove: (id: string) => void;
  onOpen: (bookmark: Bookmark) => void;
  isLoading?: boolean;
}

export default function BookmarkList({
  bookmarks,
  onRemove,
  onOpen,
  isLoading = false,
}: BookmarkListProps) {
  const [selectedBookmarkId, setSelectedBookmarkId] = useState<string | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const t = useTranslations();
  const handleDeleteClick = (id: string) => {
    setSelectedBookmarkId(id);
    setShowDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedBookmarkId) {
      await onRemove(selectedBookmarkId);
      setSelectedBookmarkId(null);
      setShowDialog(false);
    }
  };

  const handleCancelDelete = () => {
    setSelectedBookmarkId(null);
    setShowDialog(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600 dark:border-blue-500"></div>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <BookmarkX className="mb-4 h-16 w-16 text-gray-300 dark:text-gray-600" />
        <h3 className="mb-2 text-xl font-semibold text-gray-700 dark:text-gray-300">
          {t('bookmarks.noBookmarksFound')}
        </h3>
        <p className="max-w-md text-gray-500 dark:text-gray-400">
          {t('bookmarks.startBookmarking')}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bookmarks.map((bookmark) => (
          <BookmarkCard
            key={bookmark.id}
            bookmark={bookmark}
            onRemove={handleDeleteClick}
            onOpen={onOpen}
          />
        ))}
      </div>

      <ConfirmDialog
        open={showDialog}
        description={t('bookmarks.confirmRemove')}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}
