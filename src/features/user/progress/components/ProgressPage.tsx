import StatCard from '@/components/StatCard';
import { ProgressData } from '../types/types';
import AchievementBadge from './AchievementBadge';
import { useTranslations } from 'next-intl';

const ProgressPage: React.FC<ProgressData> = ({
  sessionsCompleted,
  averageDuration,
  totalStudyTime,
  achievements,
}) => {
  const t = useTranslations();

  const stats = [
    {
      icon: '/images/progressIcon/sessionCompleted.png',
      value: sessionsCompleted.toString(),
      label: t('progress.sessionsCompleted'),
    },
    {
      icon: '/images/progressIcon/averageTime.png',
      value: averageDuration,
      label: t('progress.averageDuration'),
    },
    {
      icon: '/images/progressIcon/totalStudy.png',
      value: totalStudyTime,
      label: t('progress.totalStudyTime'),
    },
  ];

  return (
    <div className="mx-auto max-w-screen-2xl px-4">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-gray-900">{t('progress.title')}</h1>
      </div>

      <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        {stats.map((stat, index) => (
          <StatCard
            key={`stat-${index}`}
            icon={stat.icon}
            value={stat.value}
            label={stat.label}
            iconAlt={''}
          />
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-8">
        {achievements.map((achievement) => (
          <AchievementBadge key={achievement.id} {...achievement} />
        ))}
      </div>
    </div>
  );
};

export default ProgressPage;
