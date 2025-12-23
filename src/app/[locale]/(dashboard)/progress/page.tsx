'use client';
import React, { useEffect } from 'react';
import { ProgressData } from '@/features/user/progress/types/types';
import ProgressPage from '@/features/user/progress/components/ProgressPage';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '@/features/user/api/userApi';
import { useMetricsStore } from '@/features/user/store/metricsStore';
import { formatDuration } from '@/lib/dateUtils';
import { useTranslations } from 'next-intl';

const ProgressPageWithDefaults: React.FC = () => {
  const t = useTranslations();
  const {
    data: statsData,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => userApi.getUserStats(),
  });

  const { data: metricsData, isLoading: metricsLoading } = useQuery({
    queryKey: ['progressMetrics'],
    queryFn: () => userApi.getProgressMetrics(),
  });

  const { metrics, setMetrics } = useMetricsStore();

  // Update metrics store when data is fetched
  useEffect(() => {
    if (metricsData) {
      setMetrics(metricsData);
    }
  }, [metricsData, setMetrics]);

  // Show loading state
  if (statsLoading || metricsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-teal-600"></div>
          <p className="text-gray-600">{t('progress.loadingProgress')}</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (statsError) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600">{t('progress.errorLoadingProgress')}</p>
          <p className="text-sm text-gray-600">{(statsError as Error)?.message}</p>
        </div>
      </div>
    );
  }

  // Use the fetched metrics data or fallback to store
  const activeMetrics = metricsData || metrics;

  // Calculate dynamic achievements based on real metrics
  const achievements = [
    {
      id: 'streaker',
      title: t('progress.achievementStreaker'),
      icon: '/images/progressIcon/streaker.png',
      progressText:
        activeMetrics?.streakerStatus === 'completed'
          ? t('progress.medalCompleted')
          : t('progress.progressToAllStar'),
      progress: activeMetrics?.streakerProgress || 0,
      total: activeMetrics?.streakerThreshold || 200,
      badgeColor: 'bg-yellow-500',
      gradientFrom: '#C7AF27',
      gradientTo: '#C7AF27',
      rating: Math.min(Math.floor((activeMetrics?.streakerProgress || 0) / 40) + 1, 5),
      status: activeMetrics?.streakerStatus || 'in_progress',
      description: t('progress.achievementStreakerDesc'),
    },
    {
      id: 'spreading-joy',
      title: t('progress.achievementSpreadingJoy'),
      progressText:
        activeMetrics?.spreadingJoyStatus === 'completed'
          ? t('progress.medalCompleted')
          : t('progress.progressToGold'),
      icon: '/images/progressIcon/bxsJoystick.png',
      progress: activeMetrics?.spreadingJoyProgress || 0,
      total: activeMetrics?.spreadingJoyThreshold || 100,
      badgeColor: 'bg-gray-500',
      gradientFrom: '#9F9F8F',
      gradientTo: '#9F9F8F',
      rating: Math.min(Math.floor((activeMetrics?.spreadingJoyProgress || 0) / 20) + 1, 5),
      status: activeMetrics?.spreadingJoyStatus || 'in_progress',
      description: t('progress.achievementSpreadingJoyDesc'),
    },
    {
      id: 'say-cheese',
      title: t('progress.achievementSayCheese'),
      progressText:
        activeMetrics?.sayCheeseStatus === 'completed'
          ? t('progress.medalCompleted')
          : t('progress.progressToSilver'),
      icon: '/images/progressIcon/photoCamera.png',
      progress: activeMetrics?.sayCheeseProgress || 0,
      total: activeMetrics?.sayCheeseThreshold || 100,
      badgeColor: 'bg-amber-700',
      gradientFrom: '#AA8651',
      gradientTo: '#AA8651',
      rating: Math.min(Math.floor((activeMetrics?.sayCheeseProgress || 0) / 20) + 1, 5),
      status: activeMetrics?.sayCheeseStatus || 'in_progress',
      description: t('progress.achievementSayCheeseDesc'),
    },
  ];

  const progressPageData: ProgressData = {
    sessionsCompleted: statsData?.totalSessions || 0,
    averageDuration: statsData?.averageSessionDuration || '0m',
    totalStudyTime:
      statsData?.totalStudyTimeThisWeek != null
        ? formatDuration(statsData.totalStudyTimeThisWeek)
        : '-',

    achievements,
  };

  return <ProgressPage {...progressPageData} />;
};

export default ProgressPageWithDefaults;
