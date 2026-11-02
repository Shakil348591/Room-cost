import { useMemo } from 'react';
import { DailyHabitEntries } from '@/entities';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ComposedChart } from 'recharts';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

interface ProgressChartProps {
  entries: DailyHabitEntries[];
}

export default function ProgressChart({ entries }: ProgressChartProps) {
  const chartData = useMemo(() => {
    const sortedEntries = [...entries].sort((a, b) => {
      const dateA = new Date(a.entryDate || a._createdDate || '');
      const dateB = new Date(b.entryDate || b._createdDate || '');
      return dateA.getTime() - dateB.getTime();
    });

    let streakCount = 0;
    return sortedEntries.map((entry) => {
      if (!entry.isRelapse) {
        streakCount++;
      } else {
        streakCount = 0;
      }

      const date = new Date(entry.entryDate || entry._createdDate || '');
      return {
        date: format(date, 'dd MMM'),
        streak: streakCount,
        status: entry.isRelapse ? 0 : 1
      };
    });
  }, [entries]);

  const maxStreak = useMemo(() => Math.max(...chartData.map(d => d.streak), 0), [chartData]);
  const currentStreak = chartData.length > 0 ? chartData[chartData.length - 1].streak : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="relative"
    >
      {/* Premium Header */}
      <div className="mb-12 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <TrendingUp className="w-6 h-6 text-primary" />
            </motion.div>
            <h3 className="font-heading text-2xl text-primary">Your Progress Timeline</h3>
          </div>
          <p className="text-primary/70 text-sm">Track your consistency and breakthrough moments</p>
        </div>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-right"
        >
          <div className="text-4xl font-heading text-primary font-bold">{currentStreak}</div>
          <div className="text-xs text-primary/60 uppercase tracking-widest">Current Streak</div>
        </motion.div>
      </div>

      {/* Premium Chart Container */}
      <div className="relative bg-gradient-to-br from-buttonbackground via-buttonbackground to-buttonbackground/80 border border-primary/20 p-12 overflow-hidden group">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10 group-hover:bg-primary/10 transition-colors duration-500" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl -z-10" />

        {/* Chart */}
        <div className="h-[450px] w-full relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
              <defs>
                <linearGradient id="premiumGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#000000" stopOpacity={0.4}/>
                  <stop offset="50%" stopColor="#000000" stopOpacity={0.15}/>
                  <stop offset="100%" stopColor="#000000" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#000000" stopOpacity={0.6}/>
                  <stop offset="100%" stopColor="#000000" stopOpacity={1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#000000" opacity={0.08} />
              <XAxis 
                dataKey="date" 
                stroke="#000000"
                opacity={0.5}
                style={{ fontSize: '13px', fontFamily: 'futura-lt-w01-book', fontWeight: '500' }}
                tick={{ fill: '#000000', opacity: 0.6 }}
              />
              <YAxis 
                stroke="#000000"
                opacity={0.5}
                style={{ fontSize: '13px', fontFamily: 'futura-lt-w01-book', fontWeight: '500' }}
                tick={{ fill: '#000000', opacity: 0.6 }}
                label={{ value: 'Streak (Days)', angle: -90, position: 'insideLeft', offset: 10, style: { fill: '#000000', fontFamily: 'futura-lt-w01-book', fontSize: '13px', fontWeight: '500' } }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1A1A1A',
                  border: '2px solid #000000',
                  borderRadius: '8px',
                  fontFamily: 'futura-lt-w01-book',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
                }}
                labelStyle={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: '14px' }}
                itemStyle={{ color: '#D9D2C9', fontSize: '13px' }}
                cursor={{ stroke: '#000000', strokeWidth: 1, opacity: 0.3 }}
              />
              <Area
                type="monotone"
                dataKey="streak"
                stroke="url(#lineGradient)"
                strokeWidth={3}
                fill="url(#premiumGradient)"
                isAnimationActive={true}
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats Footer */}
      <div className="mt-8 grid grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-primary/5 border border-primary/10 p-6 text-center"
        >
          <div className="text-2xl font-heading font-bold text-primary">{currentStreak}</div>
          <div className="text-xs text-primary/60 uppercase tracking-widest mt-2">Current Streak</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-primary/5 border border-primary/10 p-6 text-center"
        >
          <div className="text-2xl font-heading font-bold text-primary">{maxStreak}</div>
          <div className="text-xs text-primary/60 uppercase tracking-widest mt-2">Best Streak</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-primary/5 border border-primary/10 p-6 text-center"
        >
          <div className="text-2xl font-heading font-bold text-primary">{chartData.length}</div>
          <div className="text-xs text-primary/60 uppercase tracking-widest mt-2">Total Entries</div>
        </motion.div>
      </div>
    </motion.div>
  );
}
