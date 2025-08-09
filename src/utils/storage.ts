import type { AppState } from '../context/AppContext';
import type { Baby, FeedingSession, DiaperChange, SleepSession, GrowthRecord, KetonesRecord, Vaccination, DoctorVisit, Medication, MedicationAdministration } from '../types';

const STORAGE_KEY = 'baby-tracker-data';

export const saveToLocalStorage = (state: AppState): void => {
  try {
    const dataToSave = {
      ...state,
      // Convert dates to ISO strings for storage
      babies: state.babies.map((baby: Baby) => ({
        ...baby,
        dateOfBirth: baby.dateOfBirth.toISOString(),
      })),
      feedingSessions: state.feedingSessions.map((session: FeedingSession) => ({
        ...session,
        timestamp: session.timestamp.toISOString(),
      })),
      diaperChanges: state.diaperChanges.map((change: DiaperChange) => ({
        ...change,
        timestamp: change.timestamp.toISOString(),
      })),
      sleepSessions: state.sleepSessions.map((session: SleepSession) => ({
        ...session,
        startTime: session.startTime.toISOString(),
        endTime: session.endTime?.toISOString(),
      })),
      growthRecords: state.growthRecords.map((record: GrowthRecord) => ({
        ...record,
        timestamp: record.timestamp.toISOString(),
      })),
      ketonesRecords: state.ketonesRecords.map((record: KetonesRecord) => ({
        ...record,
        timestamp: record.timestamp.toISOString(),
      })),
      vaccinations: state.vaccinations.map((vaccination: Vaccination) => ({
        ...vaccination,
        date: vaccination.date.toISOString(),
      })),
      doctorVisits: state.doctorVisits.map((visit: DoctorVisit) => ({
        ...visit,
        date: visit.date.toISOString(),
      })),
      medications: state.medications.map((med: Medication) => ({
        ...med,
        startDate: med.startDate.toISOString(),
        endDate: med.endDate?.toISOString(),
      })),
      medicationAdministrations: state.medicationAdministrations.map((admin: MedicationAdministration) => ({
        ...admin,
        timestamp: admin.timestamp.toISOString(),
      })),
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

export const loadFromLocalStorage = (): AppState | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    
    const data = JSON.parse(saved);
    
    // Convert ISO strings back to Date objects
    return {
      ...data,
      babies: data.babies.map((baby: any) => ({
        ...baby,
        dateOfBirth: new Date(baby.dateOfBirth),
      })),
      feedingSessions: data.feedingSessions.map((session: any) => ({
        ...session,
        timestamp: new Date(session.timestamp),
      })),
      diaperChanges: data.diaperChanges.map((change: any) => ({
        ...change,
        timestamp: new Date(change.timestamp),
      })),
      sleepSessions: data.sleepSessions.map((session: any) => ({
        ...session,
        startTime: new Date(session.startTime),
        endTime: session.endTime ? new Date(session.endTime) : undefined,
      })),
      growthRecords: data.growthRecords.map((record: any) => ({
        ...record,
        timestamp: new Date(record.timestamp),
      })),
      ketonesRecords: data.ketonesRecords.map((record: any) => ({
        ...record,
        timestamp: new Date(record.timestamp),
      })),
      vaccinations: data.vaccinations.map((vaccination: any) => ({
        ...vaccination,
        date: new Date(vaccination.date),
      })),
      doctorVisits: data.doctorVisits.map((visit: any) => ({
        ...visit,
        date: new Date(visit.date),
      })),
      medications: data.medications.map((med: any) => ({
        ...med,
        startDate: new Date(med.startDate),
        endDate: med.endDate ? new Date(med.endDate) : undefined,
      })),
      medicationAdministrations: data.medicationAdministrations.map((admin: any) => ({
        ...admin,
        timestamp: new Date(admin.timestamp),
      })),
    };
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return null;
  }
};

export const clearLocalStorage = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear localStorage:', error);
  }
};
