import { motion } from 'framer-motion';
import { Flame, Award, Calendar, TrendingUp } from 'lucide-react';

interface ProgressStatsProps {
  currentStreak: number;
  longestStreak: number;
  totalCleanDays: number;
  totalEntries: number;
}

export default function ProgressStats({
  currentStreak,
  longestStreak,
  totalCleanDays,
  totalEntries
}: ProgressStatsProps) {
  const stats = [
    {
      icon: Flame,
      label: 'Current Streak',
      value: currentStreak,
      suffix: 'days'
    },
    {
      icon: Award,
      label: 'Longest Streak',
      value: longestStreak,
      suffix: 'days'
    },
    {
      icon: TrendingUp,
      label: 'Total Clean Days',
      value: totalCleanDays,
      suffix: 'days'
    },
    {
      icon: Calendar,
      label: 'Total Entries',
      value: totalEntries,
      suffix: 'entries'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="bg-buttonbackground rounded-sm p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <stat.icon className="w-8 h-8 text-primary" />
          </div>
          <div>
            <div className="font-heading text-4xl text-primary mb-1">
              {stat.value}
            </div>
            <div className="font-paragraph text-sm text-primary/70">
              {stat.suffix}
            </div>
          </div>
          <div className="font-paragraph text-base text-primary">
            {stat.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
