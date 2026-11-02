import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle } from 'lucide-react';

interface DailyEntryFormProps {
  onSubmit: (isRelapse: boolean, notes: string, mood: string, trigger: string) => Promise<void>;
}

export default function DailyEntryForm({ onSubmit }: DailyEntryFormProps) {
  const [isRelapse, setIsRelapse] = useState<boolean | null>(null);
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState('');
  const [trigger, setTrigger] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRelapse === null) return;

    setIsSubmitting(true);
    try {
      await onSubmit(isRelapse, notes, mood, trigger);
      setIsRelapse(null);
      setNotes('');
      setMood('');
      setTrigger('');
    } catch (error) {
      console.error('Error submitting entry:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto bg-buttonbackground rounded-sm p-8 lg:p-12 space-y-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="space-y-6">
        <Label className="font-heading text-2xl text-primary block">
          Did you stay on track today?
        </Label>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setIsRelapse(false)}
            className={`p-6 rounded-sm border-2 transition-all ${
              isRelapse === false
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-buttonborder bg-background text-primary hover:border-primary'
            }`}
          >
            <CheckCircle className="w-8 h-8 mx-auto mb-3" />
            <span className="font-paragraph text-lg block">Yes, I stayed strong</span>
          </button>
          
          <button
            type="button"
            onClick={() => setIsRelapse(true)}
            className={`p-6 rounded-sm border-2 transition-all ${
              isRelapse === true
                ? 'border-destructive bg-destructive text-destructiveforeground'
                : 'border-buttonborder bg-background text-primary hover:border-destructive'
            }`}
          >
            <XCircle className="w-8 h-8 mx-auto mb-3" />
            <span className="font-paragraph text-lg block">No, I had a setback</span>
          </button>
        </div>
      </div>

      {isRelapse !== null && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="space-y-6"
        >
          <div className="space-y-3">
            <Label htmlFor="mood" className="font-paragraph text-base text-primary">
              How was your mood today?
            </Label>
            <Textarea
              id="mood"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="e.g., Happy, sad, stressed, calm..."
              className="min-h-[80px] bg-background border-buttonborder text-primary font-paragraph"
            />
          </div>

          {isRelapse && (
            <div className="space-y-3">
              <Label htmlFor="trigger" className="font-paragraph text-base text-primary">
                What triggered this?
              </Label>
              <Textarea
                id="trigger"
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                placeholder="e.g., Stress, loneliness, boredom..."
                className="min-h-[80px] bg-background border-buttonborder text-primary font-paragraph"
              />
            </div>
          )}

          <div className="space-y-3">
            <Label htmlFor="notes" className="font-paragraph text-base text-primary">
              Additional notes (optional)
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything else you'd like to share?"
              className="min-h-[100px] bg-background border-buttonborder text-primary font-paragraph"
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-paragraph text-base"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Entry'}
          </Button>
        </motion.div>
      )}
    </motion.form>
  );
}
