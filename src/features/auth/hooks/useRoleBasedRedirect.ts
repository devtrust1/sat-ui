// features/auth/hooks/useRoleBasedRedirect.ts
import { useUser } from '@clerk/nextjs';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { UserRole } from '@/types';

interface RoleBasedRedirectOptions {
  allowedRoles?: UserRole[];
  redirectPath?: string;
}

/**
 * Hook to handle role-based redirects on client side
 * This provides additional protection beyond middleware
 */
export function useRoleBasedRedirect(options: RoleBasedRedirectOptions = {}) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoaded) return;

    const locale = pathname.split('/')[1] || 'en';

    // Redirect to sign-in if user is not authenticated
    if (!user) {
      // Only redirect if not already on auth pages
      if (
        !pathname.includes('/sign-in') &&
        !pathname.includes('/sign-up') &&
        pathname !== `/${locale}`
      ) {
        router.push(`/${locale}/sign-in`);
      }
      return;
    }

    // Get user role from Clerk public metadata
    const userRole = (user.publicMetadata?.role as UserRole) || UserRole.STUDENT;

    // If allowedRoles is specified, check if user has permission
    if (options.allowedRoles && !options.allowedRoles.includes(userRole)) {
      const redirectPath =
        options.redirectPath ||
        (userRole === UserRole.ADMIN ? `/${locale}/admin` : `/${locale}/home`);
      router.push(redirectPath);
      return;
    }

    // Auto-redirect from root or auth pages to appropriate dashboard
    const isRootOrAuthPage =
      pathname === `/${locale}` ||
      pathname === `/${locale}/` ||
      pathname.includes('/sign-in') ||
      pathname.includes('/sign-up');

    if (isRootOrAuthPage) {
      const dashboardPath = userRole === UserRole.ADMIN ? `/${locale}/admin` : `/${locale}/home`;
      router.push(dashboardPath);
    }
  }, [user, isLoaded, pathname, router, options.allowedRoles, options.redirectPath]);

  return {
    user,
    isLoaded,
    userRole: (user?.publicMetadata?.role as UserRole) || UserRole.STUDENT,
  };
}

/**
 * Hook to check if user has specific role
 */
export function useHasRole(role: UserRole): boolean {
  const { user } = useUser();
  const userRole = (user?.publicMetadata?.role as UserRole) || UserRole.STUDENT;
  return userRole === role;
}

/**
 * Hook to check if user has any of the specified roles
 */
export function useHasAnyRole(roles: UserRole[]): boolean {
  const { user } = useUser();
  const userRole = (user?.publicMetadata?.role as UserRole) || UserRole.STUDENT;
  return roles.includes(userRole);
}
