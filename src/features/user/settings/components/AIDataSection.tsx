'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { userApi } from '../../api/userApi';
import { useSessionStore } from '../../store/sessionStore';
import { useMemoryStore } from '../../store/memoryStore';
import { useBookmarkStore } from '../../store/bookmarkStore';
import { Bot, Trash2, AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function AIDataSection() {
  const t = useTranslations();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { clearCurrentSession } = useSessionStore();
  const { clearMemories } = useMemoryStore();
  const { clearBookmarks } = useBookmarkStore();

  // React Query Mutation for API call
  const { mutate: clearAIData, isPending } = useMutation({
    mutationFn: async () => await userApi.clearAIData(),
    onSuccess: () => {
      clearCurrentSession();
      clearMemories();
      clearBookmarks();
      setShowSuccess(true);
      setShowConfirmation(false);
    },
    onError: (error) => {
      console.error('Failed to clear AI data:', error);
      alert(
        t('settings.deleteError', { defaultValue: 'Failed to clear AI data. Please try again.' })
      );
    },
  });

  const handleClearAIData = () => {
    if (!showConfirmation) {
      setShowConfirmation(true);
      return;
    }
    clearAIData();
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-8 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-4">
        <div className="rounded-full bg-red-100 p-2.5 sm:p-3 dark:bg-red-900/20">
          <Bot className="h-5 w-5 text-red-600 sm:h-6 sm:w-6 dark:text-red-400" />
        </div>

        <div className="w-full flex-1">
          <h3 className="mb-2 text-lg font-semibold text-gray-900 sm:text-xl dark:text-white">
            {t('settings.aiCompanionsData')}
          </h3>

          <p className="mb-4 text-sm text-gray-600 sm:text-base dark:text-gray-300">
            {t('settings.removeDescription', {
              defaultValue:
                'Remove all AI conversation history, chat sessions, bookmarks, progress data, and AI interaction data.',
            })}
          </p>

          {/* Success message */}
          {showSuccess && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 sm:p-4 dark:border-green-800 dark:bg-green-900/20">
              <p className="text-sm font-medium text-green-800 sm:text-base dark:text-green-300">
                ✓{' '}
                {t('settings.deleteSuccess', {
                  defaultValue:
                    'All AI companions, bookmarks, sessions, and progress data have been successfully removed.',
                })}
              </p>
            </div>
          )}

          {/* Confirmation message */}
          {showConfirmation && (
            <div className="mb-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3 sm:p-4 dark:border-yellow-700 dark:bg-yellow-900/20">
              <div className="flex items-start gap-2 sm:gap-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-yellow-600 sm:h-5 sm:w-5 dark:text-yellow-400" />
                <div className="min-w-0 flex-1">
                  <h4 className="mb-2 text-sm font-semibold text-yellow-900 sm:text-base dark:text-yellow-100">
                    {t('settings.deleteWarningTitle')}
                  </h4>
                  <p className="mb-3 text-xs break-words text-yellow-800 sm:text-sm dark:text-yellow-200">
                    {t('settings.deleteWarningText')}
                  </p>
                  <ul className="mb-4 list-inside list-disc space-y-1 text-xs text-yellow-800 sm:text-sm dark:text-yellow-200">
                    <li>{t('settings.deleteItems.chats')}</li>
                    <li>{t('settings.deleteItems.bookmarks')}</li>
                    <li>{t('settings.deleteItems.progress')}</li>
                    <li>{t('settings.deleteItems.aiData')}</li>
                    <li>{t('settings.deleteItems.preferences')}</li>
                    <li>{t('settings.deleteItems.stats')}</li>
                  </ul>
                  <p className="text-xs font-semibold break-words text-yellow-900 sm:text-sm dark:text-yellow-100">
                    {t('settings.deleteNote')}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:gap-3">
                <button
                  onClick={handleClearAIData}
                  disabled={isPending}
                  className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-base dark:bg-red-700 dark:hover:bg-red-800"
                >
                  {isPending
                    ? t('settings.deleting', { defaultValue: 'Deleting...' })
                    : t('settings.confirmDelete')}
                </button>
                <button
                  onClick={() => setShowConfirmation(false)}
                  disabled={isPending}
                  className="w-full rounded-lg bg-gray-200 px-4 py-2 text-sm text-gray-800 transition-colors hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-base dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
                >
                  {t('settings.cancel')}
                </button>
              </div>
            </div>
          )}

          {/* Initial delete button */}
          {!showConfirmation && !showSuccess && (
            <button
              onClick={handleClearAIData}
              disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-base dark:bg-red-700 dark:hover:bg-red-800"
            >
              <Trash2 className="h-4 w-4" />
              <span className="truncate">
                {t('settings.removeAICompanions', { defaultValue: 'Remove AI Companions' })}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
