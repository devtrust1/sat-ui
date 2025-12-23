'use client';

import Layout from '@/components/layout/Layout';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useRoleBasedRedirect } from '@/features/auth/hooks/useRoleBasedRedirect';
import { UserRole } from '@/types';
import { useUser } from '@clerk/nextjs';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoaded: isUserLoaded } = useUser();

  // Protect this layout - only ADMIN can access
  const { isLoaded, userRole } = useRoleBasedRedirect({
    allowedRoles: [UserRole.ADMIN],
  });

  // Show loading while checking auth or roles OR if user is not admin (during redirect)
  if (!isLoaded || !isUserLoaded || !user || userRole !== UserRole.ADMIN) {
    return <LoadingSpinner />;
  }

  return <Layout isAdmin>{children}</Layout>;
}
