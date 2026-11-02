/**
 * Auto-generated entity types
 * Contains all CMS collection interfaces in a single file 
 */

/**
 * Collection ID: dailyentries
 * Interface for DailyHabitEntries
 */
export interface DailyHabitEntries {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType date */
  entryDate?: Date | string;
  /** @wixFieldType boolean */
  isRelapse?: boolean;
  /** @wixFieldType text */
  dailyNotes?: string;
  /** @wixFieldType number */
  dayCount?: number;
  /** @wixFieldType text */
  moodDescription?: string;
  /** @wixFieldType text */
  triggerIdentified?: string;
}
