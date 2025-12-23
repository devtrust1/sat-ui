'use client';

import React from 'react';
import { clsx } from 'clsx';
import Image from 'next/image';
import { useTheme } from 'next-themes';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  // icon,
  className,
}) => {
  const { resolvedTheme } = useTheme();

  return (
    <div className={clsx('w-full', className)}>
      <div className="rounded-2xl border border-gray-100 bg-white/80 p-8 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/80 dark:shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mb-5 flex items-center justify-center">
            <Image
              src={resolvedTheme === 'dark' ? '/images/logoDark.png' : '/images/logoLight.png'}
              alt="CognitaZ Logo"
              width={140}
              height={60}
              priority
            />
          </div>
          <h1 className="mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-3xl font-bold text-transparent dark:from-gray-100 dark:to-gray-300">
            {title}
          </h1>
          {subtitle && <p className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
};
