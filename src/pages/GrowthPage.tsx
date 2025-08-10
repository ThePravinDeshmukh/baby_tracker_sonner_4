import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, isToday, isYesterday } from 'date-fns';
import { ArrowLeft, TrendingUp, Scale, Ruler, Circle, Stethoscope, Calendar, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { GrowthRecord, Vaccination, DoctorVisit } from '../types';

type FormType = 'growth' | 'vaccination' | 'doctor';

interface GrowthForm {
  weight?: number;
  height?: number;
  headCircumference?: number;
  datetime: string;
  notes?: string;
}

interface VaccinationForm {
  vaccine: string;
  datetime: string;
  notes?: string;
}

interface DoctorVisitForm {
  doctorName: string;
  datetime: string;
  notes?: string;
  prescriptions?: string;
}

const GrowthPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { currentBaby, growthRecords, vaccinations, doctorVisits } = state;
  const [activeForm, setActiveForm] = useState<FormType | null>(null);
  const [searchParams] = useSearchParams();

  const growthForm = useForm<GrowthForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });
  const vaccinationForm = useForm<VaccinationForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });
  const doctorForm = useForm<DoctorVisitForm>({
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
      setActiveForm('growth');
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('add');
      window.history.replaceState({}, '', `${window.location.pathname}${newSearchParams.toString() ? '?' + newSearchParams.toString() : ''}`);
    }
  }, [searchParams]);

  if (!currentBaby) {
    return <div>No baby selected</div>;
  }

  const babyGrowthRecords = growthRecords
    .filter(record => record.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const babyVaccinations = vaccinations
    .filter(vac => vac.babyId === currentBaby.id)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const babyDoctorVisits = doctorVisits
    .filter(visit => visit.babyId === currentBaby.id)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const onGrowthSubmit = (data: GrowthForm) => {
    const growth: GrowthRecord = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      timestamp: new Date(data.datetime),
      weight: data.weight,
      height: data.height,
      headCircumference: data.headCircumference,
    };

    dispatch({ type: 'ADD_GROWTH_RECORD', payload: growth });
    toast.success('Growth measurement recorded!');
    growthForm.reset({ datetime: getCurrentDatetime() });
    setActiveForm(null);
  };

  const onVaccinationSubmit = (data: VaccinationForm) => {
    const vaccination: Vaccination = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      date: new Date(data.datetime),
      vaccine: data.vaccine,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_VACCINATION', payload: vaccination });
    toast.success('Vaccination recorded!');
    vaccinationForm.reset({ datetime: getCurrentDatetime() });
    setActiveForm(null);
  };

  const onDoctorSubmit = (data: DoctorVisitForm) => {
    const doctorVisit: DoctorVisit = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      date: new Date(data.datetime),
      doctorName: data.doctorName,
      notes: data.notes,
      prescriptions: data.prescriptions ? data.prescriptions.split(',').map(p => p.trim()) : undefined,
    };

    dispatch({ type: 'ADD_DOCTOR_VISIT', payload: doctorVisit });
    toast.success('Doctor visit recorded!');
    doctorForm.reset({ datetime: getCurrentDatetime() });
    setActiveForm(null);
  };

  const groupedGrowthRecords = babyGrowthRecords.reduce((groups, record) => {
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
  }, {} as Record<string, GrowthRecord[]>);

  const latestGrowth = babyGrowthRecords[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div className="flex items-center space-x-4">
          <Link to="/" className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition-colors">
            <ArrowLeft size={20} className="text-white" />
          </Link>
          <div className="flex-1">
            <h1 className="page-title">Growth Tracking</h1>
            <p className="page-subtitle">Monitor {currentBaby.name}'s physical development</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => setActiveForm('growth')}
          className="quick-action-btn growth-btn text-white p-4 rounded-xl transition-all duration-300"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <TrendingUp size={20} className="text-white" />
            </div>
            <span className="font-medium text-xs text-white">Growth</span>
          </div>
        </button>

        <button
          onClick={() => setActiveForm('vaccination')}
          className="quick-action-btn feed-btn text-white p-4 rounded-xl transition-all duration-300"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Stethoscope size={20} className="text-white" />
            </div>
            <span className="font-medium text-xs text-white">Vaccination</span>
          </div>
        </button>

        <button
          onClick={() => setActiveForm('doctor')}
          className="quick-action-btn diaper-btn text-white p-4 rounded-xl transition-all duration-300"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Calendar size={20} className="text-white" />
            </div>
            <span className="font-medium text-xs text-white">Doctor Visit</span>
          </div>
        </button>
      </div>

      {/* Current Stats */}
      {latestGrowth && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title text-slate-100">Latest Measurements</h2>
            <p className="text-slate-300 text-sm">
              Recorded {format(latestGrowth.timestamp, 'MMM d, yyyy')}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {latestGrowth.weight && (
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-500 rounded-xl mx-auto mb-2 flex items-center justify-center">
                  <Scale size={20} className="text-white" />
                </div>
                <div className="text-xl font-bold text-slate-100">
                  {latestGrowth.weight}kg
                </div>
                <div className="text-sm text-slate-400">Weight</div>
              </div>
            )}
            {latestGrowth.height && (
              <div className="text-center">
                <div className="w-12 h-12 bg-green-500 rounded-xl mx-auto mb-2 flex items-center justify-center">
                  <Ruler size={20} className="text-white" />
                </div>
                <div className="text-xl font-bold text-slate-100">
                  {latestGrowth.height}cm
                </div>
                <div className="text-sm text-slate-400">Height</div>
              </div>
            )}
            {latestGrowth.headCircumference && (
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-500 rounded-xl mx-auto mb-2 flex items-center justify-center">
                  <Circle size={20} className="text-white" />
                </div>
                <div className="text-xl font-bold text-slate-100">
                  {latestGrowth.headCircumference}cm
                </div>
                <div className="text-sm text-slate-400">Head Circumference</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Forms */}
      {activeForm === 'growth' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title text-slate-100">Record Growth Measurement</h2>
          </div>
          <form onSubmit={growthForm.handleSubmit(onGrowthSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="form-label">Weight (kg)</label>
                <input
                  {...growthForm.register('weight', { min: 0 })}
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="0.0"
                />
              </div>

              <div>
                <label className="form-label">Height (cm)</label>
                <input
                  {...growthForm.register('height', { min: 0 })}
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="0.0"
                />
              </div>

              <div>
                <label className="form-label">Head Circumference (cm)</label>
                <input
                  {...growthForm.register('headCircumference', { min: 0 })}
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="0.0"
                />
              </div>
            </div>

            <div>
              <label className="form-label">Date & Time</label>
              <input
                {...growthForm.register('datetime', { required: true })}
                type="datetime-local"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Notes (optional)</label>
              <textarea
                {...growthForm.register('notes')}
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
                className="flex-1 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
              >
                Save Measurement
              </button>
            </div>
          </form>
        </div>
      )}

      {activeForm === 'vaccination' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title text-slate-100">Record Vaccination</h2>
          </div>
          <form onSubmit={vaccinationForm.handleSubmit(onVaccinationSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Vaccine Name</label>
              <input
                {...vaccinationForm.register('vaccine', { required: true })}
                className="form-input"
                placeholder="e.g., DTaP, Hep B, Rotavirus"
              />
            </div>

            <div>
              <label className="form-label">Date & Time</label>
              <input
                {...vaccinationForm.register('datetime', { required: true })}
                type="datetime-local"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Notes (optional)</label>
              <textarea
                {...vaccinationForm.register('notes')}
                className="form-input"
                rows={3}
                placeholder="Batch number, reactions, etc..."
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
                Save Vaccination
              </button>
            </div>
          </form>
        </div>
      )}

      {activeForm === 'doctor' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title text-slate-100">Record Doctor Visit</h2>
          </div>
          <form onSubmit={doctorForm.handleSubmit(onDoctorSubmit)} className="space-y-4">
            <div>
              <label className="form-label">Doctor's Name</label>
              <input
                {...doctorForm.register('doctorName', { required: true })}
                className="form-input"
                placeholder="Dr. Smith"
              />
            </div>

            <div>
              <label className="form-label">Date & Time</label>
              <input
                {...doctorForm.register('datetime', { required: true })}
                type="datetime-local"
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Prescriptions (optional)</label>
              <input
                {...doctorForm.register('prescriptions')}
                className="form-input"
                placeholder="Comma separated: Medicine A, Medicine B"
              />
            </div>

            <div>
              <label className="form-label">Notes (optional)</label>
              <textarea
                {...doctorForm.register('notes')}
                className="form-input"
                rows={3}
                placeholder="Visit summary, recommendations..."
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
                className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
              >
                Save Visit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Growth History */}
      {Object.keys(groupedGrowthRecords).length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
            <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <TrendingUp size={16} className="text-white" />
            </div>
            Growth History
          </h3>
          {Object.entries(groupedGrowthRecords).map(([date, records]) => (
            <div key={date} className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-300">{date}</h4>
              {records.map((record) => (
                <div key={record.id} className="card">
                  <div className="grid grid-cols-3 gap-4">
                    {record.weight && (
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-400">
                          {record.weight}kg
                        </div>
                        <div className="text-xs text-slate-400">Weight</div>
                      </div>
                    )}
                    {record.height && (
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-400">
                          {record.height}cm
                        </div>
                        <div className="text-xs text-slate-400">Height</div>
                      </div>
                    )}
                    {record.headCircumference && (
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-400">
                          {record.headCircumference}cm
                        </div>
                        <div className="text-xs text-slate-400">Head Circ.</div>
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-2 text-center">
                    {format(record.timestamp, 'h:mm a')}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Vaccination History */}
      {babyVaccinations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
            <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Stethoscope size={16} className="text-white" />
            </div>
            Vaccination History
          </h3>
          {babyVaccinations.map((vaccination) => (
            <div key={vaccination.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <Stethoscope size={16} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-100">{vaccination.vaccine}</h4>
                    <p className="text-slate-300 text-sm">{vaccination.notes || 'No notes'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-300 text-sm">
                    {format(vaccination.date, 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Doctor Visit History */}
      {babyDoctorVisits.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
            <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <Calendar size={16} className="text-white" />
            </div>
            Doctor Visit History
          </h3>
          {babyDoctorVisits.map((visit) => (
            <div key={visit.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                    <Calendar size={16} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-100">{visit.doctorName}</h4>
                    <p className="text-slate-300 text-sm">{visit.notes || 'No notes'}</p>
                    {visit.prescriptions && visit.prescriptions.length > 0 && (
                      <p className="text-blue-400 text-xs">
                        Prescriptions: {visit.prescriptions.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-300 text-sm">
                    {format(visit.date, 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {Object.keys(groupedGrowthRecords).length === 0 && babyVaccinations.length === 0 && babyDoctorVisits.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center">
            <TrendingUp size={32} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No growth records yet</h3>
          <p className="text-slate-400 mb-6">Start tracking growth measurements and health visits</p>
          <button
            onClick={() => setActiveForm('growth')}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Plus size={20} className="inline mr-2" />
            Add First Measurement
          </button>
        </div>
      )}
    </div>
  );
};

export default GrowthPage;
