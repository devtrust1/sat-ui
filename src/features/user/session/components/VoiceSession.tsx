'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useSession } from '@/context/SessionContext';
import { useSessionOperations } from '../hooks/useSessionOperations';
import { useSessionTimer } from '../hooks/useSessionTimer';
import { useTTS } from '../hooks/useTTS';
import { useVoiceRecording } from '../hooks/useVoiceRecording';
import { ChatArea } from './ChatArea';
import { ChatInput } from './ChatInput';
import { SessionHeader } from './SessionHeader';
import { useSessionInitialization } from '../hooks/useSessionInitialization';
import { useSessionPersistence } from '../hooks/useSessionPersistence';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';

const Whiteboard = dynamic(() => import('./AdvancedWhiteboard'), { ssr: false });

function VoiceSessionContent() {
  const t = useTranslations();
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [showVoiceIndicator, setShowVoiceIndicator] = useState(false);

  const {
    sessionTime,
    isSessionEnded,
    currentSessionId,
    resetSession,
    isViewOnlyMode,
    messages,
    whiteboardData,
    setPendingWhiteboardData,
  } = useSession();

  const { createSession, saveSession } = useSessionOperations();
  const { stopTimer } = useSessionTimer();
  const { stopSpeaking } = useTTS();
  useSessionInitialization();
  useSessionPersistence();

  const { isRecording, toggleRecording, resetTranscript, stopRecording } = useVoiceRecording({
    onTranscriptChange: () => {},
  });

  // Use ref to track recording state for cleanup
  const isRecordingRef = useRef(isRecording);

  // Update ref when recording state changes
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  // Cleanup: Stop recording on component unmount or route change
  useEffect(() => {
    return () => {
      // Only stop if recording is active at unmount time
      if (isRecordingRef.current) {
        stopRecording();
        resetTranscript();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty deps - only run on mount/unmount

  const handleStartSession = () => {
    createSession();
  };

  const handleEndSession = async () => {
    try {
      if (isRecording) {
        await toggleRecording();
      }

      // Check if there's actual conversation (excluding the initial greeting message with id='1')
      const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
      const hasWhiteboard = whiteboardData !== null;

      if (currentSessionId && !isSessionEnded) {
        // Only save if there's actual conversation or whiteboard data
        if (hasConversation || hasWhiteboard) {
          await saveSession({ saveLastPoint: false, forceComplete: true });
        }
      }

      setShowVoiceIndicator(false);
      resetTranscript();
      stopSpeaking();
      stopTimer();
      resetSession();
      setIsWhiteboardOpen(false);

      router.replace(getLocalizedPath('/sessions'));

      // Show different message based on whether there was conversation
      if (hasConversation || hasWhiteboard) {
        toast.success(t('sessions.sessionEnded') || 'Session ended successfully');
      } else {
        toast.info(
          t('sessions.sessionEndedNoConversation') || 'Session ended - No conversation to save'
        );
      }
    } catch (error) {
      console.error('❌ Failed to end session:', error);
      toast.error(t('sessions.failedToEnd') || 'Failed to end session');
    }
  };

  // Voice feature temporarily disabled
  // const handleVoiceToggle = async () => {
  //   if (isSessionEnded) return;

  //   if (!isSpeechRecognitionSupported) {
  //     toast.error(t('sessions.speechNotSupported'));
  //     return;
  //   }

  //   await toggleRecording();
  //   setShowVoiceIndicator(!isRecording);
  // };

  // Chat-style flow: set pending whiteboard data and close whiteboard to show preview in chat input
  const handlePrepareWhiteboardSubmit = (imageData: string, textContent: string) => {
    setPendingWhiteboardData({ imageData, textContent });
    setIsWhiteboardOpen(false);
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <div className="flex h-full w-full max-w-screen-2xl flex-col overflow-hidden rounded-xl bg-white dark:bg-gray-800">
        {/* Fixed Header */}
        <div className="flex-shrink-0 border-b border-gray-200 dark:border-gray-700">
          <SessionHeader
            sessionTime={sessionTime}
            isSessionEnded={isSessionEnded}
            isRecording={isRecording}
            isWhiteboardOpen={isWhiteboardOpen}
            showVoiceIndicator={showVoiceIndicator}
            onStartSession={handleStartSession}
            onEndSession={handleEndSession}
            onVoiceToggle={() => {}} // Voice feature temporarily disabled
            onWhiteboardToggle={() => setIsWhiteboardOpen(!isWhiteboardOpen)}
          />
        </div>

        {/* Main Content Area - Only this section scrolls */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {!isWhiteboardOpen ? (
            <>
              {/* Scrollable Chat Area */}
              <div className="flex-1 overflow-hidden">
                <ChatArea />
              </div>

              {/* Fixed Input Section - Hidden in view-only mode */}
              {!isViewOnlyMode && (
                <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-700">
                  <ChatInput />
                </div>
              )}

              {/* View-only mode indicator */}
              {isViewOnlyMode && (
                <div className="flex-shrink-0 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                    <span>
                      {t('sessions.readOnlyView') ||
                        'Read-only view - This session has been completed'}
                    </span>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Whiteboard takes full content area */
            <div className="flex-1 overflow-hidden">
              <Whiteboard
                sessionId={currentSessionId}
                onPrepareSubmit={handlePrepareWhiteboardSubmit}
                disabled={isSessionEnded}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VoiceSession() {
  return <VoiceSessionContent />;
}
