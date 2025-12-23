import { Play, X, ChevronRight, ChevronLeft } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { formatDuration } from '@/lib/dateUtils';

interface SessionHeaderProps {
  sessionTime: number;
  isSessionEnded: boolean;
  isRecording: boolean;
  isWhiteboardOpen: boolean;
  showVoiceIndicator: boolean;
  onStartSession: () => void;
  onEndSession: () => void;
  onVoiceToggle: () => void;
  onWhiteboardToggle: () => void;
}

export const SessionHeader = ({
  sessionTime,
  isSessionEnded,
  isRecording,
  isWhiteboardOpen,
  showVoiceIndicator,
  onStartSession,
  onEndSession,
  // onVoiceToggle,
  onWhiteboardToggle,
}: SessionHeaderProps) => {
  const t = useTranslations();

  return (
    <>
      {/* Voice Recording Indicator Banner */}
      <div
        className={`fixed overflow-hidden border-b-2 transition-all duration-500 ease-in-out ${
          showVoiceIndicator && isRecording
            ? 'max-h-16 border-red-500 bg-gradient-to-r from-red-50 to-red-100 px-6 py-3 opacity-100 dark:from-red-900/30 dark:to-red-800/30'
            : 'max-h-0 border-transparent px-6 py-0 opacity-0'
        }`}
      >
        <div className="flex items-center justify-center gap-3">
          <div className="relative flex h-3 w-3">
            <span
              className={`absolute inline-flex h-full w-full rounded-full bg-red-400 ${isRecording ? 'animate-ping opacity-75' : 'opacity-0'}`}
            ></span>
            <span
              className={`relative inline-flex h-3 w-3 rounded-full transition-colors ${isRecording ? 'bg-red-500' : 'bg-red-400'}`}
            ></span>
          </div>
          <span className="text-sm font-medium text-red-700 dark:text-red-300">
            🎤 {t('sessions.recording')}
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4 md:px-6 dark:border-gray-700">
        <div className="text-lg font-medium text-gray-700 dark:text-gray-200">
          {formatDuration(sessionTime)}
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {!isSessionEnded ? (
            <button
              onClick={onEndSession}
              className="flex items-center gap-2 rounded-md bg-red-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 md:px-4 dark:bg-red-600 dark:hover:bg-red-700"
              aria-label={t('sessions.endSession')}
              title={t('sessions.endSessionTitle')}
            >
              <X size={18} />
              <span className="hidden sm:inline">{t('sessions.endSession')}</span>
            </button>
          ) : (
            <button
              onClick={onStartSession}
              className="flex items-center gap-2 rounded-md bg-teal-500 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-600 md:px-4 dark:bg-teal-600 dark:hover:bg-teal-700"
              aria-label={t('sessions.startSession')}
              title={t('sessions.startSession')}
            >
              <Play size={18} />
              <span className="hidden sm:inline">{t('sessions.startSession')}</span>
            </button>
          )}

          {/* Voice Button - TEMPORARILY DISABLED */}
          {/* <button
            onClick={onVoiceToggle}
            disabled={isSessionEnded}
            className={`group relative rounded-full p-2.5 text-white transition-all duration-300 ${
              isSessionEnded
                ? 'cursor-not-allowed bg-gray-400 dark:bg-gray-600'
                : isRecording
                  ? 'bg-red-500 hover:bg-red-600 hover:shadow-lg dark:bg-red-600 dark:hover:bg-red-700'
                  : 'bg-teal-500 hover:bg-teal-600 hover:shadow-lg dark:bg-teal-600 dark:hover:bg-teal-700'
            }`}
            aria-label={
              isSessionEnded
                ? t('sessions.sessionEnded')
                : isRecording
                  ? t('sessions.stopRecording')
                  : t('sessions.startRecording')
            }
          >
            {isRecording ? (
              <div className="relative">
                <MicOff size={24} className="transition-transform group-hover:scale-110" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-white"></span>
                </span>
              </div>
            ) : (
              <Mic size={24} className="transition-transform group-hover:scale-110" />
            )}
          </button> */}
        </div>

        <button
          onClick={onWhiteboardToggle}
          disabled={isSessionEnded}
          className={`flex items-center gap-1.5 rounded-[8px] px-3 py-2.5 text-white transition-colors ${
            isSessionEnded
              ? 'cursor-not-allowed bg-gray-300 dark:bg-gray-700'
              : 'bg-teal-500 hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-700'
          }`}
          aria-label={isSessionEnded ? t('sessions.sessionEnded') : t('sessions.toggleWhiteboard')}
          title={t('sessions.toggleWhiteboard')}
        >
          <Image src="/images/edit.png" width={20} height={20} alt="whiteboard" />
          <span className="hidden text-sm font-medium sm:inline">{t('nav.whiteboard')}</span>
          {isWhiteboardOpen ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </>
  );
};
