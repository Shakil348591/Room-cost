import { motion } from 'framer-motion';
import { DailyHabitEntries } from '@/entities';
import { format } from 'date-fns';
import { CheckCircle, XCircle, Calendar } from 'lucide-react';

interface EntriesListProps {
  entries: DailyHabitEntries[];
  isLoading: boolean;
  onEntryClick: (entry: DailyHabitEntries) => void;
}

export default function EntriesList({ entries, isLoading, onEntryClick }: EntriesListProps) {
  if (isLoading) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {entries.map((entry, index) => {
        const date = new Date(entry.entryDate || entry._createdDate || '');
        
        return (
          <motion.button
            key={entry._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            onClick={() => onEntryClick(entry)}
            className="bg-buttonbackground rounded-sm p-6 text-left hover:scale-[1.02] transition-transform"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span className="font-paragraph text-sm text-primary">
                  {format(date, 'dd MMMM yyyy')}
                </span>
              </div>
              {entry.isRelapse ? (
                <XCircle className="w-6 h-6 text-destructive" />
              ) : (
                <CheckCircle className="w-6 h-6 text-primary" />
              )}
            </div>

            <div className="space-y-2">
              <div className="font-heading text-2xl text-primary">
                दिन {entry.dayCount || 0}
              </div>
              
              <div className="font-paragraph text-sm text-primary/70">
                {entry.isRelapse ? 'रिलैप्स हुआ' : 'सफल दिन'}
              </div>

              {entry.moodDescription && (
                <div className="font-paragraph text-sm text-primary line-clamp-2 mt-3">
                  मूड: {entry.moodDescription}
                </div>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
