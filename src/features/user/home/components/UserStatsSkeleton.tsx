import React from 'react';

/**
 * Skeleton loader for UserStats component
 * Displays placeholder content while stats are loading
 */
export function UserStatsSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse">
      <div className="bg-muted mx-auto mb-6 h-10 w-2/3 rounded"></div> {/* Title Skeleton */}
      <div className="mx-auto w-full max-w-md">
        <div className="bg-muted mb-8 h-12 w-full rounded"></div> {/* Button Skeleton */}
        <div className="mt-12 space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={`stat-skeleton-${index}`}
              className="bg-muted/50 flex items-center space-x-4 rounded border p-4"
            >
              <div className="bg-muted h-10 w-10 rounded-full"></div> {/* Icon */}
              <div className="flex-1 space-y-2">
                <div className="bg-muted h-4 w-1/2 rounded"></div> {/* Value */}
                <div className="bg-muted h-3 w-1/3 rounded"></div> {/* Label */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
