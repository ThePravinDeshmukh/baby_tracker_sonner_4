import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { format, isToday, isYesterday } from 'date-fns';
import { ArrowLeft, Plus, Utensils, Clock, Droplets } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { FeedingSession } from '../types';

interface FeedingForm {
  type: 'breastfeeding' | 'bottle' | 'semi-solids' | 'solid';
  amount?: number;
  duration?: number;
  side?: 'left' | 'right';
  datetime: string;
  notes?: string;
}

const FeedingPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { currentBaby, feedingSessions } = state;
  const [showForm, setShowForm] = useState(false);
  const [searchParams] = useSearchParams();

  // Get current datetime in local timezone for form default
  const getCurrentDatetime = () => {
    const now = new Date();
    // Format as YYYY-MM-DDTHH:MM for datetime-local input
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<FeedingForm>({
    defaultValues: {
      datetime: getCurrentDatetime()
    }
  });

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

  const feedType = watch('type');

  const babyFeeds = feedingSessions
    .filter(session => session.babyId === currentBaby.id)
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const onSubmit = (data: FeedingForm) => {
    const feeding: FeedingSession = {
      id: Date.now().toString(),
      babyId: currentBaby.id,
      type: data.type,
      timestamp: new Date(data.datetime), // Use datetime from form
      amount: data.amount,
      duration: data.duration,
      side: data.side,
      notes: data.notes,
    };

    dispatch({ type: 'ADD_FEEDING_SESSION', payload: feeding });
    toast.success('Feeding session recorded!');
    reset({
      datetime: getCurrentDatetime() // Reset with new current time
    });
    setShowForm(false);
  };

  const groupedFeeds = babyFeeds.reduce((groups, feed) => {
    let dateKey: string;
    if (isToday(feed.timestamp)) {
      dateKey = 'Today';
    } else if (isYesterday(feed.timestamp)) {
      dateKey = 'Yesterday';
    } else {
      dateKey = format(feed.timestamp, 'MMM d, yyyy');
    }

    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(feed);
    return groups;
  }, {} as Record<string, FeedingSession[]>);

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
          <h1 className="text-xl font-bold">Record Feeding</h1>
          <div></div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Date and Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date & Time
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                {...register('datetime', { required: 'Please select date and time' })}
                type="datetime-local"
                className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            {errors.datetime && <p className="text-red-500 text-sm mt-1">{errors.datetime.message}</p>}
          </div>

          {/* Feed Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Feed Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'breastfeeding', label: 'Breastfeeding', icon: '🤱' },
                { value: 'bottle', label: 'Bottle', icon: '🍼' },
                { value: 'semi-solids', label: 'Semi-solids', icon: '🥄' },
                { value: 'solid', label: 'Solid Food', icon: '🍎' },
              ].map(({ value, label, icon }) => (
                <label key={value} className="flex items-center">
                  <input
                    {...register('type', { required: 'Please select feed type' })}
                    type="radio"
                    value={value}
                    className="sr-only"
                  />
                  <div className={`w-full p-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                    feedType === value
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

          {/* Breastfeeding Side */}
          {feedType === 'breastfeeding' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Side
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'left', label: 'Left' },
                  { value: 'right', label: 'Right' },
                ].map(({ value, label }) => (
                  <label key={value} className="flex items-center">
                    <input
                      {...register('side')}
                      type="radio"
                      value={value}
                      className="sr-only"
                    />
                    <div className={`w-full py-3 px-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                      watch('side') === value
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

          {/* Duration for breastfeeding */}
          {feedType === 'breastfeeding' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  {...register('duration', { 
                    valueAsNumber: true,
                    min: { value: 1, message: 'Duration must be at least 1 minute' }
                  })}
                  type="number"
                  min="1"
                  className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter duration"
                />
              </div>
              {errors.duration && <p className="text-red-500 text-sm mt-1">{errors.duration.message}</p>}
            </div>
          )}

          {/* Amount for bottle and semi-solids */}
          {(feedType === 'bottle' || feedType === 'semi-solids') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (ml)
              </label>
              <div className="relative">
                <Droplets className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  {...register('amount', { 
                    valueAsNumber: true,
                    min: { value: 1, message: 'Amount must be at least 1ml' }
                  })}
                  type="number"
                  min="1"
                  className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter amount"
                />
              </div>
              {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount.message}</p>}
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

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Record Feeding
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
        <h1 className="text-xl font-bold">Feeding</h1>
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
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {babyFeeds.filter(feed => isToday(feed.timestamp)).length}
            </div>
            <div className="text-sm text-gray-600">Total Feeds</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600">
              {babyFeeds
                .filter(feed => isToday(feed.timestamp) && feed.amount)
                .reduce((total, feed) => total + (feed.amount || 0), 0)}ml
            </div>
            <div className="text-sm text-gray-600">Total Volume</div>
          </div>
        </div>
      </div>

      {/* Feeding History */}
      <div className="space-y-4">
        {Object.entries(groupedFeeds).map(([date, feeds]) => (
          <div key={date}>
            <h3 className="text-sm font-medium text-gray-500 mb-2">{date}</h3>
            <div className="bg-white rounded-lg shadow-sm">
              {feeds.map((feed, index) => (
                <div key={feed.id} className={`p-4 ${index !== feeds.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Utensils className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {feed.type.charAt(0).toUpperCase() + feed.type.slice(1)}
                        {feed.side && ` (${feed.side})`}
                      </div>
                      <div className="text-sm text-gray-600">
                        {feed.amount && `${feed.amount}ml`}
                        {feed.duration && `${feed.duration} minutes`}
                        {feed.notes && ` • ${feed.notes}`}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {format(feed.timestamp, 'h:mm a')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {babyFeeds.length === 0 && (
          <div className="text-center py-12">
            <Utensils className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No feeding sessions yet</h3>
            <p className="text-gray-600 mb-4">Start tracking your baby's feeding sessions</p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Record First Feed
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedingPage;
