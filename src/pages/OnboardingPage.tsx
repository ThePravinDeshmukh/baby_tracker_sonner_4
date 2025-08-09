import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Baby as BabyIcon, Calendar, User } from 'lucide-react';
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
    <div>
      <div>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Header */}
          <div>
            <div>
              <BabyIcon />
            </div>
            <h1>Welcome to Baby Tracker</h1>
            <p className="text-gray-600">Let's create your baby's profile to get started</p>
          </div>

          {/* Step Indicator */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-3">
              {[1, 2].map((stepNumber) => (
                <div
                  key={stepNumber}
                  className={`w-4 h-4 rounded-full transition-all duration-300 ${
                    step >= stepNumber 
                      ? 'bg-gradient-to-r from-primary-500 to-purple-600 shadow-glow' 
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Baby Information</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Baby's Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    {...register('name', { required: 'Baby name is required' })}
                    type="text"
                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Enter baby's name"
                  />
                </div>
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    {...register('dateOfBirth', { required: 'Date of birth is required' })}
                    type="date"
                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                {errors.dateOfBirth && <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'male', label: 'Boy' },
                    { value: 'female', label: 'Girl' },
                    { value: 'other', label: 'Other' },
                  ].map(({ value, label }) => (
                    <label key={value} className="flex items-center justify-center">
                      <input
                        {...register('gender', { required: 'Please select gender' })}
                        type="radio"
                        value={value}
                        className="sr-only"
                      />
                      <div className={`w-full py-3 px-4 border-2 rounded-lg text-center cursor-pointer transition-colors ${
                        watch('gender') === value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}>
                        {label}
                      </div>
                    </label>
                  ))}
                </div>
                {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>}
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="w-full bg-gradient-to-r from-primary-500 to-purple-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-primary-600 hover:to-purple-700 transition-all duration-300 shadow-glow transform hover:scale-105"
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Preferences</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Measurement Units
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'metric', label: 'Metric (kg, cm)', description: 'Kilograms, centimeters' },
                    { value: 'imperial', label: 'Imperial (lbs, in)', description: 'Pounds, inches' },
                  ].map(({ value, label, description }) => (
                    <label key={value} className="flex items-center">
                      <input
                        {...register('units', { required: 'Please select units' })}
                        type="radio"
                        value={value}
                        className="sr-only"
                      />
                      <div className={`w-full p-4 border-2 rounded-lg cursor-pointer transition-colors ${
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
                {errors.units && <p className="text-red-500 text-sm mt-1">{errors.units.message}</p>}
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex-1 bg-gray-100 text-gray-700 py-4 px-6 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-success-500 to-primary-500 text-white py-4 px-6 rounded-xl font-semibold hover:from-success-600 hover:to-primary-600 transition-all duration-300 shadow-glow transform hover:scale-105"
                >
                  Get Started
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
