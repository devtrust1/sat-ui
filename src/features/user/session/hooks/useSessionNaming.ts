import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { userApi } from '../../api/userApi';

export function useSessionNaming() {
  const queryClient = useQueryClient();
  const t = useTranslations();

  const renameSession = useMutation({
    mutationFn: async ({ sessionId, title }: { sessionId: string; title: string }) => {
      return await userApi.renameSession(sessionId, title);
    },
    onSuccess: () => {
      // Invalidate all session queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ['completeSessions'] });
      queryClient.invalidateQueries({ queryKey: ['incompleteSessions'] });
      queryClient.invalidateQueries({ queryKey: ['bookmarkedSessions'] });
      toast.success(t('sessions.sessionRenamed') || 'Session renamed successfully');
    },
    onError: (error: any) => {
      console.error('Failed to rename session:', error);
      toast.error(t('common.error') || 'An error occurred');
    },
  });

  return {
    renameSession,
  };
}
