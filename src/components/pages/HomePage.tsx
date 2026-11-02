// HPI 1.7-V
import React, { useState, useEffect, useRef } from 'react';
import { BaseCrudService } from '@/integrations';
import { DailyHabitEntries } from '@/entities';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Calendar, Award, AlertCircle, ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DailyEntryForm from '@/components/DailyEntryForm';
import ProgressStats from '@/components/ProgressStats';
import ProgressChart from '@/components/ProgressChart';
import EntriesList from '@/components/EntriesList';
import EntryDetailModal from '@/components/EntryDetailModal';
import { Image } from '@/components/ui/image';

export default function HomePage() {
  // --- CANONICAL DATA SOURCES & LOGIC (PRESERVED EXACTLY) ---
  const [entries, setEntries] = useState<DailyHabitEntries[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasSubmittedToday, setHasSubmittedToday] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DailyHabitEntries | null>(null);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalCleanDays, setTotalCleanDays] = useState(0);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      setIsLoading(true);
      const result = await BaseCrudService.getAll<DailyHabitEntries>('dailyentries', {}, { limit: 1000 });
      const sortedEntries = result.items.sort((a, b) => {
        const dateA = new Date(a.entryDate || a._createdDate || '');
        const dateB = new Date(b.entryDate || b._createdDate || '');
        return dateB.getTime() - dateA.getTime();
      });
      setEntries(sortedEntries);
      checkTodaySubmission(sortedEntries);
      calculateStats(sortedEntries);
    } catch (error) {
      console.error('Error loading entries:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkTodaySubmission = (entriesList: DailyHabitEntries[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEntry = entriesList.find(entry => {
      const entryDate = new Date(entry.entryDate || entry._createdDate || '');
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === today.getTime();
    });
    
    setHasSubmittedToday(!!todayEntry);
  };

  const calculateStats = (entriesList: DailyHabitEntries[]) => {
    if (entriesList.length === 0) {
      setCurrentStreak(0);
      setLongestStreak(0);
      setTotalCleanDays(0);
      return;
    }

    const sortedByDate = [...entriesList].sort((a, b) => {
      const dateA = new Date(a.entryDate || a._createdDate || '');
      const dateB = new Date(b.entryDate || b._createdDate || '');
      return dateB.getTime() - dateA.getTime();
    });

    let current = 0;
    let longest = 0;
    let temp = 0;
    let cleanDays = 0;

    for (let i = 0; i < sortedByDate.length; i++) {
      const entry = sortedByDate[i];
      
      if (!entry.isRelapse) {
        cleanDays++;
        temp++;
        if (temp > longest) {
          longest = temp;
        }
      } else {
        temp = 0;
      }
    }

    for (let i = 0; i < sortedByDate.length; i++) {
      const entry = sortedByDate[i];
      if (!entry.isRelapse) {
        current++;
      } else {
        break;
      }
    }

    setCurrentStreak(current);
    setLongestStreak(longest);
    setTotalCleanDays(cleanDays);
  };

  const handleEntrySubmit = async (isRelapse: boolean, notes: string, mood: string, trigger: string) => {
    const newEntry: DailyHabitEntries = {
      _id: crypto.randomUUID(),
      entryDate: new Date().toISOString(),
      isRelapse,
      dailyNotes: notes,
      dayCount: currentStreak + (isRelapse ? 0 : 1),
      moodDescription: mood,
      triggerIdentified: trigger
    };

    try {
      await BaseCrudService.create('dailyentries', newEntry);
      await loadEntries();
    } catch (error) {
      console.error('Error creating entry:', error);
    }
  };
  // --- END CANONICAL DATA SOURCES ---

  // --- ANIMATION & LAYOUT REFS ---
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const yImage1 = useTransform(heroScroll, [0, 1], [0, 150]);
  const yImage2 = useTransform(heroScroll, [0, 1], [0, -100]);
  const opacityText = useTransform(heroScroll, [0, 0.5], [1, 0]);

  return (
    <div className="min-h-screen bg-background text-primary selection:bg-primary selection:text-background font-paragraph overflow-clip">
      <Header />
      
      <main className="w-full flex flex-col">
        
        {/* 
          HERO SECTION 
          Inspired by the provided image: Massive typography, editorial split layout, 
          generous negative space, and structural image placement.
        */}
        <section ref={heroRef} className="relative w-full min-h-[90vh] pt-32 pb-24 flex flex-col justify-between">
          <div className="w-full max-w-[120rem] mx-auto px-8 lg:px-16 z-10">
            <motion.h1 
              style={{ opacity: opacityText }}
              className="font-heading text-[12vw] leading-[0.85] tracking-tighter text-primary mb-16"
            >
              Crafting<br />Discipline
            </motion.h1>
          </div>

          <div className="w-full max-w-[120rem] mx-auto px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-16 items-end">
            {/* Left Content Column */}
            <div className="lg:col-span-4 space-y-12 pb-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <p className="text-xl lg:text-2xl leading-relaxed max-w-md">
                  Step into a world of premium self-mastery where tradition meets innovation. Track your progress, identify your strengths, and move towards a better tomorrow.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                {!hasSubmittedToday ? (
                  <div className="inline-flex items-center gap-4 px-6 py-4 border border-primary/30 bg-buttonbackground/50 backdrop-blur-sm">
                    <AlertCircle className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-widest font-semibold">Today's entry pending</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-4 px-6 py-4 border border-primary bg-primary text-primary-foreground">
                    <Award className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-widest font-semibold">Entry Completed</span>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Right Image Composition (Parallax) */}
            <div className="lg:col-span-8 grid grid-cols-2 gap-8 relative h-[60vh] lg:h-[70vh]">
              <motion.div 
                style={{ y: yImage1 }}
                className="relative w-full h-full pt-24"
              >
                <div className="w-full h-full overflow-hidden bg-buttonbackground">
                  <Image
                    src="https://static.wixstatic.com/media/848640_62326a54ad854d768d6e7248947de5b7~mv2.png?originWidth=1088&originHeight=576"
                    alt="Discipline and Focus"
                    className="w-full h-full object-cover grayscale contrast-125 opacity-90"
                  />
                </div>
              </motion.div>
              
              <motion.div 
                style={{ y: yImage2 }}
                className="relative w-full h-[80%] mt-auto"
              >
                <div className="w-full h-full overflow-hidden bg-secondary">
                  <Image
                    src="https://static.wixstatic.com/media/848640_31ba900e78634d6fb37b0477042ee2c8~mv2.png?originWidth=1088&originHeight=576"
                    alt="Journey of Progress"
                    className="w-full h-full object-cover sepia-[0.3]"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* HAIRLINE DIVIDER */}
        <div className="w-full max-w-[120rem] mx-auto px-8 lg:px-16">
          <div className="w-full h-px bg-primary/20" />
        </div>

        {/* 
          STATS OVERVIEW 
          High contrast section to break the visual rhythm.
        */}
        <section className="w-full bg-secondary text-secondary-foreground py-32 relative z-20">
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-16"
            >
              <div className="lg:col-span-1">
                <h2 className="font-heading text-4xl lg:text-5xl leading-tight">
                  The<br/>Metrics
                </h2>
                <p className="mt-6 text-secondary-foreground/70 text-lg">
                  A quantitative reflection of your commitment.
                </p>
              </div>
              <div className="lg:col-span-3">
                <ProgressStats
                  currentStreak={currentStreak}
                  longestStreak={longestStreak}
                  totalCleanDays={totalCleanDays}
                  totalEntries={entries.length}
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 
          DAILY ACTION SECTION 
          Editorial layout for the form or success message.
        */}
        <section className="w-full py-32 relative">
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
              
              {/* Sticky Section Title */}
              <div className="lg:col-span-4 relative">
                <div className="sticky top-32">
                  <h2 className="font-heading text-5xl lg:text-7xl leading-none mb-6">
                    Daily<br/>Chronicle
                  </h2>
                  <div className="w-12 h-px bg-primary mb-6" />
                  <p className="text-xl max-w-sm">
                    Honesty is the foundation of progress. Record your state of mind and actions for today.
                  </p>
                </div>
              </div>

              {/* Dynamic Content Area */}
              <div className="lg:col-span-8">
                {!hasSubmittedToday ? (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="bg-buttonbackground/30 border border-primary/10 p-8 lg:p-16"
                  >
                    <DailyEntryForm onSubmit={handleEntrySubmit} />
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="h-full min-h-[60vh] relative flex flex-col items-center justify-center text-center p-16 border border-primary/10 overflow-hidden group"
                  >
                    <div className="absolute inset-0 z-0">
                       <Image
                        src="https://static.wixstatic.com/media/848640_4dffae71e18d4736a3700c37c3343e12~mv2.png?originWidth=640&originHeight=448"
                        alt="Serenity"
                        className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-1000"
                      />
                    </div>
                    <div className="relative z-10 bg-background/80 backdrop-blur-md p-12 border border-primary/20">
                      <Award className="w-16 h-16 text-primary mx-auto mb-8" />
                      <h3 className="font-heading text-4xl lg:text-5xl mb-4">
                        Clarity Achieved
                      </h3>
                      <p className="text-lg max-w-md mx-auto">
                        Your entry for today has been securely recorded. Rest now, and prepare for tomorrow's journey.
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* VISUAL BREATHER */}
        <section className="w-full h-[80vh] relative overflow-hidden">
           <motion.div 
             initial={{ scale: 1.1 }}
             whileInView={{ scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 1.5, ease: "easeOut" }}
             className="w-full h-full"
           >
             <Image
                src="https://static.wixstatic.com/media/848640_cbd013ff92bd4afabd697bd6d613fc6a~mv2.png?originWidth=1920&originHeight=1280"
                alt="Atmospheric landscape"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-primary/20 mix-blend-multiply" />
           </motion.div>
        </section>

        {/* 
          PROGRESS VISUALIZATION 
          Rendered conditionally via CSS to prevent hook crashes if data is empty,
          though the original logic wrapped the whole section. We will wrap the content
          but keep the section structure for layout consistency.
        */}
        <section className={`w-full py-32 bg-buttonbackground/20 ${entries.length === 0 ? 'hidden' : 'block'}`}>
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex flex-col lg:flex-row justify-between items-end mb-16 border-b border-primary/20 pb-8">
                <div>
                  <h2 className="font-heading text-5xl lg:text-6xl mb-4">
                    Visualizing<br/>Time
                  </h2>
                  <p className="text-xl max-w-lg">
                    Observe the patterns of your behavior over time.
                  </p>
                </div>
                <div className="hidden lg:flex items-center gap-4 text-sm uppercase tracking-widest">
                  <span>Data Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
              
              <div className="bg-background border border-primary/10 p-8 shadow-2xl shadow-primary/5">
                <ProgressChart entries={entries} />
              </div>
            </motion.div>
          </div>
        </section>

        {/* 
          ENTRIES ARCHIVE 
        */}
        <section className={`w-full py-32 ${entries.length === 0 ? 'hidden' : 'block'}`}>
          <div className="max-w-[120rem] mx-auto px-8 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
              <div className="lg:col-span-3">
                <div className="sticky top-32">
                  <h2 className="font-heading text-4xl lg:text-5xl mb-6">
                    The<br/>Archive
                  </h2>
                  <p className="text-lg opacity-70">
                    A complete ledger of your recorded days.
                  </p>
                </div>
              </div>
              <div className="lg:col-span-9">
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <EntriesList
                    entries={entries}
                    isLoading={isLoading}
                    onEntryClick={setSelectedEntry}
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* 
          EMPTY STATE 
          Shown only when no entries exist and not loading.
        */}
        {!isLoading && entries.length === 0 && (
          <section className="w-full py-40 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center max-w-2xl px-8"
            >
              <div className="w-24 h-24 mx-auto border border-primary rounded-full flex items-center justify-center mb-8">
                <Calendar className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-heading text-5xl mb-6">
                The Canvas is Blank
              </h3>
              <p className="text-xl opacity-80">
                Your journey has not yet begun. Submit your first entry above to start tracking your progress.
              </p>
            </motion.div>
          </section>
        )}

      </main>

      <Footer />

      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </div>
  );
}