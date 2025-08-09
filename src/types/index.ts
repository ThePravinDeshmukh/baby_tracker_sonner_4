export interface Baby {
  id: string;
  name: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  profilePicture?: string;
}

export interface UserSettings {
  units: 'metric' | 'imperial';
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
}

export interface FeedingSession {
  id: string;
  babyId: string;
  type: 'breastfeeding' | 'bottle' | 'semi-solids' | 'solid';
  timestamp: Date;
  duration?: number; // minutes for breastfeeding
  amount?: number; // ml/oz for bottles and semi-solids
  side?: 'left' | 'right'; // for breastfeeding
  notes?: string;
}

export interface DiaperChange {
  id: string;
  babyId: string;
  timestamp: Date;
  type: 'wet' | 'dirty' | 'mixed';
  color?: string;
  consistency?: 'liquid' | 'soft' | 'normal' | 'hard';
  notes?: string;
  photo?: string;
}

export interface SleepSession {
  id: string;
  babyId: string;
  startTime: Date;
  endTime?: Date;
  type: 'nap' | 'night';
  notes?: string;
}

export interface GrowthRecord {
  id: string;
  babyId: string;
  timestamp: Date;
  weight?: number; // kg or lbs
  height?: number; // cm or inches
  headCircumference?: number; // cm or inches
}

export interface KetonesRecord {
  id: string;
  babyId: string;
  timestamp: Date;
  level: 'negative' | 'trace' | 'small' | 'moderate' | 'large';
  notes?: string;
}

export interface Vaccination {
  id: string;
  babyId: string;
  date: Date;
  vaccine: string;
  notes?: string;
}

export interface DoctorVisit {
  id: string;
  babyId: string;
  date: Date;
  doctorName: string;
  notes?: string;
  prescriptions?: string[];
  photo?: string;
}

export interface Medication {
  id: string;
  babyId: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: Date;
  endDate?: Date;
  notes?: string;
}

export interface MedicationAdministration {
  id: string;
  medicationId: string;
  babyId: string;
  timestamp: Date;
  dosageGiven: string;
  notes?: string;
}
