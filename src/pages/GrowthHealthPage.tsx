import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { ArrowLeft, TrendingUp, Scale, Ruler, Circle, TestTube, Stethoscope, Calendar, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { GrowthRecord, KetonesRecord, Vaccination, DoctorVisit } from '../types';

type FormType = 'growth' | 'ketones' | 'vaccination' | 'doctor';

interface GrowthForm {
  weight?: number;
  height?: number;
  headCircumference?: number;
}

interface KetonesForm {
  level: 'negative' | 'trace' | 'small' | 'moderate' | 'large';
  notes?: string;
}

interface VaccinationForm {
  vaccine: string;
  notes?: string;
}

interface DoctorVisitForm {
  doctorName: string;
  notes?: string;
  prescriptions?: string;
}

const GrowthHealthPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { currentBaby, settings, growthRecords, ketonesRecords, vaccinations, doctorVisits } = state;
  const [activeForm, setActiveForm] = useState<FormType | null>(null);
  const [searchParams] = useSearchParams();

  const growthForm = useForm<GrowthForm>();
  const ketonesForm = useForm<KetonesForm>();
  const vaccinationForm = useForm<VaccinationForm>();
  const doctorForm = useForm<DoctorVisitForm>();

  // Check if we should show a form immediately (from quick add)
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      // Default to growth form for medicine/health quick add
      setActiveForm('growth');
      // Clean up the URL parameter
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('add');
      window.history.replaceState({}, '', `${window.location.pathname}${newSearchParams.toString() ? '?' + newSearchParams.toString() : ''}`);
    }
  }, [searchParams]);

  if (!currentBaby) {
    return <div>No baby selected</div>;
  }

  const onGrowthSubmit = (data: GrowthForm) => {
    const record: GrowthRecord = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      timestamp: new Date(),
      weight: data.weight,
      height: data.height,
      headCircumference: data.headCircumference,
    };

    dispatch({ type: 'ADD_GROWTH_RECORD', payload: record });
    toast.success('Growth record added!');
    growthForm.reset();
    setActiveForm(null);
  };

  const onKetonesSubmit = (data: KetonesForm) => {
    const record: KetonesRecord = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      timestamp: new Date(),
      level: data.level,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_KETONES_RECORD', payload: record });
    toast.success('Ketones record added!');
    ketonesForm.reset();
    setActiveForm(null);
  };

  const onVaccinationSubmit = (data: VaccinationForm) => {
    const vaccination: Vaccination = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      date: new Date(),
      vaccine: data.vaccine,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_VACCINATION', payload: vaccination });
    toast.success('Vaccination recorded!');
    vaccinationForm.reset();
    setActiveForm(null);
  };

  const onDoctorSubmit = (data: DoctorVisitForm) => {
    const visit: DoctorVisit = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      date: new Date(),
      doctorName: data.doctorName,
      notes: data.notes,
      prescriptions: data.prescriptions ? data.prescriptions.split(',').map(p => p.trim()) : undefined,
    };

    dispatch({ type: 'ADD_DOCTOR_VISIT', payload: visit });
    toast.success('Doctor visit recorded!');
    doctorForm.reset();
    setActiveForm(null);
  };

  const quickActions = [
    { id: 'growth', icon: TrendingUp, label: 'Growth', color: 'bg-green-500' },
    { id: 'ketones', icon: TestTube, label: 'Ketones', color: 'bg-purple-500' },
    { id: 'vaccination', icon: Stethoscope, label: 'Vaccination', color: 'bg-blue-500' },
    { id: 'doctor', icon: Calendar, label: 'Doctor Visit', color: 'bg-red-500' },
  ];

  const latestGrowth = growthRecords
    .filter(record => record.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];

  const recentKetones = ketonesRecords
    .filter(record => record.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 5);

  const recentVaccinations = vaccinations
    .filter(vacc => vacc.babyId === currentBaby.id)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 3);

  const recentVisits = doctorVisits
    .filter(visit => visit.babyId === currentBaby.id)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 3);

  if (activeForm) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setActiveForm(null)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </button>
          <h1 className="text-xl font-bold">
            {activeForm === 'growth' && 'Record Growth'}
            {activeForm === 'ketones' && 'Record Ketones'}
            {activeForm === 'vaccination' && 'Record Vaccination'}
            {activeForm === 'doctor' && 'Record Doctor Visit'}
          </h1>
          <div></div>
        </div>

        {activeForm === 'growth' && (
          <form onSubmit={growthForm.handleSubmit(onGrowthSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Weight ({settings.units === 'metric' ? 'kg' : 'lbs'})
              </label>
              <div className="relative">
                <Scale className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  {...growthForm.register('weight', { valueAsNumber: true })}
                  type="number"
                  step="0.1"
                  className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter weight"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Height ({settings.units === 'metric' ? 'cm' : 'inches'})
              </label>
              <div className="relative">
                <Ruler className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  {...growthForm.register('height', { valueAsNumber: true })}
                  type="number"
                  step="0.1"
                  className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter height"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Head Circumference ({settings.units === 'metric' ? 'cm' : 'inches'})
              </label>
              <div className="relative">
                <Circle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  {...growthForm.register('headCircumference', { valueAsNumber: true })}
                  type="number"
                  step="0.1"
                  className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter head circumference"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              Record Growth
            </button>
          </form>
        )}

        {activeForm === 'ketones' && (
          <form onSubmit={ketonesForm.handleSubmit(onKetonesSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Ketones Level
              </label>
              <div className="space-y-2">
                {[
                  { value: 'negative', label: 'Negative', color: 'border-green-300 bg-green-50' },
                  { value: 'trace', label: 'Trace', color: 'border-yellow-300 bg-yellow-50' },
                  { value: 'small', label: 'Small', color: 'border-orange-300 bg-orange-50' },
                  { value: 'moderate', label: 'Moderate', color: 'border-red-300 bg-red-50' },
                  { value: 'large', label: 'Large', color: 'border-red-500 bg-red-100' },
                ].map(({ value, label }) => (
                  <label key={value} className="flex items-center">
                    <input
                      {...ketonesForm.register('level', { required: 'Please select ketones level' })}
                      type="radio"
                      value={value}
                      className="sr-only"
                    />
                    <div className={`w-full p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                      ketonesForm.watch('level') === value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}>
                      {label}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                {...ketonesForm.register('notes')}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Any additional notes..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              Record Ketones
            </button>
          </form>
        )}

        {activeForm === 'vaccination' && (
          <form onSubmit={vaccinationForm.handleSubmit(onVaccinationSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vaccine Name
              </label>
              <input
                {...vaccinationForm.register('vaccine', { required: 'Vaccine name is required' })}
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., DTaP, MMR, Hepatitis B"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (optional)
              </label>
              <textarea
                {...vaccinationForm.register('notes')}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Reactions, next dose date, etc."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              Record Vaccination
            </button>
          </form>
        )}

        {activeForm === 'doctor' && (
          <form onSubmit={doctorForm.handleSubmit(onDoctorSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Doctor Name
              </label>
              <input
                {...doctorForm.register('doctorName', { required: 'Doctor name is required' })}
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Enter doctor's name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Visit Notes
              </label>
              <textarea
                {...doctorForm.register('notes')}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Visit reason, diagnosis, recommendations..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prescriptions (optional)
              </label>
              <input
                {...doctorForm.register('prescriptions')}
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Separate multiple prescriptions with commas"
              />
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">Add Photo (Optional)</p>
              <button
                type="button"
                className="text-primary-600 text-sm font-medium"
              >
                Take Photo
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
            >
              Record Visit
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} className="mr-2" />
          Back
        </Link>
        <h1 className="text-xl font-bold">Growth & Health</h1>
        <div></div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Add</h3>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map(({ id, icon: Icon, label, color }) => (
            <button
              key={id}
              onClick={() => setActiveForm(id as FormType)}
              className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="font-medium text-gray-900">{label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Latest Growth */}
      {latestGrowth && (
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Latest Growth</h3>
          <div className="grid grid-cols-3 gap-4">
            {latestGrowth.weight && (
              <div className="text-center">
                <div className="text-xl font-bold text-green-600">
                  {latestGrowth.weight}{settings.units === 'metric' ? 'kg' : 'lbs'}
                </div>
                <div className="text-sm text-gray-600">Weight</div>
              </div>
            )}
            {latestGrowth.height && (
              <div className="text-center">
                <div className="text-xl font-bold text-blue-600">
                  {latestGrowth.height}{settings.units === 'metric' ? 'cm' : 'in'}
                </div>
                <div className="text-sm text-gray-600">Height</div>
              </div>
            )}
            {latestGrowth.headCircumference && (
              <div className="text-center">
                <div className="text-xl font-bold text-purple-600">
                  {latestGrowth.headCircumference}{settings.units === 'metric' ? 'cm' : 'in'}
                </div>
                <div className="text-sm text-gray-600">Head</div>
              </div>
            )}
          </div>
          <div className="text-sm text-gray-500 mt-3">
            Recorded {format(latestGrowth.timestamp, 'MMM d, yyyy')}
          </div>
        </div>
      )}

      {/* Recent Ketones */}
      {recentKetones.length > 0 && (
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Ketones</h3>
          <div className="space-y-2">
            {recentKetones.map(ketone => (
              <div key={ketone.id} className="flex items-center justify-between py-2">
                <div>
                  <span className={`px-2 py-1 rounded text-sm font-medium ${
                    ketone.level === 'negative' ? 'bg-green-100 text-green-800' :
                    ketone.level === 'trace' ? 'bg-yellow-100 text-yellow-800' :
                    ketone.level === 'small' ? 'bg-orange-100 text-orange-800' :
                    ketone.level === 'moderate' ? 'bg-red-100 text-red-800' :
                    'bg-red-200 text-red-900'
                  }`}>
                    {ketone.level.charAt(0).toUpperCase() + ketone.level.slice(1)}
                  </span>
                </div>
                <div className="text-sm text-gray-500">
                  {format(ketone.timestamp, 'MMM d, h:mm a')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Vaccinations */}
      {recentVaccinations.length > 0 && (
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Vaccinations</h3>
          <div className="space-y-3">
            {recentVaccinations.map(vaccination => (
              <div key={vaccination.id} className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{vaccination.vaccine}</div>
                  {vaccination.notes && (
                    <div className="text-sm text-gray-600">{vaccination.notes}</div>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  {format(vaccination.date, 'MMM d, yyyy')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Doctor Visits */}
      {recentVisits.length > 0 && (
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recent Doctor Visits</h3>
          <div className="space-y-3">
            {recentVisits.map(visit => (
              <div key={visit.id} className="border-l-4 border-primary-200 pl-4">
                <div className="font-medium text-gray-900">Dr. {visit.doctorName}</div>
                <div className="text-sm text-gray-600">{format(visit.date, 'MMM d, yyyy')}</div>
                {visit.notes && (
                  <div className="text-sm text-gray-700 mt-1">{visit.notes}</div>
                )}
                {visit.prescriptions && visit.prescriptions.length > 0 && (
                  <div className="text-sm text-gray-600 mt-1">
                    Prescriptions: {visit.prescriptions.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GrowthHealthPage;
