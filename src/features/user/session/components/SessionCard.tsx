import { Clock, BookOpen, Edit2, Check, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatDateLocalized, formatDuration } from '@/lib/dateUtils';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { Session } from '../../api/userApi';
import { useState, useRef, useEffect } from 'react';
import { useSessionNaming } from '../hooks/useSessionNaming';

interface SessionCardProps {
  session: Session;
  status: 'incomplete' | 'complete';
  actionButtons: React.ReactNode;
  showLastPoint?: boolean;
}

export function SessionCard({
  session,
  status,
  actionButtons,
  showLastPoint = false,
}: SessionCardProps) {
  const t = useTranslations();
  const { currentLocale } = useLocalizedNavigation();
  const { renameSession } = useSessionNaming();

  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(session.title || getDefaultTitle(session));
  const inputRef = useRef<HTMLInputElement>(null);

  function getDefaultTitle(session: Session): string {
    if (session.subject) {
      return `${session.subject}`;
    }
    return t('sessions.generalPractice') || 'General Practice';
  }

  const statusConfig = {
    incomplete: {
      color: 'blue',
      text: t('sessions.inProgress') || 'In Progress',
      iconColor: 'text-blue-600 dark:text-blue-400',
      badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    },
    complete: {
      color: 'green',
      text: t('sessions.completed') || 'Completed',
      iconColor: 'text-green-600 dark:text-green-400',
      badgeColor: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    },
  };

  const config = statusConfig[status];

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    setEditedTitle(session.title || getDefaultTitle(session));
  }, [session.title, session.subject, session.topic]);

  const handleSave = () => {
    if (editedTitle.trim() && editedTitle !== session.title) {
      renameSession.mutate({ sessionId: session.id, title: editedTitle.trim() });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedTitle(session.title || getDefaultTitle(session));
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleTitleClick = (e: React.MouseEvent) => {
    // Only start editing if clicking directly on the title, not on action buttons
    if (e.target === e.currentTarget) {
      setIsEditing(true);
    }
  };

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        status === 'incomplete'
          ? 'border-gray-200 hover:border-blue-300 dark:border-gray-700 dark:hover:border-blue-600'
          : 'border-gray-200 hover:border-green-300 dark:border-gray-700 dark:hover:border-green-600'
      } `}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Header with Renamable Title */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <BookOpen className={`h-5 w-5 ${config.iconColor}`} />

            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="flex-1 border-b border-blue-500 bg-transparent text-base font-semibold text-gray-900 focus:outline-none dark:text-gray-100"
                  placeholder={t('sessions.sessionTitlePlaceholder') || 'Enter session title...'}
                  maxLength={60}
                />
                <div className="flex gap-1">
                  <button
                    onClick={handleSave}
                    disabled={renameSession.isPending}
                    className="rounded p-1 text-green-600 hover:bg-green-50 disabled:opacity-50 dark:hover:bg-green-900/20"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleCancel}
                    className="rounded p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="group flex cursor-text items-center gap-2" onClick={handleTitleClick}>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{editedTitle}</h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEditing(true);
                  }}
                  className="rounded p-1 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                  title={t('sessions.renameSession') || 'Rename session'}
                >
                  <Edit2 className="h-4 w-4" />
                </button>
              </div>
            )}

            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${config.badgeColor}`}>
              {config.text}
            </span>
          </div>

          {/* Subject and Topic (if different from title) */}
          {(session.subject || session.topic) && !session.title && (
            <div className="mb-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {session.subject}
                {session.topic && ` • ${session.topic}`}
              </span>
            </div>
          )}

          {/* Meta info */}
          <div className="mb-2 flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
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
                  {session.questionsAnswered} {t('sessions.questions')}
                </span>
              </>
            )}
          </div>

          {/* Last point (for incomplete sessions) */}
          {showLastPoint && session.lastPoint && (
            <p className="text-sm text-gray-500 italic dark:text-gray-400">
              {t('sessions.lastPoint')}: {session.lastPoint}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="ml-4 flex flex-col gap-2">{actionButtons}</div>
      </div>
    </div>
  );
}
