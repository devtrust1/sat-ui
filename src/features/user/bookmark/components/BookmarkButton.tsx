'use client';

import { useState, useEffect } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useBookmarkStore } from '../../store/bookmarkStore';
import { CreateBookmarkData } from '../../api/userApi';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

interface BookmarkButtonProps {
  resourceId: string;
  sessionId: string; // Required to scope bookmarks to a session
  type: 'lesson' | 'chat' | 'exercise' | 'whiteboard' | 'tutor_response';
  title: string;
  metadata?: any;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'ghost' | 'outline';
  showLabel?: boolean;
  className?: string;
}

export default function BookmarkButton({
  resourceId,
  sessionId,
  type,
  title,
  metadata,
  size = 'md',
  variant = 'default',
  showLabel = false,
  className = '',
}: BookmarkButtonProps) {
  const t = useTranslations();
  const { addBookmark, removeBookmark, getBookmarkByResourceId, checkBookmark } =
    useBookmarkStore();
  const [bookmarked, setBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if already bookmarked in this session
    const checkBookmarkStatus = async () => {
      const status = await checkBookmark(resourceId, sessionId);
      setBookmarked(status);
    };

    checkBookmarkStatus();
  }, [resourceId, sessionId, checkBookmark]);

  const handleToggleBookmark = async () => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      if (bookmarked) {
        // Remove bookmark from this session
        const bookmark = getBookmarkByResourceId(resourceId, sessionId);
        if (bookmark) {
          await removeBookmark(bookmark.id);
          setBookmarked(false);
          toast.success(t('bookmarks.bookmarkRemoved'));
        }
      } else {
        // Add bookmark to this session
        const data: CreateBookmarkData = {
          type,
          resourceId,
          title,
          metadata: {
            ...metadata,
            sessionId, // Include sessionId in metadata
          },
        };
        await addBookmark(data);
        setBookmarked(true);
        toast.success(t('bookmarks.bookmarkAdded'));
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      toast.error(t('bookmarks.failedToUpdate'));
    } finally {
      setIsLoading(false);
    }
  };

  // Size classes
  const sizeClasses = {
    sm: 'w-6 h-6 text-sm',
    md: 'w-8 h-8 text-base',
    lg: 'w-10 h-10 text-lg',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  // Variant classes
  const variantClasses = {
    default: bookmarked
      ? 'bg-yellow-500 text-white hover:bg-yellow-600'
      : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
    ghost: bookmarked
      ? 'text-yellow-500 hover:bg-yellow-50'
      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50',
    outline: bookmarked
      ? 'border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-50'
      : 'border-2 border-gray-300 text-gray-600 hover:border-gray-400',
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={handleToggleBookmark}
        disabled={isLoading}
        className={` ${sizeClasses[size]} ${variantClasses[variant]} flex items-center justify-center gap-2 rounded-md transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${showLabel ? 'px-3' : ''} ${className} `}
        title={bookmarked ? t('bookmarks.removeBookmark') : t('bookmarks.addBookmark')}
        aria-label={bookmarked ? t('bookmarks.removeBookmark') : t('bookmarks.addBookmark')}
      >
        {isLoading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-current"></div>
        ) : (
          <>
            {bookmarked ? (
              <BookmarkCheck className={iconSizes[size]} />
            ) : (
              <Bookmark className={iconSizes[size]} />
            )}
            {showLabel && (
              <span className="text-sm font-medium">
                {bookmarked ? t('bookmarks.removeBookmark') : t('bookmarks.addBookmark')}
              </span>
            )}
          </>
        )}
      </button>
    </div>
  );
}
