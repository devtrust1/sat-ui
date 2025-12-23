import React from 'react';

/**
 * Skeleton loader for PrivacySection component
 * Displays placeholder content while privacy settings are loading
 */
export function PrivacySkeleton() {
  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      {/* Header Skeleton */}
      <div className="bg-muted mb-6 h-7 w-48 animate-pulse rounded"></div>

      {/* Settings Row Skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-6">
        {/* Data Retention Toggle */}
        <div>
          <div className="bg-muted mb-2 h-5 w-28 animate-pulse rounded"></div>
          <div className="flex gap-2">
            <div className="bg-muted h-10 w-16 animate-pulse rounded-lg"></div>
            <div className="bg-muted h-10 w-16 animate-pulse rounded-lg"></div>
          </div>
        </div>

        {/* Retention Duration */}
        <div>
          <div className="bg-muted mb-2 h-5 w-36 animate-pulse rounded"></div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={`duration-${i}`}
                className="bg-muted h-10 w-20 animate-pulse rounded-lg"
              ></div>
            ))}
          </div>
        </div>

        {/* Safety Mode Toggle */}
        <div>
          <div className="bg-muted mb-2 h-5 w-24 animate-pulse rounded"></div>
          <div className="flex gap-2">
            <div className="bg-muted h-10 w-20 animate-pulse rounded-lg"></div>
            <div className="bg-muted h-10 w-20 animate-pulse rounded-lg"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
