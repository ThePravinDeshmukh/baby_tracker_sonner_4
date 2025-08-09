import React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, User, Globe, Bell, Palette, Download, Upload, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAppContext } from '../context/AppContext';
import type { UserSettings } from '../types';

const SettingsPage: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { settings, currentBaby } = state;

  const { register, handleSubmit, watch } = useForm<UserSettings>({
    defaultValues: settings
  });

  const onSubmit = (data: UserSettings) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: data });
    toast.success('Settings updated!');
  };

  const exportData = () => {
    const dataToExport = {
      babies: state.babies,
      feedingSessions: state.feedingSessions,
      diaperChanges: state.diaperChanges,
      sleepSessions: state.sleepSessions,
      growthRecords: state.growthRecords,
      ketonesRecords: state.ketonesRecords,
      vaccinations: state.vaccinations,
      doctorVisits: state.doctorVisits,
      medications: state.medications,
      medicationAdministrations: state.medicationAdministrations,
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `baby-tracker-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Data exported successfully!');
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      // Reset to initial state
      window.location.reload();
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="flex items-center text-gray-600 hover:text-gray-900">
          <ArrowLeft size={20} className="mr-2" />
          Back
        </Link>
        <h1 className="text-xl font-bold">Settings</h1>
        <div></div>
      </div>

      {/* Baby Profile */}
      {currentBaby && (
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
            <User className="w-5 h-5 mr-2" />
            Baby Profile
          </h2>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">{currentBaby.name}</div>
                <div className="text-sm text-gray-600">
                  Born {currentBaby.dateOfBirth.toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-600 capitalize">{currentBaby.gender}</div>
              </div>
            </div>
            <button className="text-primary-600 text-sm font-medium">
              Edit Profile
            </button>
          </div>
        </div>
      )}

      {/* App Settings */}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Globe className="w-5 h-5 mr-2" />
          App Settings
        </h2>

        <div className="space-y-4">
          {/* Units */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Measurement Units
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'metric', label: 'Metric', description: 'kg, cm, °C' },
                { value: 'imperial', label: 'Imperial', description: 'lbs, inches, °F' },
              ].map(({ value, label, description }) => (
                <label key={value} className="flex items-center">
                  <input
                    {...register('units')}
                    type="radio"
                    value={value}
                    className="sr-only"
                  />
                  <div className={`w-full p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    watch('units') === value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}>
                    <div className="font-medium text-gray-900">{label}</div>
                    <div className="text-sm text-gray-600">{description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Palette className="w-4 h-4 inline mr-1" />
              Theme
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'System' },
              ].map(({ value, label }) => (
                <label key={value} className="flex items-center">
                  <input
                    {...register('theme')}
                    type="radio"
                    value={value}
                    className="sr-only"
                  />
                  <div className={`w-full py-3 px-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                    watch('theme') === value
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}>
                    {label}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between">
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700">
                <Bell className="w-4 h-4 mr-2" />
                Notifications
              </label>
              <p className="text-sm text-gray-500">Get reminders for feeding and medicine</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                {...register('notifications')}
                type="checkbox"
                className="sr-only"
              />
              <div className={`w-11 h-6 rounded-full transition-colors ${
                watch('notifications') ? 'bg-primary-600' : 'bg-gray-300'
              }`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                  watch('notifications') ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </div>
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </form>

      {/* Data Management */}
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h2>
        
        <div className="space-y-3">
          {/* Export Data */}
          <button
            onClick={exportData}
            className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Download className="w-5 h-5 mr-2" />
            Export Data
          </button>

          {/* Import Data */}
          <button
            className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Upload className="w-5 h-5 mr-2" />
            Import Data
          </button>

          {/* Clear All Data */}
          <button
            onClick={clearAllData}
            className="w-full flex items-center justify-center px-4 py-3 border border-red-300 rounded-lg text-red-700 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-5 h-5 mr-2" />
            Clear All Data
          </button>
        </div>
      </div>

      {/* App Info */}
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">App Information</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <div>Version: 1.0.0</div>
          <div>Build: {new Date().toISOString().split('T')[0]}</div>
          <div className="pt-2">
            <p>Baby Tracker helps you monitor your baby's daily activities including feeding, diaper changes, sleep patterns, and health records.</p>
          </div>
        </div>
      </div>

      {/* Cloud Sync Status */}
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Cloud Sync</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-gray-900">Sync Status</div>
            <div className="text-sm text-gray-600">Last synced: Never</div>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
            <span className="text-sm text-gray-600">Offline</span>
          </div>
        </div>
        <button className="mt-3 w-full bg-primary-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors">
          Set Up Cloud Sync
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
