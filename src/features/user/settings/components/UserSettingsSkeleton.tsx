import React from 'react';

/**
 * Skeleton loader for UserSettings component
 * Displays placeholder content while settings are loading
 */
export function UserSettingsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Notification Settings */}
      <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
        <div className="bg-muted mb-4 h-6 w-48 animate-pulse rounded"></div>
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={`notification-${i}`} className="flex items-center justify-between">
              <div className="bg-muted h-5 w-40 animate-pulse rounded"></div>
              <div className="bg-muted h-6 w-12 animate-pulse rounded-full"></div>
            </div>
          ))}
        </div>
      </div>

      {/* Study Preferences */}
      <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
        <div className="bg-muted mb-4 h-6 w-40 animate-pulse rounded"></div>
        <div className="space-y-4">
          <div>
            <div className="bg-muted mb-2 h-5 w-32 animate-pulse rounded"></div>
            <div className="bg-muted h-10 w-full animate-pulse rounded-lg"></div>
          </div>
          <div>
            <div className="bg-muted mb-2 h-5 w-28 animate-pulse rounded"></div>
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={`difficulty-${i}`}
                  className="bg-muted h-10 w-20 animate-pulse rounded-lg"
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Display Settings */}
      <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
        <div className="bg-muted mb-4 h-6 w-36 animate-pulse rounded"></div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={`display-${i}`}>
              <div className="bg-muted mb-2 h-5 w-24 animate-pulse rounded"></div>
              <div className="flex gap-2">
                {[1, 2, 3].map((j) => (
                  <div
                    key={`option-${j}`}
                    className="bg-muted h-10 w-24 animate-pulse rounded-lg"
                  ></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Session Settings */}
      <div className="border-border bg-card rounded-xl border p-6 shadow-sm">
        <div className="bg-muted mb-4 h-6 w-36 animate-pulse rounded"></div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={`session-${i}`}>
              <div className="bg-muted mb-2 h-5 w-32 animate-pulse rounded"></div>
              <div className="bg-muted h-10 w-full animate-pulse rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
