'use client';

import { useEffect, useState } from 'react';
import Layout from '@/components/layout/Layout';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useRoleBasedRedirect } from '@/features/auth/hooks/useRoleBasedRedirect';
import { UserRole } from '@/types';
import { useUser, useClerk } from '@clerk/nextjs';
import { authAPI } from '@/features/auth/api/auth.api';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, LogOut, RefreshCw } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoaded: isUserLoaded } = useUser();
  const { signOut } = useClerk();
  const { isLoaded, userRole } = useRoleBasedRedirect({
    allowedRoles: [UserRole.STUDENT],
  });

  const { replace, pathname } = useLocalizedNavigation();
  const [retryCount, setRetryCount] = useState(0);

  const {
    data: currentUser,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const res = await authAPI.getCurrentUser();
      return res?.data;
    },
    enabled: isLoaded && isUserLoaded && !!user,
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  // Auto-retry once after a delay if error occurs
  useEffect(() => {
    if (isError && retryCount === 0) {
      const timer = setTimeout(() => {
        setRetryCount(1);
        refetch();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isError, retryCount, refetch]);

  useEffect(() => {
    if (!currentUser?.preferredLang) return;

    const preferredLang = currentUser.preferredLang;

    const segments = pathname.split('/').filter(Boolean);
    const currentLocale = segments[0];

    if (currentLocale !== preferredLang) {
      replace(pathname, preferredLang);
    }
  }, [currentUser, pathname, replace]);

  // Redirect admins to admin dashboard
  useEffect(() => {
    if (isLoaded && isUserLoaded && user && userRole === UserRole.ADMIN) {
      const locale = pathname.split('/')[1] || 'en';
      replace(`/${locale}/admin`);
    }
  }, [isLoaded, isUserLoaded, user, userRole, pathname, replace]);

  const isStillLoading = isLoading || !isLoaded || !isUserLoaded || !user;

  // Show loading while redirecting admins
  const isRedirecting = isLoaded && isUserLoaded && user && userRole !== UserRole.STUDENT;

  if (isStillLoading || isRedirecting) return <LoadingSpinner />;

  if (isError) {
    console.error('Failed to fetch user data:', error);

    const errorMessage = (error as any)?.response?.data?.message || 'Failed to load user data';
    const isUserNotFound =
      errorMessage.includes('User not found') || (error as any)?.response?.status === 404;

    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
        <div className="w-full max-w-md rounded-lg border border-red-200 bg-white p-8 shadow-xl">
          <div className="mb-6 flex justify-center">
            <div className="rounded-full bg-red-100 p-3">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </div>

          <h2 className="mb-2 text-center text-2xl font-bold text-gray-900">
            {isUserNotFound ? 'Account Setup Required' : 'Unable to Load Account'}
          </h2>

          <p className="mb-6 text-center text-gray-600">
            {isUserNotFound
              ? 'We encountered an issue setting up your account. Please try signing in again.'
              : errorMessage}
          </p>

          <div className="space-y-3">
            <button
              onClick={() => {
                setRetryCount(0);
                refetch();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>

            <button
              onClick={() => signOut()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out & Re-login
            </button>
          </div>

          {retryCount > 0 && (
            <p className="mt-4 text-center text-sm text-gray-500">Retry attempt: {retryCount}</p>
          )}
        </div>
      </div>
    );
  }

  return <Layout>{children}</Layout>;
}
