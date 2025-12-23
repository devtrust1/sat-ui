import Image from 'next/image';
import React from 'react';

interface StatCardProps {
  icon: string;
  iconAlt: string;
  value: string;
  label: string;
  valueColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  iconAlt,
  value,
  label,
  valueColor = 'text-[#00B8B8]',
}) => {
  return (
    <div className="flex items-start gap-6 rounded-xl bg-white p-4 shadow-sm dark:border dark:border-gray-700 dark:bg-gray-800">
      <Image
        src={icon}
        alt={iconAlt}
        width={48}
        height={48}
        className="object-contain"
        sizes="24px"
      />
      <div className="min-w-0 flex-1">
        <h3 className={`text-2xl font-bold ${valueColor} leading-tight dark:text-cyan-400`}>
          {value}
        </h3>
        <p className="text-muted-foreground text-base dark:text-gray-400">{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
