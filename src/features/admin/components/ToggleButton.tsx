import React from 'react';
import { cn } from '@/lib/utils';

export interface ToggleButtonProps {
  label: string;
  isActive: boolean;
  onToggle: () => void;
  variant?: 'default' | 'compact';
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable toggle button component for admin settings
 * Uses theme variables for consistent styling
 */
export function ToggleButton({
  label,
  isActive,
  onToggle,
  variant = 'default',
  disabled = false,
  className,
}: ToggleButtonProps) {
  const baseClasses =
    'font-medium transition-all duration-200  focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2';
  const sizeClasses = variant === 'compact' ? 'px-4 py-1.5 text-xs' : 'px-5 py-2 text-sm';
  const stateClasses = isActive
    ? 'bg-primary text-primary-foreground shadow-sm'
    : 'border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      className={cn(baseClasses, sizeClasses, stateClasses, disabledClasses, className)}
      aria-pressed={isActive}
    >
      {label}
    </button>
  );
}
