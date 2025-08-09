import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, isToday, isYesterday } from 'date-fns';
import { ArrowLeft, Plus, Baby, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { DiaperChange } from '../types';

interface DiaperForm {
  type: 'wet' | 'dirty' | 'mixed';
  color?: string;
  consistency?: 'liquid' | 'soft' | 'normal' | 'hard';
  notes?: string;
}

const DiaperPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { currentBaby, diaperChanges } = state;
  const [showForm, setShowForm] = useState(false);
  const [searchParams] = useSearchParams();

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<DiaperForm>();

  // Check if we should show the form immediately (from quick add)
  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setShowForm(true);
      // Clean up the URL parameter
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('add');
      window.history.replaceState({}, '', `${window.location.pathname}${newSearchParams.toString() ? '?' + newSearchParams.toString() : ''}`);
    }
  }, [searchParams]);

  if (!currentBaby) {
    return <div>No baby selected</div>;
  }

  const diaperType = watch('type');

  const babyDiapers = diaperChanges
    .filter(change => change.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const onSubmit = (data: DiaperForm) => {
    const diaperChange: DiaperChange = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      timestamp: new Date(),
      type: data.type,
      color: data.color,
      consistency: data.consistency,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_DIAPER_CHANGE', payload: diaperChange });
    toast.success('Diaper change recorded!');
    reset();
    setShowForm(false);
  };

  const groupedDiapers = babyDiapers.reduce((groups, diaper) => {
    let dateKey: string;
    if (isToday(diaper.timestamp)) {
      dateKey = 'Today';
    } else if (isYesterday(diaper.timestamp)) {
      dateKey = 'Yesterday';
    } else {
      dateKey = format(diaper.timestamp, 'MMM d, yyyy');
    }

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(diaper);
    return groups;
  }, {} as Record<string, DiaperChange[]>);

  const todayDiapers = babyDiapers.filter(diaper => isToday(diaper.timestamp));
  const wetCount = todayDiapers.filter(d => d.type === 'wet' || d.type === 'mixed').length;
  const dirtyCount = todayDiapers.filter(d => d.type === 'dirty' || d.type === 'mixed').length;

  if (showForm) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setShowForm(false)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </button>
          <h1 className="text-xl font-bold">Record Diaper Change</h1>
          <div></div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Diaper Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Diaper Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'wet', label: 'Wet', icon: '💧', color: 'border-blue-300 bg-blue-50' },
                { value: 'dirty', label: 'Dirty', icon: '💩', color: 'border-yellow-300 bg-yellow-50' },
                { value: 'mixed', label: 'Mixed', icon: '🔄', color: 'border-orange-300 bg-orange-50' },
              ].map(({ value, label, icon }) => (
                <label key={value} className="flex items-center">
                  <input
                    {...register('type', { required: 'Please select diaper type' })}
                    type="radio"
                    value={value}
                    className="sr-only"
                  />
                  <div className={`w-full p-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                    diaperType === value
                      ? `border-primary-500 bg-primary-50`
                      : 'border-gray-300 hover:border-gray-400'
                  }`}>
                    <div className="text-2xl mb-1">{icon}</div>
                    <div className="text-sm font-medium">{label}</div>
                  </div>
                </label>
              ))}
            </div>
            {errors.type && <p className="text-red-500 text-sm mt-1">{errors.type.message}</p>}
          </div>

          {/* Color for dirty diapers */}
          {(diaperType === 'dirty' || diaperType === 'mixed') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color (optional)
              </label>
              <input
                {...register('color')}
                type="text"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., yellow, green, brown"
              />
            </div>
          )}

          {/* Consistency for dirty diapers */}
          {(diaperType === 'dirty' || diaperType === 'mixed') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Consistency (optional)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'liquid', label: 'Liquid' },
                  { value: 'soft', label: 'Soft' },
                  { value: 'normal', label: 'Normal' },
                  { value: 'hard', label: 'Hard' },
                ].map(({ value, label }) => (
                  <label key={value} className="flex items-center">
                    <input
                      {...register('consistency')}
                      type="radio"
                      value={value}
                      className="sr-only"
                    />
                    <div className={`w-full py-3 px-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                      watch('consistency') === value
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}>
                      {label}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (optional)
            </label>
            <textarea
              {...register('notes')}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Any additional notes..."
            />
          </div>

          {/* Photo option */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-2">Add Photo (Optional)</p>
            <p className="text-xs text-gray-500">For medical concerns or documentation</p>
            <button
              type="button"
              className="mt-2 text-primary-600 text-sm font-medium"
            >
              Take Photo
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Record Diaper Change
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} className="mr-2" />
          Back
        </Link>
        <h1 className="text-xl font-bold">Diaper Changes</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white p-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Today's Summary */}
      <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Today's Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {todayDiapers.length}
            </div>
            <div className="text-sm text-gray-600">Total Changes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {wetCount}
            </div>
            <div className="text-sm text-gray-600">Wet</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {dirtyCount}
            </div>
            <div className="text-sm text-gray-600">Dirty</div>
          </div>
        </div>
      </div>

      {/* Diaper History */}
      <div className="space-y-4">
        {Object.entries(groupedDiapers).map(([date, diapers]) => (
          <div key={date}>
            <h3 className="text-sm font-medium text-gray-500 mb-2">{date}</h3>
            <div className="bg-white rounded-lg shadow-sm">
              {diapers.map((diaper, index) => (
                <div key={diaper.id} className={`p-4 ${index !== diapers.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      diaper.type === 'wet' ? 'bg-blue-100' :
                      diaper.type === 'dirty' ? 'bg-yellow-100' :
                      'bg-orange-100'
                    }`}>
                      <Baby className={`w-5 h-5 ${
                        diaper.type === 'wet' ? 'text-blue-600' :
                        diaper.type === 'dirty' ? 'text-yellow-600' :
                        'text-orange-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {diaper.type.charAt(0).toUpperCase() + diaper.type.slice(1)} diaper
                      </div>
                      <div className="text-sm text-gray-600">
                        {diaper.color && `${diaper.color}`}
                        {diaper.consistency && ` • ${diaper.consistency}`}
                        {diaper.notes && ` • ${diaper.notes}`}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {format(diaper.timestamp, 'h:mm a')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {babyDiapers.length === 0 && (
          <div className="text-center py-12">
            <Baby className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No diaper changes yet</h3>
            <p className="text-gray-600 mb-4">Start tracking your baby's diaper changes</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Record First Diaper Change
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiaperPage;
