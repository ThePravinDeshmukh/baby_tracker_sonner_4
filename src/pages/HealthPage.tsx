import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, isToday, isYesterday } from 'date-fns';
import { ArrowLeft, Pill, TestTube, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { MedicationAdministration, KetonesRecord } from '../types';

type FormType = 'medication' | 'ketones';

interface MedicationForm {
  medicationName: string;
  dosageGiven: string;
  datetime: string;
  notes?: string;
}

interface KetonesForm {
  level: 'negative' | 'trace' | 'small' | 'moderate' | 'large';
  datetime: string;
  notes?: string;
}

const HealthPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { currentBaby, medicationAdministrations, ketonesRecords } = state;
  const [activeForm, setActiveForm] = useState<FormType | null>(null);
  const [searchParams] = useSearchParams();

  const medicationForm = useForm<MedicationForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });
  const ketonesForm = useForm<KetonesForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });

  function getCurrentDatetime() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  // Check if we should show a form immediately (from quick add)
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setActiveForm('medication');
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('add');
      window.history.replaceState({}, '', `${window.location.pathname}${newSearchParams.toString() ? '?' + newSearchParams.toString() : ''}`);
    }
  }, [searchParams]);

  if (!currentBaby) {
    return <div>No baby selected</div>;
  }

  const babyMedications = medicationAdministrations
    .filter(med => med.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const babyKetones = ketonesRecords
    .filter(record => record.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const onMedicationSubmit = (data: MedicationForm) => {
    const medication: MedicationAdministration = {
      id: Date.now().toString(),
      medicationId: '', // We'll use medicationName for now
      babyId: currentBaby.id,
      timestamp: new Date(data.datetime),
      dosageGiven: data.dosageGiven,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_MEDICATION_ADMINISTRATION', payload: medication });
    toast.success('Medication recorded!');
    medicationForm.reset({ datetime: getCurrentDatetime() });
    setActiveForm(null);
  };

  const onKetonesSubmit = (data: KetonesForm) => {
    const ketones: KetonesRecord = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      timestamp: new Date(data.datetime),
      level: data.level,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_KETONES_RECORD', payload: ketones });
    toast.success('Ketones record added!');
    ketonesForm.reset({ datetime: getCurrentDatetime() });
    setActiveForm(null);
  };

  const groupedMedications = babyMedications.reduce((groups, med) => {
    let dateKey: string;
    if (isToday(med.timestamp)) {
      dateKey = 'Today';
    } else if (isYesterday(med.timestamp)) {
      dateKey = 'Yesterday';
    } else {
      dateKey = format(med.timestamp, 'MMM d, yyyy');
    }

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(med);
    return groups;
  }, {} as Record<string, MedicationAdministration[]>);

  const groupedKetones = babyKetones.reduce((groups, record) => {
    let dateKey: string;
    if (isToday(record.timestamp)) {
      dateKey = 'Today';
    } else if (isYesterday(record.timestamp)) {
      dateKey = 'Yesterday';
    } else {
      dateKey = format(record.timestamp, 'MMM d, yyyy');
    }

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(record);
    return groups;
  }, {} as Record<string, KetonesRecord[]>);

  const getKetonesColor = (level: string) => {
    switch (level) {
      case 'negative': return 'text-green-400';
      case 'trace': return 'text-yellow-400';
      case 'small': return 'text-orange-400';
      case 'moderate': return 'text-red-400';
      case 'large': return 'text-red-600';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center space-x-4">
          <Link to="/" className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-white" />
          </Link>
          <div className="flex-1">
            <h1 className="page-title">Health Tracking</h1>
            <p className="page-subtitle">Monitor {currentBaby.name}'s health and medications</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setActiveForm('medication')}
          className="quick-action-btn feed-btn text-white p-4 rounded-xl transition-all duration-300"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Pill size={20} className="text-white" />
            </div>
            <span className="font-medium text-xs text-white">Medication</span>
          </div>
        </button>

        <button
          onClick={() => setActiveForm('ketones')}
          className="quick-action-btn sleep-btn text-white p-4 rounded-xl transition-all duration-300"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <TestTube size={20} className="text-white" />
            </div>
            <span className="font-medium text-xs text-white">Ketones</span>
          </div>
        </button>
      </div>

      {/* Forms */}
      {activeForm === 'medication' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title text-slate-100">Record Medication</h2>
          </div>
          <form onSubmit={medicationForm.handleSubmit(onMedicationSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Medication Name</label>
              <input
                {...medicationForm.register('medicationName', { required: true })}
                className="form-input"
                placeholder="e.g., Tylenol, Vitamin D"
              />
            </div>

            <div>
              <label className="form-label">Dosage Given</label>
              <input
                {...medicationForm.register('dosageGiven', { required: true })}
                className="form-input"
                placeholder="e.g., 5ml, 1 tablet"
              />
            </div>

            <div>
              <label className="form-label">Date & Time</label>
              <input
                {...medicationForm.register('datetime', { required: true })}
                type="datetime-local"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Notes (optional)</label>
              <textarea
                {...medicationForm.register('notes')}
                className="form-input"
                rows={3}
                placeholder="Any additional notes..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setActiveForm(null)}
                className="flex-1 px-4 py-2 border border-slate-600 rounded-lg text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Save Medication
              </button>
            </div>
          </form>
        </div>
      )}

      {activeForm === 'ketones' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title text-slate-100">Record Ketones</h2>
          </div>
          <form onSubmit={ketonesForm.handleSubmit(onKetonesSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Ketone Level</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'negative', label: 'Negative', color: 'bg-green-500' },
                  { value: 'trace', label: 'Trace', color: 'bg-yellow-500' },
                  { value: 'small', label: 'Small', color: 'bg-orange-500' },
                  { value: 'moderate', label: 'Moderate', color: 'bg-red-500' },
                  { value: 'large', label: 'Large', color: 'bg-red-600' },
                ].map(({ value, label, color }) => (
                  <label key={value} className="flex items-center space-x-2 p-3 border border-slate-600 bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-600">
                    <input {...ketonesForm.register('level', { required: true })} type="radio" value={value} className="text-blue-500" />
                    <div className={`w-3 h-3 rounded-full ${color}`}></div>
                    <span className="text-sm text-slate-200">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="form-label">Date & Time</label>
              <input
                {...ketonesForm.register('datetime', { required: true })}
                type="datetime-local"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Notes (optional)</label>
              <textarea
                {...ketonesForm.register('notes')}
                className="form-input"
                rows={3}
                placeholder="Any additional notes..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setActiveForm(null)}
                className="flex-1 px-4 py-2 border border-slate-600 rounded-lg text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
              >
                Save Ketones
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Medication History */}
      {Object.keys(groupedMedications).length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
            <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Pill size={16} className="text-white" />
            </div>
            Medication History
          </h3>
          {Object.entries(groupedMedications).map(([date, meds]) => (
            <div key={date} className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-300">{date}</h4>
              {meds.map((med) => (
                <div key={med.id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Pill size={16} className="text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-100">{med.dosageGiven}</h4>
                        <p className="text-slate-300 text-sm">{med.notes || 'No notes'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-slate-300 text-sm">
                        {format(med.timestamp, 'h:mm a')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Ketones History */}
      {Object.keys(groupedKetones).length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
            <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <TestTube size={16} className="text-white" />
            </div>
            Ketones History
          </h3>
          {Object.entries(groupedKetones).map(([date, records]) => (
            <div key={date} className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-300">{date}</h4>
              {records.map((record) => (
                <div key={record.id} className="card">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                        <TestTube size={16} className="text-white" />
                      </div>
                      <div>
                        <h4 className={`font-semibold capitalize ${getKetonesColor(record.level)}`}>
                          {record.level}
                        </h4>
                        <p className="text-slate-300 text-sm">{record.notes || 'No notes'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-slate-300 text-sm">
                        {format(record.timestamp, 'h:mm a')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Empty States */}
      {Object.keys(groupedMedications).length === 0 && Object.keys(groupedKetones).length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Pill size={32} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No health records yet</h3>
          <p className="text-slate-400 mb-6">Start tracking medications and health metrics</p>
          <button
            onClick={() => setActiveForm('medication')}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus size={20} className="inline mr-2" />
            Add First Record
          </button>
        </div>
      )}
    </div>
  );
};

export default HealthPage;
