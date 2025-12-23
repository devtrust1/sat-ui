import { AchievementBadgeProps } from '../types/types';
import { memo } from 'react';
import Image from 'next/image';
import StarRating from '@/components/ui/StarRating';
import * as Progress from '@radix-ui/react-progress';

const AchievementBadge = memo<AchievementBadgeProps>(function AchievementBadge({
  id,
  title,
  icon,
  progress,
  progressText,
  total,
  rating,
  gradientFrom,
  gradientTo,
  description,
}) {
  const progressPercentage = (progress / total) * 100;
  return (
    <>
      <div className="group relative cursor-pointer">
        {/* Hover Tooltip */}
        {description && (
          <div className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-full opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <div
              className="relative rounded-lg bg-gray-900 px-4 py-3 text-sm text-white shadow-lg dark:bg-gray-700"
              style={{ maxWidth: '320px', minWidth: '250px' }}
            >
              <p className="text-center leading-relaxed">{description}</p>
              {/* Tooltip arrow */}
              <div className="absolute top-full left-1/2 -translate-x-1/2">
                <div className="border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
              </div>
            </div>
          </div>
        )}

        <div className="relative">
          <svg
            viewBox="0 0 192 224"
            className="h-full w-full drop-shadow-lg transition-transform duration-200 group-hover:scale-105"
            style={{ filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.15))' }}
          >
            <defs>
              <linearGradient id={`shield-gradient-${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={gradientFrom} />
                <stop offset="100%" stopColor={gradientTo} />
              </linearGradient>
            </defs>

            <path
              d="M 16 8 L 176 8 Q 184 8 184 16 L 184 120 Q 184 140 176 156 L 96 208 L 16 156 Q 8 140 8 120 L 8 16 Q 8 8 16 8 Z"
              fill={`url(#shield-gradient-${id})`}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
            <div className="mb-5 flex flex-col items-center">
              <Image src={icon} alt={title} width={48} height={48} className="object-contain" />

              <h3 className="mb-1 text-center text-[16px] leading-tight font-semibold">{title}</h3>
            </div>

            <p className="mb-3 text-xs font-medium opacity-90">
              {progressText}:<span className="ml-1 text-black">{`${progress}/${total}`}</span>
            </p>

            {/* Radix UI Progress Bar */}
            <Progress.Root
              className="bg-opacity-20 relative mb-4 h-2 w-24 overflow-hidden rounded-full bg-white"
              value={progressPercentage}
            >
              <Progress.Indicator
                className="h-full rounded-full bg-black transition-all duration-500 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </Progress.Root>

            <div className="flex flex-col items-center">
              <StarRating layout="column" rating={rating} />
            </div>

            {/* Info icon indicator - DISABLED since modal is commented out */}
            {/* {description && (
            <div className="absolute bottom-4 right-4 opacity-0 transition-opacity group-hover:opacity-100">
              <Info size={16} className="text-white drop-shadow-md" />
            </div>
          )} */}
          </div>
        </div>

        {/* Achievement Description Popup - TEMPORARILY DISABLED */}
        {/* {showPopup && description && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowPopup(false)}
        >
          <div
            className="relative max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 rounded-full p-1 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            >
              <X size={20} />
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex-shrink-0">
                <Image src={icon} alt={title} width={48} height={48} className="object-contain" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{title}</h3>
            </div>

            <p className="mb-4 text-gray-700 dark:text-gray-300">{description}</p>

            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">{progressText}</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  {progress}/{total}
                </span>
              </div>
              <Progress.Root
                className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-600"
                value={progressPercentage}
              >
                <Progress.Indicator
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-600 transition-all duration-500 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                />
              </Progress.Root>
              <div className="mt-2">
                <StarRating layout="row" rating={rating} />
              </div>
            </div>
          </div>
        </div>
      )} */}
      </div>
    </>
  );
});

export default AchievementBadge;
