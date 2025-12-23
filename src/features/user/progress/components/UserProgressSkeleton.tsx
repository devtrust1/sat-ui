import React from 'react';

/**
 * Skeleton loader for UserProgress component
 * Displays placeholder content while progress is loading
 */
export function UserProgressSkeleton() {
  return (
    <div className="space-y-6">
      {/* Overall Progress Circle */}
      <div className="border-border bg-card rounded-xl border p-6 text-center shadow-sm">
        <div className="bg-muted mx-auto mb-4 h-32 w-32 animate-pulse rounded-full"></div>
        <div className="bg-muted mx-auto h-6 w-40 animate-pulse rounded"></div>
      </div>

      {/* Subject Progress Bars */}
      <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
        <div className="bg-muted mb-4 h-6 w-36 animate-pulse rounded"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={`progress-${i}`}>
              <div className="mb-2 flex justify-between">
                <div className="bg-muted h-4 w-20 animate-pulse rounded"></div>
                <div className="bg-muted h-4 w-12 animate-pulse rounded"></div>
              </div>
              <div className="bg-muted h-2 w-full animate-pulse rounded-full"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
          <div className="bg-muted mb-3 h-5 w-36 animate-pulse rounded"></div>
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div
                key={`improvement-${i}`}
                className="bg-muted h-4 w-full animate-pulse rounded"
              ></div>
            ))}
          </div>
        </div>
        <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
          <div className="bg-muted mb-3 h-5 w-40 animate-pulse rounded"></div>
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div
                key={`needswork-${i}`}
                className="bg-muted h-4 w-full animate-pulse rounded"
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
