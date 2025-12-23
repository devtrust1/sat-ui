import { useSession } from '@/context/SessionContext';
import { useEffect, useRef } from 'react';

export const useSessionTimer = () => {
  const { isSessionEnded, currentSessionId, setSessionTime } = useSession();
  const sessionTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isSessionEnded && currentSessionId) {
      sessionTimerRef.current = setInterval(() => {
        setSessionTime((prev: number) => prev + 1);
      }, 1000);

      return () => {
        if (sessionTimerRef.current) {
          clearInterval(sessionTimerRef.current);
        }
      };
    }
  }, [isSessionEnded, currentSessionId, setSessionTime]);

  const stopTimer = () => {
    if (sessionTimerRef.current) {
      clearInterval(sessionTimerRef.current);
      sessionTimerRef.current = null;
    }
  };

  return { stopTimer };
};
