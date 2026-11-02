import { DailyHabitEntries } from '@/entities';
import { format } from 'date-fns';
import { X, Calendar, CheckCircle, XCircle, Smile, AlertTriangle, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface EntryDetailModalProps {
  entry: DailyHabitEntries;
  onClose: () => void;
}

export default function EntryDetailModal({ entry, onClose }: EntryDetailModalProps) {
  const date = new Date(entry.entryDate || entry._createdDate || '');

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-secondary/80"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-buttonbackground rounded-sm p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-primary hover:opacity-70 transition-opacity"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-primary" />
              <h2 className="font-heading text-3xl text-primary">
                {format(date, 'dd MMMM yyyy')}
              </h2>
            </div>

            <div className="flex items-center gap-3 p-4 bg-background rounded-sm">
              {entry.isRelapse ? (
                <>
                  <XCircle className="w-8 h-8 text-destructive" />
                  <div>
                    <div className="font-heading text-xl text-primary">रिलैप्स हुआ</div>
                    <div className="font-paragraph text-sm text-primary/70">दिन {entry.dayCount || 0}</div>
                  </div>
                </>
              ) : (
                <>
                  <CheckCircle className="w-8 h-8 text-primary" />
                  <div>
                    <div className="font-heading text-xl text-primary">सफल दिन</div>
                    <div className="font-paragraph text-sm text-primary/70">दिन {entry.dayCount || 0}</div>
                  </div>
                </>
              )}
            </div>

            {entry.moodDescription && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Smile className="w-5 h-5 text-primary" />
                  <h3 className="font-heading text-xl text-primary">मूड</h3>
                </div>
                <p className="font-paragraph text-base text-primary pl-7">
                  {entry.moodDescription}
                </p>
              </div>
            )}

            {entry.triggerIdentified && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-primary" />
                  <h3 className="font-heading text-xl text-primary">ट्रिगर/कारण</h3>
                </div>
                <p className="font-paragraph text-base text-primary pl-7">
                  {entry.triggerIdentified}
                </p>
              </div>
            )}

            {entry.dailyNotes && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <h3 className="font-heading text-xl text-primary">नोट्स</h3>
                </div>
                <p className="font-paragraph text-base text-primary pl-7">
                  {entry.dailyNotes}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
