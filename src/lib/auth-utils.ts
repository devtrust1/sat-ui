import { SignOutOptions } from '@clerk/types';

/**
 * Authentication utility functions
 */

/**
 * Handle user logout with proper error handling
 * @param signOut - Clerk signOut function
 * @param redirectUrl - URL to redirect to after logout
 * @param onStart - Callback when logout starts
 * @param onError - Callback when logout fails
 */
export async function handleLogout({
  signOut,
  redirectUrl,
  onStart,
  onError,
}: {
  signOut: (options?: SignOutOptions) => Promise<void>;
  redirectUrl: string;
  onStart?: () => void;
  onError?: (error: Error) => void;
}): Promise<void> {
  onStart?.();

  try {
    await signOut({ redirectUrl });
  } catch (error) {
    console.error('Logout failed:', error);
    onError?.(error as Error);
  }
}
