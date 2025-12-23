'use client';

import { Settings as SettingsIcon, LogOut, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useClerk, useUser } from '@clerk/nextjs';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useDropdown } from '@/hooks/useDropdown';
import { getUserInitials, getUserDisplayName, getUserRole, getUserEmail } from '@/lib/user-utils';
import { handleLogout } from '@/lib/auth-utils';

interface UserDropdownProps {
  isAdmin?: boolean;
}

export function UserDropdown({ isAdmin = false }: UserDropdownProps) {
  const { signOut } = useClerk();
  const { user } = useUser();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { isOpen, toggle, close, dropdownRef } = useDropdown();
  const t = useTranslations();
  const { getLocalizedPath } = useLocalizedNavigation();

  if (!user) return null;

  const onLogout = () => {
    close();
    handleLogout({
      signOut,
      redirectUrl: getLocalizedPath('/sign-in'),
      onStart: () => setIsLoggingOut(true),
      onError: () => setIsLoggingOut(false),
    });
  };

  const initials = getUserInitials(user);
  const displayName = getUserDisplayName(user);
  const role = getUserRole(user);
  const email = getUserEmail(user);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggle}
        className="focus:ring-primary/50 flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:outline-none"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {/* User Avatar */}
        <div className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold shadow-sm">
          {initials}
        </div>

        {/* User Info */}
        <div className="hidden text-left sm:block">
          <div className="text-foreground leading-tight font-medium">{displayName}</div>
          <div className="text-muted-foreground text-xs">{role}</div>
        </div>

        {/* Dropdown Arrow */}
        <ChevronDown
          className={`text-muted-foreground h-4 w-4 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop overlay for mobile */}
          <div className="fixed inset-0 z-40 bg-black/20 sm:hidden" onClick={close} />

          <div className="border-border bg-background animate-in slide-in-from-top-2 absolute top-full right-0 z-50 mt-2 w-64 rounded-lg border shadow-lg duration-200">
            {/* User Info Header */}
            <div className="border-border border-b p-4">
              <div className="flex items-center gap-3">
                <div className="bg-primary text-primary-foreground flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold shadow-sm">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-foreground truncate font-medium">{displayName}</div>
                  <div className="text-muted-foreground truncate text-sm">{email}</div>
                  <div className="mt-2">
                    <span className="bg-primary/10 text-primary inline-flex items-center rounded-md px-2 py-1 text-xs font-medium">
                      {role}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-2">
              {!isAdmin && (
                <Link
                  href={getLocalizedPath('/settings')}
                  className="text-foreground hover:bg-muted focus:bg-muted flex items-center gap-3 px-4 py-3 text-sm transition-colors focus:outline-none"
                  onClick={close}
                >
                  <SettingsIcon className="text-muted-foreground h-4 w-4" />
                  <span>{t('nav.settings')}</span>
                </Link>
              )}

              <hr className="border-border my-1" />

              <button
                onClick={onLogout}
                disabled={isLoggingOut}
                className="text-foreground hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive flex w-full items-center gap-3 px-4 py-3 text-sm transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span>{isLoggingOut ? t('common.loading') : t('nav.logout')}</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
