import React from 'react';
import { useTranslations } from 'next-intl';
import StatCard from '@/components/StatCard';
import { useQuery } from '@tanstack/react-query';
import { adminApi, AdminStatsResponse } from '../api/adminApi';
import { StatsOverviewSkeleton } from './StatsOverviewSkeleton';

interface Stat {
  icon: string;
  iconAlt: string;
  value: string;
  label: string;
}

interface StatsOverviewProps {
  stats?: Stat[];
}

/**
 * Stats overview component for admin dashboard
 * Displays key metrics in a responsive grid
 */
export function StatsOverview({ stats: customStats }: StatsOverviewProps) {
  const t = useTranslations();
  const { data, isLoading } = useQuery<AdminStatsResponse>({
    queryKey: ['adminStats'],
    queryFn: () => adminApi.getStats(),
  });

  // Show skeleton while loading
  if (isLoading) {
    return <StatsOverviewSkeleton />;
  }

  // Default stats - can be overridden by props
  const defaultStats: Stat[] = [
    {
      icon: '/images/totalStudy.png',
      iconAlt: 'totalSessionsCompleted',
      value: data?.totalSessions?.toString() || '0',
      label: t('admin.totalSessionsCompleted'),
    },
    {
      icon: '/images/conceptLearn.png',
      iconAlt: 'averageSessionDuration',
      value: data?.averageSessionDuration || '0 mins',
      label: t('admin.averageSessionDuration'),
    },
    {
      icon: '/images/latestSession.png',
      iconAlt: 'activeUsers',
      value: data?.activeUsers.toString() || '0',
      label: t('admin.activeUsers'),
    },
  ];

  const stats = customStats || defaultStats;

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat, index) => (
        <StatCard
          key={`stat-${index}`}
          icon={stat.icon}
          iconAlt={stat.iconAlt}
          value={stat.value}
          label={stat.label}
        />
      ))}
    </div>
  );
}
