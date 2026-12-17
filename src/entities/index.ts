/**
 * Auto-generated entity types
 * Contains all CMS collection interfaces in a single file 
 */

/**
 * Collection ID: activityhistory
 * Interface for ActivityHistory
 */
export interface ActivityHistory {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType text */
  activityType?: string;
  /** @wixFieldType text */
  activityDescription?: string;
  /** @wixFieldType number */
  amount?: number;
  /** @wixFieldType text */
  memberName?: string;
  /** @wixFieldType datetime */
  timestamp?: Date | string;
  /** @wixFieldType text */
  userId?: string;
}


/**
 * Collection ID: cookingrotatation
 * Interface for CookingRotation
 */
export interface CookingRotation {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType text */
  memberIds?: string;
  /** @wixFieldType text */
  rotationName?: string;
  /** @wixFieldType text */
  memberSequence?: string;
  /** @wixFieldType text */
  description?: string;
  /** @wixFieldType boolean */
  isActive?: boolean;
  /** @wixFieldType date */
  startDate?: Date | string;
  /** @wixFieldType text */
  repeatFrequency?: string;
}


/**
 * Collection ID: costhistory
 * Interface for CostHistory
 */
export interface CostHistory {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType date */
  transactionDate?: Date | string;
  /** @wixFieldType text */
  buyer?: string;
  /** @wixFieldType number */
  amount?: number;
  /** @wixFieldType text */
  reason?: string;
  /** @wixFieldType text */
  category?: string;
  /** @wixFieldType text */
  currency?: string;
  /** @wixFieldType text */
  userId?: string;
}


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


/**
 * Collection ID: members
 * Interface for Members
 */
export interface Members {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType text */
  name?: string;
  /** @wixFieldType text */
  phone?: string;
  /** @wixFieldType text */
  instagram?: string;
  /** @wixFieldType number */
  amount?: number;
  /** @wixFieldType image - Contains image URL, render with <Image> component, NOT as text */
  avatar?: string;
  /** @wixFieldType text */
  color?: string;
  /** @wixFieldType text */
  email?: string;
  /** @wixFieldType boolean */
  isActive?: boolean;
  /** @wixFieldType text */
  userId?: string;
}


/**
 * Collection ID: membertransactions
 * Interface for MemberTransactions
 */
export interface MemberTransactions {
  _id: string;
  _createdDate?: Date;
  _updatedDate?: Date;
  /** @wixFieldType datetime */
  transactionDate?: Date | string;
  /** @wixFieldType text */
  memberId?: string;
  /** @wixFieldType number */
  amount?: number;
  /** @wixFieldType text */
  transactionType?: string;
  /** @wixFieldType text */
  notes?: string;
  /** @wixFieldType text */
  currency?: string;
  /** @wixFieldType text */
  userId?: string;
}
