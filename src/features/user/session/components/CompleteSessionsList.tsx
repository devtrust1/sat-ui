'use client';

import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Eye, Trash2 } from 'lucide-react';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { SessionSkeleton } from './SessionSkeleton';
import { SessionCard } from './SessionCard';
import { EmptyState } from './EmptyState';
import { useSessionOperations } from '../hooks/useSessionOperations';
import { Session, userApi } from '../../api/userApi';

export default function CompleteSessionsList() {
  const t = useTranslations();
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();
  const { deleteSession, isDeleting } = useSessionOperations();

  const [showDialog, setShowDialog] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const {
    data: completeSessions = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['completeSessions'],
    queryFn: async () => await userApi.getCompleteSessions(),
  });

  const handleViewSession = (session: Session) => {
    router.push(getLocalizedPath(`/sessions?viewSessionId=${session.id}`));
  };

  const handleDeleteClick = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    setShowDialog(true);
  };

  const handleConfirmDelete = () => {
    if (selectedSessionId) {
      deleteSession(selectedSessionId);
      setShowDialog(false);
      setSelectedSessionId(null);
    }
  };

  const handleCancelDelete = () => {
    setShowDialog(false);
    setSelectedSessionId(null);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg bg-white p-6 dark:bg-gray-800">
        <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t('sessions.completeSessionsTitle') || 'Complete Sessions'}
        </h2>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <SessionSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (completeSessions.length === 0 || error) {
    return (
      <EmptyState
        icon="📚"
        title={t('sessions.completeSessionsTitle') || 'Complete Sessions'}
        description={t('sessions.noCompleteSessions') || 'No completed sessions yet'}
      />
    );
  }

  return (
    <div className="rounded-lg bg-white p-6 dark:bg-gray-800">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t('sessions.completeSessionsTitle') || 'Complete Sessions'}
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {completeSessions.length > 1
            ? t('sessions.sessionCountPlural', { count: completeSessions.length })
            : t('sessions.sessionCount', { count: completeSessions.length })}
        </span>
      </div>

      <div className="space-y-4">
        {completeSessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            status="complete"
            actionButtons={
              <>
                <button
                  onClick={() => handleViewSession(session)}
                  className="flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                >
                  <Eye className="h-4 w-4" />
                  {t('sessions.viewChat') || 'View Chat'}
                </button>

                <button
                  onClick={() => handleDeleteClick(session.id)}
                  disabled={isDeleting}
                  className="flex items-center gap-2 rounded-md bg-red-50 px-4 py-2 text-sm whitespace-nowrap text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
                >
                  <Trash2 className="h-4 w-4" />
                  {isDeleting ? t('common.deleting') : t('common.delete')}
                </button>
              </>
            }
          />
        ))}
      </div>

      <ConfirmDialog
        open={showDialog}
        title={t('settings.deleteWarningTitle', { defaultValue: 'Delete all AI data?' })}
        confirmText={t('common.delete', { defaultValue: 'Delete' })}
        cancelText={t('common.cancel', { defaultValue: 'Cancel' })}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
