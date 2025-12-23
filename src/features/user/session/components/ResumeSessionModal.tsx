'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { userApi, Session } from '../../api/userApi';
import { useSessionStore } from '../../store/sessionStore';
import { X, Clock, BookOpen } from 'lucide-react';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { formatDateLocalized, formatDuration } from '@/lib/dateUtils';
import { useTranslations } from 'next-intl';

interface ResumeSessionModalProps {
  show?: boolean;
  onClose?: () => void;
}

export default function ResumeSessionModal({ show: propShow, onClose }: ResumeSessionModalProps) {
  const [show, setShow] = useState(propShow !== undefined ? propShow : false);
  const [resumingSessionId, setResumingSessionId] = useState<string | null>(null);
  const router = useRouter();
  const { updateSession } = useSessionStore();
  const { getLocalizedPath, currentLocale } = useLocalizedNavigation();
  const t = useTranslations();

  const { data: incompleteSessions = [], isLoading } = useQuery({
    queryKey: ['incompleteSessions'],
    queryFn: async () => {
      const sessions = await userApi.getIncompleteSessions();
      return sessions;
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const resumeSessionMutation = useMutation({
    mutationFn: async (session: Session) => {
      setResumingSessionId(session.id);
      await userApi.resumeSession(session.id);
      return session;
    },
    onSuccess: async (session) => {
      await updateSession(session.id, { ...session });
      setResumingSessionId(null);
      handleClose();

      router.push(getLocalizedPath(`/sessions?resumeSessionId=${session.id}`));
    },
    onError: (error) => {
      console.error('Failed to resume session:', error);
      setResumingSessionId(null);
    },
  });

  useEffect(() => {
    if (incompleteSessions.length > 0 && propShow !== false) {
      setShow(true);
    } else if (incompleteSessions.length === 0) {
      // Close modal when all sessions are completed
      setShow(false);
    }
  }, [incompleteSessions.length, propShow]);

  const handleResumeSession = (session: Session) => {
    resumeSessionMutation.mutate(session);
  };

  const handleClose = () => {
    setShow(false);
    if (onClose) {
      onClose();
    }
  };

  if (!show || incompleteSessions.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative mx-4 max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-xl dark:bg-gray-800">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {t('sessions.resumeStudySession')}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {t('sessions.unfinishedSessionsCount', { count: incompleteSessions.length })}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
            aria-label={t('common.close')}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Session List */}
        <div className="max-h-[calc(80vh-140px)] overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600 dark:border-blue-500"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {incompleteSessions.map((session) => (
                <div
                  key={session.id}
                  className="rounded-lg border border-gray-200 p-4 transition-colors hover:border-blue-300 dark:border-gray-700 dark:hover:border-blue-600"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {session.subject || t('sessions.generalPractice')}
                        </h3>
                      </div>

                      {session.topic && (
                        <p className="mb-2 text-sm text-gray-600 dark:text-gray-300">
                          {t('sessions.topic')}: {session.topic}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{formatDuration(session.duration)}</span>
                        </div>
                        <span>•</span>
                        <span>{formatDateLocalized(session.updatedAt, t, currentLocale)}</span>
                        {session.questionsAnswered > 0 && (
                          <>
                            <span>•</span>
                            <span>
                              {t('sessions.questionsAnswered', {
                                count: session.questionsAnswered,
                              })}
                            </span>
                          </>
                        )}
                      </div>

                      {session.lastPoint && (
                        <p className="mt-2 text-sm text-gray-500 italic dark:text-gray-400">
                          {t('sessions.lastPoint')}: {session.lastPoint}
                        </p>
                      )}
                    </div>

                    <div className="ml-4 flex flex-col gap-2">
                      <button
                        onClick={() => handleResumeSession(session)}
                        disabled={resumingSessionId !== null}
                        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-700 dark:hover:bg-blue-800"
                      >
                        {resumingSessionId === session.id
                          ? t('sessions.resuming')
                          : t('sessions.resumeSession')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
