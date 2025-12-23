'use client';
import StatCard from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '@/features/user/api/userApi';
import { UserStatsSkeleton } from '@/features/user/home/components/UserStatsSkeleton';
import ResumeSessionModal from '@/features/user/session/components/ResumeSessionModal';
import { formatDateLocalized, formatDuration } from '@/lib/dateUtils';
import { usePathname } from 'next/navigation';

export default function HomePage() {
  const t = useTranslations();
  const { getLocalizedPath, currentLocale } = useLocalizedNavigation();
  const pathname = usePathname();

  const { data, isLoading } = useQuery({
    queryKey: ['userStats', pathname],
    queryFn: () => userApi.getUserStats(),
    staleTime: 0,
    refetchOnMount: 'always',
  });
  const stats = [
    {
      icon: '/images/totalStudy.png',
      iconAlt: 'Total study time icon',
      value:
        data?.totalStudyTimeThisWeek != null ? formatDuration(data.totalStudyTimeThisWeek) : '-',
      label: t('home.totalStudyTime'),
    },
    {
      icon: '/images/conceptLearn.png',
      iconAlt: 'Concepts learned icon',
      value: data?.conceptsLearned.toString(),
      label: t('home.conceptsLearned'),
    },
    {
      icon: '/images/latestSession.png',
      iconAlt: 'Latest session icon',
      value: data?.latestSessionDate
        ? formatDateLocalized(new Date(data.latestSessionDate).toISOString(), t, currentLocale)
        : '-',
      label: t('home.latestSession'),
    },
  ];

  if (isLoading) {
    return <UserStatsSkeleton />;
  }

  return (
    <div className="mx-auto max-w-screen-2xl px-4">
      {/* Resume Session Modal - Auto-shows if incomplete sessions exist */}
      <ResumeSessionModal />

      <h2 className="text-foreground mb-6 text-center text-4xl font-bold">{t('home.title')}</h2>
      <div className="mx-auto w-full max-w-md">
        <Link href={getLocalizedPath('/sessions')} className="mb-8 text-center">
          <Button className="w-full cursor-pointer border-none text-white">
            {t('home.startSession')}
          </Button>
        </Link>
        <div className="mt-12 space-y-2">
          {stats.map((stat, index) => (
            <StatCard
              key={`stat-${index}`}
              icon={stat.icon}
              iconAlt={stat.iconAlt}
              value={stat.value ?? '-'}
              label={stat.label}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
