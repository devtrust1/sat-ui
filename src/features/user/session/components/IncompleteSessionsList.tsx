'use client';

import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { PlayCircle, Trash2 } from 'lucide-react';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { SessionSkeleton } from './SessionSkeleton';
import { SessionCard } from './SessionCard';
import { EmptyState } from './EmptyState';
import { useSessionOperations } from '../hooks/useSessionOperations';
import { Session, userApi } from '../../api/userApi';
import { toast } from 'sonner';

export default function IncompleteSessionsList() {
  const t = useTranslations();
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();
  const { deleteSession, isDeleting } = useSessionOperations();

  const [showDialog, setShowDialog] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [resumingSessionId, setResumingSessionId] = useState<string | null>(null);

  // Fetch incomplete sessions
  const {
    data: incompleteSessions = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['incompleteSessions'],
    queryFn: async () => await userApi.getIncompleteSessions(),
  });

  // Resume session mutation
  const resumeSessionMutation = useMutation({
    mutationFn: async (session: Session) => {
      await userApi.resumeSession(session.id);
      return session;
    },
    onSuccess: (session) => {
      router.push(getLocalizedPath(`/sessions?resumeSessionId=${session.id}`));
    },
    onError: (error: any) => {
      console.error('Failed to resume session:', error);
      toast.error(t('common.error'));
      setResumingSessionId(null);
    },
  });

  const handleResumeSession = (session: Session) => {
    setResumingSessionId(session.id);
    resumeSessionMutation.mutate(session);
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
          {t('sessions.incompleteSessionsTitle')}
        </h2>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <SessionSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (incompleteSessions?.length === 0 || error) {
    return (
      <EmptyState
        icon="✓"
        title={t('sessions.incompleteSessionsTitle')}
        description={t('sessions.noIncompleteSessions')}
      />
    );
  }

  return (
    <div className="rounded-lg bg-white p-6 dark:bg-gray-800">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {t('sessions.incompleteSessionsTitle')}
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {incompleteSessions?.length > 1
            ? t('sessions.sessionCountPlural', { count: incompleteSessions.length })
            : t('sessions.sessionCount', { count: incompleteSessions.length })}
        </span>
      </div>

      <div className="space-y-4">
        {incompleteSessions?.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            status="incomplete"
            showLastPoint={true}
            actionButtons={
              <>
                <button
                  onClick={() => handleResumeSession(session)}
                  disabled={resumingSessionId === session.id}
                  className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <PlayCircle className="h-4 w-4" />
                  {resumingSessionId === session.id
                    ? t('sessions.resuming')
                    : t('sessions.resumeSession')}
                </button>

                <button
                  onClick={() => handleDeleteClick(session.id)}
                  disabled={isDeleting}
                  className="flex items-center gap-2 rounded-md bg-red-50 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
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
        confirmText={t('common.delete')}
        cancelText={t('common.cancel')}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
}
