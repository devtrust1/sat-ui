'use client';

import { Bookmark } from '../../api/userApi';
import { BookOpen, MessageSquare, FileText, Paintbrush, MessageCircle, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { formatDateLocalized } from '@/lib/dateUtils';

interface BookmarkCardProps {
  bookmark: Bookmark;
  onRemove: (id: string) => void;
  onOpen: (bookmark: Bookmark) => void;
}

export default function BookmarkCard({ bookmark, onRemove, onOpen }: BookmarkCardProps) {
  const t = useTranslations();
  const { currentLocale } = useLocalizedNavigation();

  const getIcon = (type: string) => {
    switch (type) {
      case 'lesson':
        return <BookOpen className="h-5 w-5" />;
      case 'chat':
        return <MessageSquare className="h-5 w-5" />;
      case 'exercise':
        return <FileText className="h-5 w-5" />;
      case 'whiteboard':
        return <Paintbrush className="h-5 w-5" />;
      case 'tutor_response':
        return <MessageCircle className="h-5 w-5" />;
      default:
        return <BookOpen className="h-5 w-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'lesson':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'chat':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'exercise':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'whiteboard':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      case 'tutor_response':
        return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const formatType = (type: string): string => {
    return type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 transition-all duration-200 hover:border-blue-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-600">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`rounded-lg p-2 ${getTypeColor(bookmark.type)}`}>
          {getIcon(bookmark.type)}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="truncate text-lg font-semibold text-gray-900 dark:text-white">
              {bookmark.title}
            </h3>
            <button
              onClick={() => onRemove(bookmark.id)}
              className="flex-shrink-0 text-gray-400 transition-colors hover:text-red-600 dark:hover:text-red-400"
              aria-label="Remove bookmark"
              title="Remove bookmark"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-3 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium dark:bg-gray-700 dark:text-gray-300">
              {formatType(bookmark.type)}
            </span>
            <span>•</span>
            <span>{formatDateLocalized(bookmark.createdAt, t, currentLocale)}</span>
          </div>

          <button
            onClick={() => onOpen(bookmark)}
            className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t('bookmarks.open')} →
          </button>
        </div>
      </div>
    </div>
  );
}
