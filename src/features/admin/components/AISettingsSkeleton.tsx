import React from 'react';

/**
 * Skeleton loader for AISettingsSection component
 * Displays placeholder content while settings are loading
 */
export function AISettingsSkeleton() {
  return (
    <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
      {/* Header Skeleton */}
      <div className="bg-muted mb-6 h-7 w-32 animate-pulse rounded"></div>

      {/* AI System Prompt Skeleton */}
      <div className="mb-6">
        <div className="mb-3 flex items-start justify-between">
          <div className="bg-muted h-5 w-36 animate-pulse rounded"></div>
          <div className="bg-muted h-8 w-8 animate-pulse rounded-lg"></div>
        </div>
        <div className="bg-muted/30 space-y-2 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <div className="bg-muted mt-1 h-4 w-4 animate-pulse rounded-full"></div>
            <div className="bg-muted h-4 flex-1 animate-pulse rounded"></div>
          </div>
          <div className="flex items-start gap-2">
            <div className="bg-muted mt-1 h-4 w-4 animate-pulse rounded-full"></div>
            <div className="bg-muted h-4 w-3/4 animate-pulse rounded"></div>
          </div>
        </div>
      </div>

      {/* Tone Selector and Subjects Skeleton */}
      <div className="flex flex-wrap justify-between space-y-6">
        {/* Tone Selector */}
        <div>
          <div className="bg-muted mb-2 h-5 w-28 animate-pulse rounded"></div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-muted h-10 w-24 animate-pulse rounded-lg"></div>
            ))}
          </div>
        </div>

        {/* Subjects (Math, Science, History, Languages) */}
        {[1, 2, 3, 4].map((i) => (
          <div key={`subject-${i}`}>
            <div className="bg-muted mb-2 h-5 w-20 animate-pulse rounded"></div>
            <div className="flex gap-2">
              <div className="bg-muted h-10 w-16 animate-pulse rounded-lg"></div>
              <div className="bg-muted h-10 w-16 animate-pulse rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
