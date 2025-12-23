// features/auth/hooks/useAuth.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useUser, useClerk } from '@clerk/nextjs';
import { authAPI, userAPI } from '../api/auth.api';
import { UpdateProfileDTO } from '../types/auth.types';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';

export const authKeys = {
  all: ['auth'] as const,
  currentUser: () => [...authKeys.all, 'current'] as const,
  profile: () => [...authKeys.all, 'profile'] as const,
  dashboard: () => [...authKeys.all, 'dashboard'] as const,
  stats: () => [...authKeys.all, 'stats'] as const,
};

export function useAuth() {
  const { isSignedIn, isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [syncAttempted, setSyncAttempted] = useState(false);

  // Get current user from backend - with better error handling
  const currentUserQuery = useQuery({
    queryKey: authKeys.currentUser(),
    queryFn: async () => {
      try {
        const response = await authAPI.getCurrentUser();
        return response.data;
      } catch (error: any) {
        // If 404, user doesn't exist in backend yet (webhook may still be processing)
        if (error.response?.status === 404) {
          throw new Error('USER_NOT_FOUND');
        }
        throw error;
      }
    },
    enabled: isLoaded && isSignedIn,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error: any) => {
      // Retry a few times for USER_NOT_FOUND (webhook might be in progress)
      if (error?.message === 'USER_NOT_FOUND' && failureCount < 3) return true;
      if (error?.code === 'ECONNABORTED') return false;
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000), // Exponential backoff
  });

  // NOTE: User registration is handled by Clerk webhooks
  // When a user signs up in Clerk, a webhook is sent to /api/users/webhook
  // which creates the user in the backend database automatically.
  // The frontend just needs to poll/retry until the user appears in the backend.

  // Manual refetch function to check if user exists after webhook processing
  const checkUserExists = useCallback(async () => {
    if (!isLoaded || !isSignedIn) return;
    await queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
  }, [isLoaded, isSignedIn, queryClient]);

  return {
    // Queries
    currentUser: currentUserQuery,
    userProfile: useQuery({
      queryKey: authKeys.profile(),
      queryFn: async () => {
        const response = await userAPI.getProfile();
        return response.data;
      },
      enabled: isLoaded && isSignedIn && !!currentUserQuery.data,
    }),

    // Mutations
    updateProfile: useMutation({
      mutationFn: (data: UpdateProfileDTO) => userAPI.updateProfile(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: authKeys.profile() });
        queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
      },
    }),

    logout: useMutation({
      mutationFn: async () => {
        try {
          // Just sign out from Clerk - no backend logout needed
          await signOut();
        } catch (error) {
          console.error('Logout failed:', error);
        }
      },
      onSuccess: () => {
        queryClient.clear();
        setSyncAttempted(false); // Reset for next login
        router.push('/en/sign-in');
      },
    }),

    // Manual check function
    checkUserExists,

    // Clerk state
    isSignedIn,
    isLoaded,
    user,

    // Sync state
    isSyncing: currentUserQuery.isLoading,
    syncAttempted,
    syncError: currentUserQuery.error,
  };
}
