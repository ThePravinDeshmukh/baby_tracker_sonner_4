import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Baby as BabyIcon, Calendar, User, Sparkles, Heart, Star } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import type { Baby } from '../types';

interface OnboardingForm {
  name: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  units: 'metric' | 'imperial';
}

const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { dispatch } = useAppContext();
  const [step, setStep] = useState(1);
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm<OnboardingForm>();

  const onSubmit = (data: OnboardingForm) => {
    const baby: Baby = {
      id: Date.now().toString(),
      name: data.name,
      dateOfBirth: new Date(data.dateOfBirth),
      gender: data.gender,
    };

    dispatch({ type: 'ADD_BABY', payload: baby });
    dispatch({ type: 'SET_CURRENT_BABY', payload: baby });
    dispatch({ type: 'UPDATE_SETTINGS', payload: { units: data.units } });
    dispatch({ type: 'SET_ONBOARDED', payload: true });
    
    navigate('/');
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <div className="min-h-screen">
      <div className="page-header">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center">
            <BabyIcon size={32} className="text-white" />
          </div>
          <h1 className="page-title">Welcome to Baby Tracker</h1>
          <p className="page-subtitle">Let's create your baby's profile to get started</p>
        </div>
      </div>

      <div className="container pb-24">
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step Indicator */}
          <div className="text-center mb-6">
            <div className="flex justify-center space-x-2">
              {[1, 2].map((stepNumber) => (
                <div
                  key={stepNumber}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    step >= stepNumber ? 'bg-blue-500' : 'bg-white bg-opacity-30'
                  }`}
                />
              ))}
            </div>
          </div>

          {step === 1 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title text-slate-100">Baby Information</h2>
              </div>
              
              <div className="form-group">
                <label className="block text-sm font-medium text-slate-200 mb-2">Baby's Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    {...register('name', { required: 'Baby name is required' })}
                    type="text"
                    className="pl-10 w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-100 placeholder-slate-400"
                    placeholder="Enter baby's name"
                  />
                </div>
                {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>}
              </div>

              <div className="form-group">
                <label className="block text-sm font-medium text-slate-200 mb-2">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    {...register('dateOfBirth', { required: 'Date of birth is required' })}
                    type="date"
                    className="pl-10 w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-100"
                  />
                </div>
                {errors.dateOfBirth && <p className="text-red-400 text-sm mt-1">{errors.dateOfBirth.message}</p>}
              </div>

              <div className="form-group">
                <label className="block text-sm font-medium text-slate-200 mb-2">Gender</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'male', label: 'Boy', icon: '👦' },
                    { value: 'female', label: 'Girl', icon: '👧' },
                    { value: 'other', label: 'Other', icon: '👶' },
                  ].map(({ value, label, icon }) => (
                    <div key={value} className="radio-option">
                      <input
                        {...register('gender', { required: 'Please select gender' })}
                        type="radio"
                        value={value}
                        id={`gender-${value}`}
                        className="sr-only"
                      />
                      <label htmlFor={`gender-${value}`} className={`flex flex-col items-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                        watch('gender') === value
                          ? 'border-blue-500 bg-blue-900 text-blue-300'
                          : 'border-slate-600 hover:border-slate-500 text-slate-300 bg-slate-700'
                      }`}>
                        <div className="text-lg mb-1">{icon}</div>
                        <div className="text-sm font-medium">{label}</div>
                      </label>
                    </div>
                  ))}
                </div>
                {errors.gender && <p className="text-red-400 text-sm mt-1">{errors.gender.message}</p>}
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
              >
                Continue
                <Heart className="inline-block ml-2 w-5 h-5" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="card">
              <div className="card-header">
                <h2 className="card-title text-slate-100">Preferences</h2>
              </div>
              
              <div className="form-group">
                <label className="block text-sm font-medium text-slate-200 mb-2">Temperature Units</label>
                <div className="space-y-3">
                  {[
                    { value: 'metric', label: 'Celsius', description: 'Temperature in °C (Growth measurements always in kg/cm)', icon: '🌡️' },
                    { value: 'imperial', label: 'Fahrenheit', description: 'Temperature in °F (Growth measurements always in kg/cm)', icon: '📐' },
                  ].map(({ value, label, description, icon }) => (
                    <div key={value} className="radio-option">
                      <input
                        {...register('units', { required: 'Please select units' })}
                        type="radio"
                        value={value}
                        id={`units-${value}`}
                        className="sr-only"
                      />
                      <label htmlFor={`units-${value}`} className={`w-full p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        watch('units') === value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        <div className="flex items-center space-x-3">
                          <div className="text-2xl">{icon}</div>
                          <div>
                            <div className="font-semibold text-gray-900">{label}</div>
                            <div className="text-sm text-gray-600">{description}</div>
                          </div>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
                {errors.units && <p className="text-red-500 text-sm mt-1">{errors.units.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  Get Started
                  <Star className="inline-block ml-2 w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default OnboardingPage;
