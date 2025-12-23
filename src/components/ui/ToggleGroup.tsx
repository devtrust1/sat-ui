'use client';
import React from 'react';
import { cn } from '@/lib/utils';

interface ToggleGroupProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Wrap multiple <ToggleButton /> components to auto-handle borders & rounded corners
 */
export function ToggleGroup({ children, className }: ToggleGroupProps) {
  return (
    <div
      className={cn(
        'border-primary inline-flex flex-wrap overflow-hidden rounded-lg border-2 sm:flex-nowrap',
        '[&>button]:rounded-none [&>button]:border-0',
        '[&>button:first-child]:rounded-l-md [&>button:last-child]:rounded-r-md',
        '[&>button:not(:first-child)]:border-l sm:[&>button:not(:first-child)]:border-l',
        className
      )}
    >
      {children}
    </div>
  );
}
