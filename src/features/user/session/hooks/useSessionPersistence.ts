import { useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { userApi } from '@/features/user/api/userApi';
import { useSession } from '@/context/SessionContext';

export const useSessionPersistence = () => {
  const pathname = usePathname();
  const { currentSessionId, isSessionEnded, messages, sessionTime, whiteboardData } = useSession();

  const previousPathnameRef = useRef<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const authTokenRef = useRef<string | null>(null);

  // Cache auth token for synchronous access during beforeunload
  useEffect(() => {
    const cacheAuthToken = async () => {
      if (typeof window !== 'undefined' && window.Clerk?.session) {
        try {
          const token = await window.Clerk.session.getToken();
          authTokenRef.current = token;
        } catch (error) {
          console.error('Error caching auth token:', error);
        }
      }
    };

    cacheAuthToken();
    // Refresh token every 30 seconds
    const interval = setInterval(cacheAuthToken, 30000);
    return () => clearInterval(interval);
  }, []);

  // Save session data function
  const saveSessionData = useCallback(
    async (saveLastPoint: boolean = true, forceComplete: boolean = false) => {
      if (!currentSessionId || isSessionEnded) return;

      const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
      const hasWhiteboard = whiteboardData !== null;

      if (!hasConversation && !hasWhiteboard && !forceComplete) {
        return;
      }

      try {
        const lastMessage = messages[messages.length - 1];
        const lastPoint =
          saveLastPoint && lastMessage && !forceComplete
            ? `${lastMessage.sender === 'user' ? 'You asked' : 'AI responded'}: "${lastMessage.text.substring(0, 100)}${lastMessage.text.length > 100 ? '...' : ''}"`
            : undefined;

        const updateData = {
          duration: sessionTime,
          lastPoint: forceComplete ? undefined : lastPoint,
          completed: forceComplete,
          data: {
            messages,
            whiteboard: whiteboardData,
            timestamp: new Date().toISOString(),
          },
        };

        await userApi.updateSession(currentSessionId, updateData);
      } catch (error) {
        console.error('❌ Failed to save session data:', error);
        throw error;
      }
    },
    [currentSessionId, sessionTime, messages, whiteboardData, isSessionEnded]
  );

  // Route change handler: Save session as incomplete when navigating away [web:96][web:99]
  useEffect(() => {
    if (previousPathnameRef.current !== null && previousPathnameRef.current !== pathname) {
      if (currentSessionId && !isSessionEnded) {
        const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
        const hasWhiteboard = whiteboardData !== null;

        if (hasConversation || hasWhiteboard) {
          if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
          }

          saveSessionData(true, false)
            .then(() => {
              console.log('✅ Route change save completed - Session marked as incomplete');
            })
            .catch((error) => {
              console.error('❌ Route change save failed:', error);
              // Fallback save with fetch API
              if (authTokenRef.current) {
                const lastMessage = messages[messages.length - 1];
                const lastPoint = lastMessage
                  ? `${lastMessage.sender === 'user' ? 'You asked' : 'AI responded'}: "${lastMessage.text.substring(0, 100)}${lastMessage.text.length > 100 ? '...' : ''}"`
                  : 'Whiteboard session';

                const payload = JSON.stringify({
                  duration: sessionTime,
                  lastPoint,
                  completed: false,
                  data: {
                    messages,
                    whiteboard: whiteboardData,
                    timestamp: new Date().toISOString(),
                  },
                });

                const apiUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/me/sessions/${currentSessionId}`;

                fetch(apiUrl, {
                  method: 'PATCH',
                  body: payload,
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${authTokenRef.current}`,
                  },
                  keepalive: true,
                }).catch(console.error);
              }
            });
        }
      }
    }
    previousPathnameRef.current = pathname;
  }, [
    pathname,
    currentSessionId,
    isSessionEnded,
    messages,
    whiteboardData,
    saveSessionData,
    sessionTime,
  ]);

  // Auto-save session data periodically [web:93][web:97]
  useEffect(() => {
    if (currentSessionId && !isSessionEnded) {
      const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
      const hasWhiteboard = whiteboardData !== null;

      if (hasConversation || hasWhiteboard) {
        if (saveTimeoutRef.current) {
          clearTimeout(saveTimeoutRef.current);
        }

        saveTimeoutRef.current = setTimeout(() => {
          saveSessionData(true, false);
        }, 1000);
      }
    }

    // Cleanup function to clear timeout [web:102][web:107]
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [currentSessionId, isSessionEnded, messages, whiteboardData, saveSessionData]);

  // Handle page visibility changes [web:97]
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && currentSessionId && !isSessionEnded) {
        const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
        const hasWhiteboard = whiteboardData !== null;

        if (hasConversation || hasWhiteboard) {
          saveSessionData(true, false);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentSessionId, isSessionEnded, messages, whiteboardData, saveSessionData]);

  // Handle window blur events [web:97]
  useEffect(() => {
    const handleWindowBlur = () => {
      if (currentSessionId && !isSessionEnded) {
        const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
        const hasWhiteboard = whiteboardData !== null;

        if (hasConversation || hasWhiteboard) {
          saveSessionData(true, false);
        }
      }
    };

    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [currentSessionId, isSessionEnded, messages, whiteboardData, saveSessionData]);

  // Handle beforeunload for reliable saving during page close [web:96][web:99]
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (currentSessionId && !isSessionEnded && authTokenRef.current) {
        const hasConversation = messages.filter((msg) => msg.id !== '1').length > 0;
        const hasWhiteboard = whiteboardData !== null;

        if (hasConversation || hasWhiteboard) {
          const lastMessage = messages[messages.length - 1];
          const lastPoint = lastMessage
            ? `${lastMessage.sender === 'user' ? 'You asked' : 'AI responded'}: "${lastMessage.text.substring(0, 100)}${lastMessage.text.length > 100 ? '...' : ''}"`
            : 'Whiteboard session';

          const payload = JSON.stringify({
            duration: sessionTime,
            lastPoint,
            completed: false,
            data: {
              messages,
              whiteboard: whiteboardData,
              timestamp: new Date().toISOString(),
            },
          });

          // Use fetch with keepalive for reliable saving during page unload
          const apiUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/users/me/sessions/${currentSessionId}`;

          try {
            fetch(apiUrl, {
              method: 'PATCH',
              body: payload,
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${authTokenRef.current}`,
              },
              keepalive: true,
            }).catch((error) => {
              console.error('❌ Failed to save session on unload:', error);
            });
          } catch (error) {
            console.error('❌ Failed to save session on unload:', error);
          }
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [currentSessionId, isSessionEnded, messages, sessionTime, whiteboardData]);

  return { saveSessionData };
};
