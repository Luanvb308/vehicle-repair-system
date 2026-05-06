"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench, MapPin, Send, CheckCircle } from 'lucide-react';
import MapComponent from '@/components/MapComponent';
import api from '@/services/api';

export default function RequestService() {
  const [location, setLocation] = useState(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [status, setStatus] = useState('idle'); // idle, submitting, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!location) {
      alert("Please select your location on the map.");
      return;
    }
    
    setStatus('submitting');
    
    try {
      await api.post('/mobile-repair', {
        location_lat: location.lat,
        location_lng: location.lng,
        location_address: location.address,
        vehicle_condition: issueDescription,
        description: issueDescription
      });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      setStatus('success');
      
    } catch (error) {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-transparent px-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-panel max-w-md w-full p-8 text-center rounded-2xl shadow-2xl"
        >
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-6">
            <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-foreground mb-4">Request Sent!</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            A nearby mechanic has been notified and will be on their way shortly. We'll send you an update when they are close.
          </p>
          <button
            onClick={() => { setStatus('idle'); setIssueDescription(''); }}
            className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium transition-colors"
          >
            Track Status
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[90vh] bg-transparent py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold text-foreground mb-4"
          >
            Request a Mechanic
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            Pinpoint your location and tell us what's wrong. We'll dispatch a certified mechanic immediately.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* Form Side */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 glass-panel p-6 sm:p-8 rounded-2xl shadow-xl flex flex-col"
          >
            <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
              
              <div className="mb-6 flex-grow">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  What seems to be the problem?
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <Wrench className="text-slate-400" size={20} />
                  </div>
                  <textarea
                    rows={6}
                    required
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all sm:text-sm text-foreground resize-none"
                    placeholder="E.g., Flat rear tire, engine won't start, battery is dead..."
                  />
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center">
                  <MapPin className="mr-2" size={16} /> 
                  Location Selected
                </label>
                <div className={`p-4 rounded-xl border ${location ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-300 bg-transparent dark:border-slate-700 dark:bg-slate-800'} transition-colors`}>
                  {location ? (
                    <div className="space-y-1">
                      <div className="flex items-center text-green-700 dark:text-green-400 text-sm font-bold">
                        <CheckCircle className="mr-2" size={18} />
                        Vị trí đã xác định
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                        {location.address || `(${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                      Please click on the map to set your precise location.
                    </p>
                  )}
                </div>
              </div>

              {status === 'error' && (
                <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  There was an error submitting your request. Please try again.
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'submitting' || !location}
                className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-lg font-bold text-slate-900 bg-accent-500 hover:bg-accent-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
              >
                {status === 'submitting' ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={20} className="mr-2" />
                    Dispatch Mechanic
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Map Side */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3 h-[500px] lg:h-auto rounded-2xl overflow-hidden shadow-xl ring-1 ring-slate-200 dark:ring-slate-800"
          >
            <MapComponent 
              onLocationSelect={setLocation} 
              selectedLocation={location} 
            />
          </motion.div>

        </div>
      </div>
    </div>
  );
}
