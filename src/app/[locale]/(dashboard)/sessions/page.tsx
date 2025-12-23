'use client';

import { useState, useRef, useEffect } from 'react';
import VoiceSession from '@/features/user/session/components/VoiceSession';
import { DataRetentionDisclaimer } from '@/features/user/session/components/DataRetentionDisclaimer';
import Link from 'next/link';
import { History, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '@/features/user/api/userApi';
import { useTranslations } from 'next-intl';
import { useSession } from '@/context/SessionContext';
import { useTheme } from 'next-themes';

const Page = () => {
  const t = useTranslations();
  const [videoLoaded, setVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { isSessionEnded, currentSessionId } = useSession();
  const { resolvedTheme } = useTheme();

  const isSessionActive = currentSessionId !== null && !isSessionEnded;

  useEffect(() => {
    if (videoRef.current) {
      if (isSessionActive) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isSessionActive]);

  const { data: sessionCount, isLoading } = useQuery({
    queryKey: ['sessionCounts'],
    queryFn: async () => await userApi.getSessionCounts(),
  });

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-start gap-3 sm:justify-end">
        <Link
          href="./sessions/incomplete"
          className="dark:hover:bg-gray-750 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
        >
          <History className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('sessions.incompleteSessions')}
          </span>
          {!isLoading && sessionCount && sessionCount.incompleteCount > 0 && (
            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
              {sessionCount.incompleteCount}
            </span>
          )}
        </Link>

        <Link
          href="./sessions/complete"
          className="dark:hover:bg-gray-750 flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 transition-all hover:bg-gray-50 hover:text-white dark:border-gray-700 dark:bg-gray-800"
        >
          <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {t('sessions.completeSessions') || 'Complete Sessions'}
          </span>
          {!isLoading && sessionCount && sessionCount?.completeCount > 0 && (
            <span className="rounded-full bg-green-600 px-2 py-0.5 text-xs font-semibold text-white">
              {sessionCount?.completeCount}
            </span>
          )}
        </Link>
      </div>

      <div className="grid min-h-[calc(100vh-150px)] flex-1 items-stretch gap-4 md:grid-cols-[400px_1fr] md:gap-6">
        {/* Video - full width on mobile, fixed width on desktop */}
        <div className="relative self-start pt-4">
          {/* Video Skeleton Loader - matches video aspect ratio 439:780 */}
          {!videoLoaded && (
            <div
              className="flex w-full items-center justify-center rounded-lg bg-gray-200 dark:bg-gray-700"
              style={{ aspectRatio: '439 / 780' }}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-teal-500 dark:border-gray-600 dark:border-t-teal-400" />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {t('sessions.loadingVideo') || 'Loading video...'}
                </span>
              </div>
            </div>
          )}
          <video
            ref={videoRef}
            src={resolvedTheme === 'dark' ? '/images/satDark.mp4' : '/images/SAT.mp4'}
            className={`h-auto w-full rounded-lg object-contain md:max-h-full ${
              videoLoaded ? 'block' : 'hidden'
            }`}
            width="439"
            height="780"
            loop
            muted
            playsInline
            onLoadedData={() => setVideoLoaded(true)}
            onCanPlay={() => setVideoLoaded(true)}
          >
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Voice Session */}
        <div className="h-full w-full overflow-y-auto rounded-lg">
          <VoiceSession />
          <DataRetentionDisclaimer />
        </div>
      </div>
    </div>
  );
};

export default Page;
