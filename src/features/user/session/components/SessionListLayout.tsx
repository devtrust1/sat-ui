'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface SessionListLayoutProps {
  children: React.ReactNode;
}

export function SessionListLayout({ children }: SessionListLayoutProps) {
  const t = useTranslations();

  return (
    <div className="container mx-auto max-w-screen-2xl px-4 py-8">
      <div className="mb-6">
        <Link href="../sessions">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft />
            {t('sessions.backToSessions')}
          </Button>
        </Link>
      </div>

      {children}
    </div>
  );
}
