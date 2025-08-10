import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, isToday } from 'date-fns';
import { Utensils, Baby, Bed, Clock, Pill, Moon, TrendingUp, Heart, Calendar, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { FeedingSession, DiaperChange, SleepSession } from '../types';

// Form interfaces
interface FeedingForm {
  type: 'breastfeeding' | 'bottle' | 'semi-solids' | 'solid';
  amount?: number;
  duration?: number;
  side?: 'left' | 'right';
  datetime: string;
  notes?: string;
}

interface DiaperForm {
  type: 'wet' | 'dirty' | 'mixed';
  datetime: string;
  notes?: string;
}

interface SleepForm {
  startDatetime: string;
  endDatetime: string;
  notes?: string;
}

// Modal Form Components
const FeedingForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, dispatch } = useAppContext();
  const { currentBaby } = state;

  const getCurrentDatetime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const { register, handleSubmit, watch } = useForm<FeedingForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });

  const feedType = watch('type');

  const onSubmit = (data: FeedingForm) => {
    if (!currentBaby) return;
    
    const feeding: FeedingSession = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      type: data.type,
      timestamp: new Date(data.datetime),
      amount: data.amount,
      duration: data.duration,
      side: data.side,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_FEEDING_SESSION', payload: feeding });
    toast.success('Feeding session recorded!');
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-200 mb-2">Feeding Type</label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center space-x-2 p-3 border border-slate-600 bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-600">
            <input {...register('type', { required: true })} type="radio" value="breastfeeding" className="text-blue-500" />
            <span className="text-sm text-slate-200">Breastfeeding</span>
          </label>
          <label className="flex items-center space-x-2 p-3 border border-slate-600 bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-600">
            <input {...register('type', { required: true })} type="radio" value="bottle" className="text-blue-500" />
            <span className="text-sm text-slate-200">Bottle</span>
          </label>
          <label className="flex items-center space-x-2 p-3 border border-slate-600 bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-600">
            <input {...register('type', { required: true })} type="radio" value="semi-solids" className="text-blue-500" />
            <span className="text-sm text-slate-200">Semi-solids</span>
          </label>
          <label className="flex items-center space-x-2 p-3 border border-slate-600 bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-600">
            <input {...register('type', { required: true })} type="radio" value="solid" className="text-blue-500" />
            <span className="text-sm text-slate-200">Solid Food</span>
          </label>
        </div>
      </div>

      {feedType === 'breastfeeding' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Side</label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input {...register('side')} type="radio" value="left" className="text-blue-600" />
              <span className="text-sm">Left</span>
            </label>
            <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input {...register('side')} type="radio" value="right" className="text-blue-600" />
              <span className="text-sm">Right</span>
            </label>
          </div>
        </div>
      )}

      {(feedType === 'breastfeeding' || feedType === 'bottle') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {feedType === 'breastfeeding' ? 'Duration (minutes)' : 'Amount (ml)'}
          </label>
          <input
            {...register(feedType === 'breastfeeding' ? 'duration' : 'amount', { 
              required: true, 
              min: 0.1 
            })}
            type="number"
            step="0.1"
            className="form-input"
            placeholder={feedType === 'breastfeeding' ? '15' : '120'}
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Date & Time</label>
        <input
          {...register('datetime', { required: true })}
          type="datetime-local"
          className="form-input"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optional)</label>
        <textarea
          {...register('notes')}
          className="form-input"
          rows={3}
          placeholder="Add any notes..."
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Save Feeding
        </button>
      </div>
    </form>
  );
};

const DiaperForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, dispatch } = useAppContext();
  const { currentBaby } = state;

  const getCurrentDatetime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const { register, handleSubmit } = useForm<DiaperForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });

  const onSubmit = (data: DiaperForm) => {
    if (!currentBaby) return;
    
    const diaper: DiaperChange = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      type: data.type,
      timestamp: new Date(data.datetime),
      notes: data.notes,
    };

    dispatch({ type: 'ADD_DIAPER_CHANGE', payload: diaper });
    toast.success('Diaper change recorded!');
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Diaper Type</label>
        <div className="grid grid-cols-3 gap-2">
          <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input {...register('type', { required: true })} type="radio" value="wet" className="text-green-600" />
            <span className="text-sm">Wet</span>
          </label>
          <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input {...register('type', { required: true })} type="radio" value="dirty" className="text-green-600" />
            <span className="text-sm">Dirty</span>
          </label>
          <label className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input {...register('type', { required: true })} type="radio" value="mixed" className="text-green-600" />
            <span className="text-sm">Mixed</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Date & Time</label>
        <input
          {...register('datetime', { required: true })}
          type="datetime-local"
          className="form-input"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optional)</label>
        <textarea
          {...register('notes')}
          className="form-input"
          rows={3}
          placeholder="Add any notes..."
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
        >
          Save Change
        </button>
      </div>
    </form>
  );
};

const SleepForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, dispatch } = useAppContext();
  const { currentBaby } = state;

  const getCurrentDatetime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const { register, handleSubmit } = useForm<SleepForm>({
    defaultValues: {
      startDatetime: getCurrentDatetime(),
      endDatetime: getCurrentDatetime()
    }
  });

  const onSubmit = (data: SleepForm) => {
    if (!currentBaby) return;
    
    const sleep: SleepSession = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      startTime: new Date(data.startDatetime),
      endTime: new Date(data.endDatetime),
      type: 'nap',
      notes: data.notes,
    };

    dispatch({ type: 'ADD_SLEEP_SESSION', payload: sleep });
    toast.success('Sleep session recorded!');
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
        <input
          {...register('startDatetime', { required: true })}
          type="datetime-local"
          className="form-input"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
        <input
          {...register('endDatetime', { required: true })}
          type="datetime-local"
          className="form-input"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optional)</label>
        <textarea
          {...register('notes')}
          className="form-input"
          rows={3}
          placeholder="Add any notes..."
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
        >
          Save Sleep
        </button>
      </div>
    </form>
  );
};

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppContext();
  const { currentBaby, feedingSessions, diaperChanges, sleepSessions, medicationAdministrations } = state;
  
  // Modal states
  const [activeModal, setActiveModal] = useState<'feed' | 'diaper' | 'sleep' | null>(null);

  if (!currentBaby) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-purple-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-6">
            <Baby size={40} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Baby Profile Found</h2>
          <p className="text-gray-600">Please complete the onboarding process to get started.</p>
        </div>
      </div>
    );
  }

  // Get today's data
  const todayFeeds = feedingSessions.filter(session => 
    session.babyId === currentBaby.id && isToday(session.timestamp)
  );
  const todayDiapers = diaperChanges.filter(change => 
    change.babyId === currentBaby.id && isToday(change.timestamp)
  );
  const todaySleep = sleepSessions.filter(session => 
    session.babyId === currentBaby.id && isToday(session.startTime)
  );
  const todayMeds = medicationAdministrations.filter(med => 
    med.babyId === currentBaby.id && isToday(med.timestamp)
  );

  // Get last activities
  const lastFeed = feedingSessions
    .filter(session => session.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
    
  const lastDiaper = diaperChanges
    .filter(change => change.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];
    
  const lastSleep = sleepSessions
    .filter(session => session.babyId === currentBaby.id)
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())[0];

  const lastMed = medicationAdministrations
    .filter(med => med.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0];

  // Calculate total sleep hours today
  const totalSleepHours = todaySleep.reduce((total, session) => {
    if (session.endTime) {
      const hours = (session.endTime.getTime() - session.startTime.getTime()) / (1000 * 60 * 60);
      return total + hours;
    }
    return total;
  }, 0);

  const todayActivities = [
    ...todayFeeds.map(feed => ({
      id: feed.id,
      type: 'feed',
      time: feed.timestamp,
      icon: Utensils,
      title: `${feed.type.charAt(0).toUpperCase() + feed.type.slice(1)}`,
      subtitle: feed.amount ? `${feed.amount}ml` : `${feed.duration}min`,
      color: 'text-green-600'
    })),
    ...todayDiapers.map(diaper => ({
      id: diaper.id,
      type: 'diaper',
      time: diaper.timestamp,
      icon: Baby,
      title: `${diaper.type.charAt(0).toUpperCase() + diaper.type.slice(1)} diaper`,
      subtitle: diaper.notes || '',
      color: 'text-yellow-600'
    })),
    ...todaySleep.map(sleep => ({
      id: sleep.id,
      type: 'sleep',
      time: sleep.startTime,
      icon: Bed,
      title: `${sleep.type.charAt(0).toUpperCase() + sleep.type.slice(1)} sleep`,
      subtitle: sleep.endTime ? 
        `${Math.round((sleep.endTime.getTime() - sleep.startTime.getTime()) / (1000 * 60))}min` :
        'In progress',
      color: 'text-blue-600'
    })),
    ...todayMeds.map(med => ({
      id: med.id,
      type: 'medicine',
      time: med.timestamp,
      icon: Pill,
      title: 'Medicine given',
      subtitle: med.dosageGiven,
      color: 'text-purple-600'
    })),
  ].sort((a, b) => b.time.getTime() - a.time.getTime());

  return (
    <>
    <div className="space-y-6">
      {/* Baby Header */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center">
            <Baby size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100 mb-1">{currentBaby.name}</h2>
            <p className="text-slate-300">
              Born {format(currentBaby.dateOfBirth, 'MMM d, yyyy')}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-3">
          <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
            <Utensils size={16} className="text-white" />
          </div>
          Quick Actions
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setActiveModal('feed')}
            className="quick-action-btn feed-btn text-white p-4 rounded-xl transition-all duration-300"
          >
            <div className="flex flex-col items-center space-y-2">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Utensils size={20} className="text-white" />
              </div>
              <span className="font-medium text-xs text-white">Feed</span>
            </div>
          </button>

          <button
            onClick={() => setActiveModal('diaper')}
            className="quick-action-btn diaper-btn text-white p-4 rounded-xl transition-all duration-300"
          >
            <div className="flex flex-col items-center space-y-2">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Baby size={20} className="text-white" />
              </div>
              <span className="font-medium text-xs text-white">Diaper</span>
            </div>
          </button>

          <button
            onClick={() => setActiveModal('sleep')}
            className="quick-action-btn sleep-btn text-white p-4 rounded-xl transition-all duration-300"
          >
            <div className="flex flex-col items-center space-y-2">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Moon size={20} className="text-white" />
              </div>
              <span className="font-medium text-xs text-white">Sleep</span>
            </div>
          </button>

          <button
            onClick={() => navigate('/growth')}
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
            onClick={() => navigate('/health')}
            className="quick-action-btn health-btn text-white p-6 rounded-xl transition-all duration-300"
          >
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Heart size={24} className="text-white" />
              </div>
              <span className="font-semibold text-sm text-white">Health</span>
            </div>
          </button>
        </div>
      </div>

      {/* Today's Summary */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-3">
          <div className="w-6 h-6 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
            <Calendar size={16} className="text-white" />
          </div>
          Today's Activity
        </h3>
        <div className="space-y-3">
          {/* Feeding Summary */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <Utensils size={20} className="text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-100">Feedings</h4>
                  <p className="text-slate-300 text-sm">Today's total</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-400">{todayFeeds.length}</div>
                <div className="text-slate-400 text-xs">
                  {todayFeeds.length > 0 && lastFeed && (
                    <>Last: {format(lastFeed.timestamp, 'h:mm a')}</>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Diaper Summary */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <Baby size={20} className="text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-100">Diapers</h4>
                  <p className="text-slate-300 text-sm">Changes today</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-400">{todayDiapers.length}</div>
                <div className="text-slate-400 text-xs">
                  {todayDiapers.length > 0 && lastDiaper && (
                    <>Last: {format(lastDiaper.timestamp, 'h:mm a')}</>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sleep Summary */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                  <Moon size={20} className="text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-100">Sleep</h4>
                  <p className="text-slate-300 text-sm">Sessions today</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-400">{todaySleep.length}</div>
                <div className="text-slate-400 text-xs">
                  {totalSleepHours > 0 && `${totalSleepHours.toFixed(1)}h total`}
                </div>
              </div>
            </div>
          </div>

          {/* Medicine Summary */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                  <Pill size={20} className="text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-100">Medicines</h4>
                  <p className="text-slate-300 text-sm">Given today</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-orange-400">{todayMeds.length}</div>
                <div className="text-slate-400 text-xs">
                  {todayMeds.length > 0 && lastMed && (
                    <>Last: {format(lastMed.timestamp, 'h:mm a')}</>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-white flex items-center gap-3 drop-shadow-sm">
          <div className="w-8 h-8 bg-gradient-to-r from-accent-500 to-warning-500 rounded-xl flex items-center justify-center animate-float">
            <Clock size={20} className="text-white" />
          </div>
          Recent Activities
        </h3>
        <div className="space-y-4">
          {lastFeed && (
            <div className="card-modern glass backdrop-blur-xl hover:backdrop-blur-2xl transition-all duration-300 group hover:scale-[1.02]">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-medium group-hover:shadow-glow transition-all duration-300">
                  <Utensils size={20} className="text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-white text-lg">Last Feed</h4>
                  <p className="text-white/70">
                    {format(lastFeed.timestamp, 'h:mm a')} • {lastFeed.type}
                    {lastFeed.amount && ` • ${lastFeed.amount}ml`}
                  </p>
                </div>
                <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
                  <Clock size={16} className="text-white/60" />
                </div>
              </div>
            </div>
          )}
          
          {lastDiaper && (
            <div className="card-modern glass backdrop-blur-xl hover:backdrop-blur-2xl transition-all duration-300 group hover:scale-[1.02]">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-secondary-500 to-secondary-600 rounded-2xl flex items-center justify-center shadow-medium group-hover:shadow-glow transition-all duration-300">
                  <Baby size={20} className="text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-white text-lg">Last Diaper</h4>
                  <p className="text-white/70">
                    {format(lastDiaper.timestamp, 'h:mm a')} • {lastDiaper.type}
                  </p>
                </div>
                <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
                  <Clock size={16} className="text-white/60" />
                </div>
              </div>
            </div>
          )}
          
          {lastSleep && (
            <div className="card-modern glass backdrop-blur-xl hover:backdrop-blur-2xl transition-all duration-300 group hover:scale-[1.02]">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-accent-600 rounded-2xl flex items-center justify-center shadow-medium group-hover:shadow-glow transition-all duration-300">
                  <Bed size={20} className="text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-white text-lg">Last Sleep</h4>
                  <p className="text-white/70">
                    {format(lastSleep.startTime, 'h:mm a')} • {lastSleep.type}
                    {lastSleep.endTime && ` • ${Math.round((lastSleep.endTime.getTime() - lastSleep.startTime.getTime()) / (1000 * 60))}min`}
                  </p>
                </div>
                <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
                  <Clock size={16} className="text-white/60" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Today's Timeline */}
      {todayActivities.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-white flex items-center gap-3 drop-shadow-sm">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center animate-pulse-glow">
              <Clock size={20} className="text-white" />
            </div>
            Today's Timeline
          </h3>
          <div className="space-y-3">
            {todayActivities.slice(0, 5).map((activity, index) => (
              <div 
                key={activity.id} 
                className="card-modern glass backdrop-blur-lg hover:backdrop-blur-xl transition-all duration-300 group hover:scale-[1.01]"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 bg-gradient-to-br ${
                    activity.type === 'feed' ? 'from-primary-500 to-primary-600' :
                    activity.type === 'diaper' ? 'from-secondary-500 to-secondary-600' :
                    activity.type === 'sleep' ? 'from-accent-500 to-accent-600' :
                    'from-success-500 to-success-600'
                  } rounded-xl flex items-center justify-center shadow-medium group-hover:shadow-glow transition-all duration-300`}>
                    <activity.icon size={18} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm truncate">{activity.title}</h4>
                    {activity.subtitle && (
                      <p className="text-white/60 text-xs truncate">{activity.subtitle}</p>
                    )}
                  </div>
                  <div className="text-white/70 text-sm font-medium">
                    {format(activity.time, 'h:mm a')}
                  </div>
                </div>
              </div>
            ))}
            {todayActivities.length > 5 && (
              <div className="text-center pt-2">
                <button className="btn-modern bg-gradient-to-r from-primary-500/20 to-secondary-500/20 hover:from-primary-500/30 hover:to-secondary-500/30 text-white/80 hover:text-white text-sm py-2 px-4">
                  View all {todayActivities.length} activities
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>

    {/* Modal Forms */}
    {activeModal && (
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
        <div className="bg-slate-800 border border-slate-600 rounded-xl w-full max-w-md max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between p-4 border-b border-slate-600">
            <h2 className="text-lg font-bold text-slate-100">
              {activeModal === 'feed' && 'Record Feeding'}
              {activeModal === 'diaper' && 'Record Diaper Change'}
              {activeModal === 'sleep' && 'Record Sleep'}
            </h2>
            <button
              onClick={() => setActiveModal(null)}
              className="p-2 hover:bg-slate-700 rounded-lg"
            >
              <X size={20} className="text-slate-400" />
            </button>
          </div>
          
          {activeModal === 'feed' && <FeedingForm onClose={() => setActiveModal(null)} />}
          {activeModal === 'diaper' && <DiaperForm onClose={() => setActiveModal(null)} />}
          {activeModal === 'sleep' && <SleepForm onClose={() => setActiveModal(null)} />}
        </div>
      </div>
    )}
    </>
  );
};

export default DashboardPage;
