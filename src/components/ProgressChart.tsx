import { useMemo } from 'react';
import { DailyHabitEntries } from '@/entities';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { format } from 'date-fns';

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

  return (
    <div className="bg-buttonbackground rounded-sm p-8">
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="streakGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#000000" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#000000" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#000000" opacity={0.1} />
            <XAxis 
              dataKey="date" 
              stroke="#000000"
              style={{ fontSize: '12px', fontFamily: 'futura-lt-w01-book' }}
            />
            <YAxis 
              stroke="#000000"
              style={{ fontSize: '12px', fontFamily: 'futura-lt-w01-book' }}
              label={{ value: 'स्ट्रीक (दिन)', angle: -90, position: 'insideLeft', style: { fill: '#000000', fontFamily: 'futura-lt-w01-book' } }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#D9D2C9',
                border: '1px solid #000000',
                borderRadius: '4px',
                fontFamily: 'futura-lt-w01-book'
              }}
              labelStyle={{ color: '#000000', fontWeight: 'bold' }}
            />
            <Area
              type="monotone"
              dataKey="streak"
              stroke="#000000"
              strokeWidth={2}
              fill="url(#streakGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-6 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-primary rounded-full"></div>
          <span className="font-paragraph text-sm text-primary">स्ट्रीक प्रगति</span>
        </div>
      </div>
    </div>
  );
}
