import React from 'react';

/**
 * Skeleton loader for StatsOverview component
 * Displays placeholder cards while stats are loading
 */
export function StatsOverviewSkeleton() {
  return (
    <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((index) => (
        <div
          key={`stat-skeleton-${index}`}
          className="border-border bg-card rounded-xl border p-6 shadow-sm"
        >
          <div className="flex items-center gap-4">
            {/* Icon Skeleton */}
            <div className="bg-muted h-16 w-16 animate-pulse rounded-lg"></div>

            {/* Text Content Skeleton */}
            <div className="flex-1 space-y-3">
              {/* Value Skeleton */}
              <div className="bg-muted h-8 w-20 animate-pulse rounded"></div>

              {/* Label Skeleton */}
              <div className="bg-muted h-4 w-32 animate-pulse rounded"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
