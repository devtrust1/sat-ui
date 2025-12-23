import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { userApi } from '@/features/user/api/userApi';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useSession } from '@/context/SessionContext';

export const useSessionInitialization = () => {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const {
    setSession,
    setSessionTime,
    setMessages,
    setWhiteboardData,
    setViewOnlyMode,
    setTargetMessage,
    resetSession,
  } = useSession();

  useEffect(() => {
    const initializeSession = async () => {
      try {
        const sessionIdParam = searchParams?.get('sessionId');
        const messageIdParam = searchParams?.get('messageId');
        const resumeSessionIdParam = searchParams?.get('resumeSessionId');
        const viewSessionIdParam = searchParams?.get('viewSessionId');

        // Handle viewing completed session (read-only)
        if (viewSessionIdParam) {
          try {
            const session = await userApi.getSession(viewSessionIdParam);

            if (session) {
              const sessionData = session.data as any;
              setSession(session.id, true); // Set as ended (read-only)
              setSessionTime(session.duration || 0);
              setViewOnlyMode(true);

              if (sessionData?.messages && Array.isArray(sessionData.messages)) {
                setMessages(sessionData.messages);
              }

              if (sessionData?.whiteboard) {
                setWhiteboardData(sessionData.whiteboard);
              }

              if (messageIdParam) {
                setTargetMessage(messageIdParam);
              }
              return;
            } else {
              toast.error(t('sessions.sessionNotFound'), {
                description: t('sessions.sessionDeleted'),
              });
              resetSession();
              return;
            }
          } catch (_error) {
            toast.error(t('sessions.sessionNotFound'), {
              description: t('sessions.sessionDeleted'),
            });
            resetSession();
            return;
          }
        }

        // Handle viewing existing session [web:94][web:100]
        if (sessionIdParam && !resumeSessionIdParam) {
          try {
            const session = await userApi.getSession(sessionIdParam);

            if (session) {
              const sessionData = session.data as any;
              setSession(session.id, true);
              setSessionTime(session.duration || 0);
              setViewOnlyMode(true);

              if (sessionData?.messages && Array.isArray(sessionData.messages)) {
                setMessages(sessionData.messages);
              }

              if (sessionData?.whiteboard) {
                setWhiteboardData(sessionData.whiteboard);
              }

              if (messageIdParam) {
                setTargetMessage(messageIdParam);
              }
              return;
            } else {
              toast.error(t('sessions.sessionNotFound'), {
                description: t('sessions.sessionDeleted'),
              });
              resetSession();
              return;
            }
          } catch (_error) {
            toast.error(t('sessions.sessionNotFound'), {
              description: t('sessions.sessionDeleted'),
            });
            resetSession();
            return;
          }
        }

        // Handle resuming incomplete session [web:93][web:106]
        if (resumeSessionIdParam) {
          const session = await userApi.getSession(resumeSessionIdParam);

          if (session) {
            // Check if session is already completed
            if (session.completed) {
              toast.error(t('sessions.alreadyCompleted'));
              resetSession();
              return;
            }

            const sessionData = session.data as any;
            setSession(session.id, false);
            setSessionTime(session.duration || 0);
            setViewOnlyMode(false);

            if (sessionData?.messages && Array.isArray(sessionData.messages)) {
              setMessages(sessionData.messages);
            } else {
              // If no messages, add localized greeting
              setMessages([
                {
                  id: '1',
                  text: t('sessions.aiGreeting'),
                  sender: 'bot',
                  timestamp: new Date().toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                  }),
                },
              ]);
            }

            if (sessionData?.whiteboard) {
              setWhiteboardData(sessionData.whiteboard);
            }
            return;
          }
        }

        // Default state - no active session
        resetSession();
      } catch (error) {
        console.error('❌ Failed to initialize session:', error);
        resetSession();
      }
    };

    initializeSession();
  }, [
    searchParams,
    setSession,
    setSessionTime,
    setMessages,
    setWhiteboardData,
    setViewOnlyMode,
    setTargetMessage,
    resetSession,
    t,
  ]);
};
