export function SessionSkeleton() {
  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          {/* Header skeleton */}
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
            <div className="h-4 w-48 rounded bg-gray-300 dark:bg-gray-600"></div>
            <div className="h-5 w-20 rounded-full bg-gray-300 dark:bg-gray-600"></div>
          </div>

          {/* Meta info skeleton */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <div className="h-4 w-4 rounded bg-gray-300 dark:bg-gray-600"></div>
              <div className="h-3 w-16 rounded bg-gray-300 dark:bg-gray-600"></div>
            </div>
            <div className="h-3 w-24 rounded bg-gray-300 dark:bg-gray-600"></div>
            <div className="h-3 w-20 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>

          {/* Last point skeleton (conditional) */}
          <div className="h-3 w-64 rounded bg-gray-300 dark:bg-gray-600"></div>
        </div>

        {/* Action buttons skeleton */}
        <div className="ml-4 flex flex-col gap-2">
          <div className="h-9 w-28 rounded-md bg-gray-300 dark:bg-gray-600"></div>
          <div className="h-9 w-28 rounded-md bg-gray-300 dark:bg-gray-600"></div>
        </div>
      </div>
    </div>
  );
}
