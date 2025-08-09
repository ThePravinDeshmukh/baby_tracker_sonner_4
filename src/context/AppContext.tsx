import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Baby, UserSettings, FeedingSession, DiaperChange, SleepSession, GrowthRecord, KetonesRecord, Vaccination, DoctorVisit, Medication, MedicationAdministration } from '../types';
import { saveToLocalStorage, loadFromLocalStorage } from '../utils/storage';

export interface AppState {
  babies: Baby[];
  currentBaby: Baby | null;
  settings: UserSettings;
  feedingSessions: FeedingSession[];
  diaperChanges: DiaperChange[];
  sleepSessions: SleepSession[];
  growthRecords: GrowthRecord[];
  ketonesRecords: KetonesRecord[];
  vaccinations: Vaccination[];
  doctorVisits: DoctorVisit[];
  medications: Medication[];
  medicationAdministrations: MedicationAdministration[];
  isOnboarded: boolean;
}

type AppAction =
  | { type: 'SET_BABIES'; payload: Baby[] }
  | { type: 'ADD_BABY'; payload: Baby }
  | { type: 'SET_CURRENT_BABY'; payload: Baby }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<UserSettings> }
  | { type: 'ADD_FEEDING_SESSION'; payload: FeedingSession }
  | { type: 'ADD_DIAPER_CHANGE'; payload: DiaperChange }
  | { type: 'ADD_SLEEP_SESSION'; payload: SleepSession }
  | { type: 'UPDATE_SLEEP_SESSION'; payload: { id: string; endTime: Date } }
  | { type: 'ADD_GROWTH_RECORD'; payload: GrowthRecord }
  | { type: 'ADD_KETONES_RECORD'; payload: KetonesRecord }
  | { type: 'ADD_VACCINATION'; payload: Vaccination }
  | { type: 'ADD_DOCTOR_VISIT'; payload: DoctorVisit }
  | { type: 'ADD_MEDICATION'; payload: Medication }
  | { type: 'ADD_MEDICATION_ADMINISTRATION'; payload: MedicationAdministration }
  | { type: 'SET_ONBOARDED'; payload: boolean }
  | { type: 'LOAD_STATE'; payload: AppState };

const initialState: AppState = {
  babies: [],
  currentBaby: null,
  settings: {
    units: 'metric',
    theme: 'system',
    notifications: true,
  },
  feedingSessions: [],
  diaperChanges: [],
  sleepSessions: [],
  growthRecords: [],
  ketonesRecords: [],
  vaccinations: [],
  doctorVisits: [],
  medications: [],
  medicationAdministrations: [],
  isOnboarded: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  const newState = (() => {
    switch (action.type) {
      case 'SET_BABIES':
        return { ...state, babies: action.payload };
      case 'ADD_BABY':
        return { ...state, babies: [...state.babies, action.payload] };
      case 'SET_CURRENT_BABY':
        return { ...state, currentBaby: action.payload };
      case 'UPDATE_SETTINGS':
        return { ...state, settings: { ...state.settings, ...action.payload } };
      case 'ADD_FEEDING_SESSION':
        return { ...state, feedingSessions: [...state.feedingSessions, action.payload] };
      case 'ADD_DIAPER_CHANGE':
        return { ...state, diaperChanges: [...state.diaperChanges, action.payload] };
      case 'ADD_SLEEP_SESSION':
        return { ...state, sleepSessions: [...state.sleepSessions, action.payload] };
      case 'UPDATE_SLEEP_SESSION':
        return {
          ...state,
          sleepSessions: state.sleepSessions.map(session =>
            session.id === action.payload.id
              ? { ...session, endTime: action.payload.endTime }
              : session
          ),
        };
      case 'ADD_GROWTH_RECORD':
        return { ...state, growthRecords: [...state.growthRecords, action.payload] };
      case 'ADD_KETONES_RECORD':
        return { ...state, ketonesRecords: [...state.ketonesRecords, action.payload] };
      case 'ADD_VACCINATION':
        return { ...state, vaccinations: [...state.vaccinations, action.payload] };
      case 'ADD_DOCTOR_VISIT':
        return { ...state, doctorVisits: [...state.doctorVisits, action.payload] };
      case 'ADD_MEDICATION':
        return { ...state, medications: [...state.medications, action.payload] };
      case 'ADD_MEDICATION_ADMINISTRATION':
        return { ...state, medicationAdministrations: [...state.medicationAdministrations, action.payload] };
      case 'SET_ONBOARDED':
        return { ...state, isOnboarded: action.payload };
      case 'LOAD_STATE':
        return action.payload;
      default:
        return state;
    }
  })();

  // Save to localStorage whenever state changes
  if (typeof window !== 'undefined') {
    saveToLocalStorage(newState);
  }
  
  return newState;
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load saved state on initialization
  useEffect(() => {
    const savedState = loadFromLocalStorage();
    if (savedState) {
      dispatch({ type: 'LOAD_STATE', payload: savedState });
    }
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
