import React from 'react';

/**
 * Skeleton loader for LanguagesSection component
 * Displays placeholder content while language settings are loading
 */
export function LanguagesSkeleton() {
  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      {/* Header Skeleton */}
      <div className="bg-muted mb-6 h-7 w-28 animate-pulse rounded"></div>

      {/* Language Toggles Skeleton */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={`lang-skeleton-${i}`}>
            <div className="bg-muted mb-2 h-5 w-24 animate-pulse rounded"></div>
            <div className="flex gap-2">
              <div className="bg-muted h-10 w-20 animate-pulse rounded-lg"></div>
              <div className="bg-muted h-10 w-20 animate-pulse rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Speech Engine Settings Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[1, 2].map((i) => (
          <div key={`engine-skeleton-${i}`}>
            <div className="bg-muted mb-2 h-5 w-40 animate-pulse rounded"></div>
            <div className="bg-muted h-10 w-full animate-pulse rounded-lg"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
