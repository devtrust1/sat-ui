'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSessionStore } from '../../store/sessionStore';
import { useMemoryStore } from '../../store/memoryStore';
import { useBookmarkStore } from '../../store/bookmarkStore';
import { useMutation } from '@tanstack/react-query';
import { userApi } from '../../api/userApi';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { toast } from 'sonner';

export const DataPrivacySection = React.memo(() => {
  const t = useTranslations();
  const [showDialog, setShowDialog] = useState(false);

  const { clearCurrentSession } = useSessionStore();
  const { clearMemories } = useMemoryStore();
  const { clearBookmarks } = useBookmarkStore();

  const { mutate: clearAIData, isPending } = useMutation({
    mutationFn: async () => await userApi.clearAIData(),
    onSuccess: () => {
      clearCurrentSession();
      clearMemories();
      clearBookmarks();
      setShowDialog(false);
      toast.success(
        t('settings.deleteSuccess', { defaultValue: 'All AI data has been deleted successfully.' })
      );
    },
    onError: (error) => {
      console.error('Failed to clear AI data:', error);
      alert(
        t('settings.deleteError', { defaultValue: 'Failed to clear AI data. Please try again.' })
      );
    },
  });

  const handleDeleteClick = () => {
    setShowDialog(true);
  };

  const handleConfirmDelete = () => {
    clearAIData();
  };

  const handleCancelDelete = () => {
    setShowDialog(false);
  };

  return (
    <div className="border-border bg-card rounded-xl border p-4 shadow-sm sm:p-8">
      <h3 className="text-card-foreground mb-4 text-lg font-semibold sm:mb-6 sm:text-xl">
        {t('settings.dataPrivacy')}
      </h3>

      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:gap-6">
        <button
          disabled
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 sm:px-6 sm:py-3 sm:text-base"
        >
          {t('settings.exportData')}
        </button>

        <button
          onClick={handleDeleteClick}
          disabled={isPending}
          className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 sm:px-6 sm:py-3 sm:text-base"
        >
          {isPending
            ? t('common.loading', { defaultValue: 'Deleting...' })
            : t('settings.deleteData')}
        </button>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={showDialog}
        title={t('settings.deleteWarningTitle', { defaultValue: 'Delete all AI data?' })}
        description={t('settings.deleteWarningText', {
          defaultValue:
            'This will permanently remove all chats, bookmarks, and memories. This action cannot be undone.',
        })}
        confirmText={t('common.delete', { defaultValue: 'Delete' })}
        cancelText={t('common.cancel', { defaultValue: 'Cancel' })}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
});

DataPrivacySection.displayName = 'DataPrivacySection';
