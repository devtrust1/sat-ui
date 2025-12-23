'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@clerk/nextjs';
import { useEffect } from 'react';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useRouter } from 'next/navigation';
import { UserDropdown } from './UserDropdown';
import { BottomNavigation } from './BottomNavigation';
import { useTheme } from 'next-themes';

interface LayoutProps {
  children: React.ReactNode;
  currentPage?: string;
  isAdmin?: boolean;
}

/**
 * Main layout component for the application
 * Renders header with user dropdown and bottom navigation (for non-admin users)
 */
export default function Layout({ children, isAdmin = false }: LayoutProps) {
  const router = useRouter();
  const { user, isLoaded: isUserLoaded } = useUser();
  const { getLocalizedPath } = useLocalizedNavigation();
  const { resolvedTheme } = useTheme();

  // Redirect to sign-in if not authenticated
  useEffect(() => {
    if (isUserLoaded && !user) {
      router.push(getLocalizedPath('/sign-in'));
    }
  }, [isUserLoaded, user, router, getLocalizedPath]);

  return (
    <div className="bg-background flex min-h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <Link href={getLocalizedPath('/home')} className="flex items-center gap-2">
            <Image
              src={resolvedTheme === 'dark' ? '/images/logoDark.png' : '/images/logoLight.png'}
              alt="Site Logo"
              width={140}
              height={60}
              priority
            />
          </Link>
        </div>

        {/* User Dropdown Menu */}
        {user && <UserDropdown isAdmin={isAdmin} />}
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">{children}</main>

      {/* Bottom Navigation (Student Only) */}
      {!isAdmin && <BottomNavigation />}
    </div>
  );
}
