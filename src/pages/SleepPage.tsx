import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, isToday, isYesterday, differenceInMinutes } from 'date-fns';
import { ArrowLeft, Plus, Bed, Play, Square, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { SleepSession } from '../types';

interface SleepForm {
  type: 'nap' | 'night';
  startTime: string;
  endTime?: string;
  notes?: string;
}

const SleepPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { currentBaby, sleepSessions } = state;
  const [showForm, setShowForm] = useState(false);
  const [activeSession, setActiveSession] = useState<SleepSession | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchParams] = useSearchParams();

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<SleepForm>();

  // Update current time every second for live timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Check for active sleep session
  useEffect(() => {
    if (currentBaby) {
      const ongoing = sleepSessions.find(
        session => session.babyId === currentBaby.id && !session.endTime
      );
      setActiveSession(ongoing || null);
    }
  }, [currentBaby, sleepSessions]);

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

  const babySleepSessions = sleepSessions
    .filter(session => session.babyId === currentBaby.id)
    .sort((a, b) => b.startTime.getTime() - a.startTime.getTime());

  const startSleepTimer = (type: 'nap' | 'night') => {
    const session: SleepSession = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      startTime: new Date(),
      type,
    };

    dispatch({ type: 'ADD_SLEEP_SESSION', payload: session });
    toast.success(`${type === 'nap' ? 'Nap' : 'Night sleep'} timer started!`);
  };

  const stopSleepTimer = () => {
    if (activeSession) {
      dispatch({
        type: 'UPDATE_SLEEP_SESSION',
        payload: { id: activeSession.id, endTime: new Date() }
      });
      toast.success('Sleep session recorded!');
    }
  };

  const onSubmit = (data: SleepForm) => {
    const session: SleepSession = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      startTime: new Date(data.startTime),
      endTime: data.endTime ? new Date(data.endTime) : undefined,
      type: data.type,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_SLEEP_SESSION', payload: session });
    toast.success('Sleep session recorded!');
    reset();
    setShowForm(false);
  };

  const groupedSleep = babySleepSessions.reduce((groups, session) => {
    let dateKey: string;
    if (isToday(session.startTime)) {
      dateKey = 'Today';
    } else if (isYesterday(session.startTime)) {
      dateKey = 'Yesterday';
    } else {
      dateKey = format(session.startTime, 'MMM d, yyyy');
    }

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(session);
    return groups;
  }, {} as Record<string, SleepSession[]>);

  const todaySleep = babySleepSessions.filter(session => isToday(session.startTime));
  const totalTodaySleep = todaySleep.reduce((total, session) => {
    if (session.endTime) {
      return total + differenceInMinutes(session.endTime, session.startTime);
    }
    return total;
  }, 0);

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
          <h1 className="text-xl font-bold">Record Sleep</h1>
          <div></div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Sleep Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Sleep Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'nap', label: 'Nap', icon: '☀️' },
                { value: 'night', label: 'Night Sleep', icon: '🌙' },
              ].map(({ value, label, icon }) => (
                <label key={value} className="flex items-center">
                  <input
                    {...register('type', { required: 'Please select sleep type' })}
                    type="radio"
                    value={value}
                    className="sr-only"
                  />
                  <div className={`w-full p-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                    watch('type') === value
                      ? 'border-primary-500 bg-primary-50'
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

          {/* Start Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time
            </label>
            <input
              {...register('startTime', { required: 'Start time is required' })}
              type="datetime-local"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            {errors.startTime && <p className="text-red-500 text-sm mt-1">{errors.startTime.message}</p>}
          </div>

          {/* End Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time (optional)
            </label>
            <input
              {...register('endTime')}
              type="datetime-local"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500 mt-1">Leave empty if still sleeping</p>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (optional)
            </label>
            <textarea
              {...register('notes')}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Sleep quality, interruptions, etc."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Record Sleep Session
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
        <h1 className="text-xl font-bold">Sleep</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-primary-600 text-white p-2 rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* Active Sleep Session */}
      {activeSession && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-blue-900">
                {activeSession.type === 'nap' ? 'Nap' : 'Night Sleep'} in progress
              </h3>
              <p className="text-blue-700">
                Started at {format(activeSession.startTime, 'h:mm a')}
              </p>
              <p className="text-sm text-blue-600">
                Duration: {differenceInMinutes(currentTime, activeSession.startTime)} minutes
              </p>
            </div>
            <button
              onClick={stopSleepTimer}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700 transition-colors"
            >
              <Square size={16} className="mr-2" />
              Stop
            </button>
          </div>
        </div>
      )}

      {/* Quick Start Buttons */}
      {!activeSession && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => startSleepTimer('nap')}
            className="bg-white border-2 border-yellow-300 rounded-lg p-4 flex items-center justify-center hover:bg-yellow-50 transition-colors"
          >
            <Play size={20} className="mr-2 text-yellow-600" />
            <span className="font-medium">Start Nap</span>
          </button>
          <button
            onClick={() => startSleepTimer('night')}
            className="bg-white border-2 border-blue-300 rounded-lg p-4 flex items-center justify-center hover:bg-blue-50 transition-colors"
          >
            <Play size={20} className="mr-2 text-blue-600" />
            <span className="font-medium">Start Night Sleep</span>
          </button>
        </div>
      )}

      {/* Today's Summary */}
      <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Today's Summary</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {todaySleep.length}
            </div>
            <div className="text-sm text-gray-600">Sleep Sessions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {Math.floor(totalTodaySleep / 60)}h {totalTodaySleep % 60}m
            </div>
            <div className="text-sm text-gray-600">Total Sleep</div>
          </div>
        </div>
      </div>

      {/* Sleep History */}
      <div className="space-y-4">
        {Object.entries(groupedSleep).map(([date, sessions]) => (
          <div key={date}>
            <h3 className="text-sm font-medium text-gray-500 mb-2">{date}</h3>
            <div className="bg-white rounded-lg shadow-sm">
              {sessions.map((session, index) => (
                <div key={session.id} className={`p-4 ${index !== sessions.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Bed className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {session.type === 'nap' ? 'Nap' : 'Night Sleep'}
                        {!session.endTime && ' (ongoing)'}
                      </div>
                      <div className="text-sm text-gray-600 flex items-center">
                        <Clock size={12} className="mr-1" />
                        {format(session.startTime, 'h:mm a')}
                        {session.endTime && ` - ${format(session.endTime, 'h:mm a')}`}
                        {session.endTime && (
                          <span className="ml-2">
                            ({Math.floor(differenceInMinutes(session.endTime, session.startTime) / 60)}h{' '}
                            {differenceInMinutes(session.endTime, session.startTime) % 60}m)
                          </span>
                        )}
                      </div>
                      {session.notes && (
                        <div className="text-sm text-gray-500 mt-1">{session.notes}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {babySleepSessions.length === 0 && (
          <div className="text-center py-12">
            <Bed className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sleep sessions yet</h3>
            <p className="text-gray-600 mb-4">Start tracking your baby's sleep patterns</p>
            <button
              onClick={() => startSleepTimer('nap')}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Start First Sleep Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SleepPage;
