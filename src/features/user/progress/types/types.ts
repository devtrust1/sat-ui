export interface AchievementBadgeProps {
  id: string;
  title: string;
  icon: string;
  progress: number;
  total: number;
  badgeColor: string;
  gradientFrom: string;
  gradientTo: string;
  rating: number;
  progressText: string;
  description?: string; // Achievement description for popup
}

export interface ProgressData {
  sessionsCompleted: number;
  averageDuration: string;
  totalStudyTime: string;
  achievements: AchievementBadgeProps[];
}
