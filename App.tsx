import React, { useState } from 'react';
import { AppMode } from './types';
import RiderApp from './views/Rider/RiderApp';
import DriverApp from './views/Driver/DriverApp';
import AdminDashboard from './views/Admin/AdminDashboard';
import Background from './components/Layout/Background';
import { Car, Smartphone, Shield, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.LANDING);

  // Render Logic
  if (mode === AppMode.RIDER) {
      return (
          <Background>
              <RiderApp onLogout={() => setMode(AppMode.LANDING)} />
          </Background>
      );
  }

  if (mode === AppMode.DRIVER) {
      return <DriverApp onLogout={() => setMode(AppMode.LANDING)} />;
  }

  if (mode === AppMode.ADMIN) {
      return <AdminDashboard onLogout={() => setMode(AppMode.LANDING)} />;
  }

  // Landing / Login Screen
  return (
    <Background>
        <div className="min-h-full flex flex-col items-center justify-center p-6 text-center">
            
            <div className="mb-12 animate-fade-in-up">
                <div className="inline-block p-4 bg-white/20 backdrop-blur-md rounded-full mb-6 shadow-xl border border-white/30">
                     <Car size={64} className="text-white drop-shadow-md" />
                </div>
                <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight drop-shadow-sm mb-2">
                    Vrooom
                </h1>
                <p className="text-xl md:text-2xl text-sky-900 font-medium">Moving India, One Ride at a Time</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full animate-fade-in-up delay-100">
                
                {/* Rider Card */}
                <div 
                    onClick={() => setMode(AppMode.RIDER)}
                    className="group bg-white rounded-3xl p-8 shadow-xl cursor-pointer hover:scale-105 transition-all duration-300 border-b-8 border-sky-500 hover:shadow-2xl hover:shadow-sky-300/50"
                >
                    <div className="w-16 h-16 bg-sky-100 rounded-2xl flex items-center justify-center mb-6 text-sky-600 group-hover:bg-sky-500 group-hover:text-white transition-colors">
                        <Smartphone size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Book a Ride</h2>
                    <p className="text-slate-500 mb-6">Get a bike, auto, or car in minutes.</p>
                    <div className="flex items-center text-sky-600 font-bold group-hover:gap-2 transition-all">
                        Continue <ArrowRight size={18} className="ml-1" />
                    </div>
                </div>

                {/* Driver Card */}
                <div 
                    onClick={() => setMode(AppMode.DRIVER)}
                    className="group bg-white rounded-3xl p-8 shadow-xl cursor-pointer hover:scale-105 transition-all duration-300 border-b-8 border-yellow-400 hover:shadow-2xl hover:shadow-yellow-300/50"
                >
                    <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center mb-6 text-yellow-600 group-hover:bg-yellow-400 group-hover:text-white transition-colors">
                        <Car size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Drive & Earn</h2>
                    <p className="text-slate-500 mb-6">Join as a partner with minimal fees.</p>
                    <div className="flex items-center text-yellow-600 font-bold group-hover:gap-2 transition-all">
                        Login <ArrowRight size={18} className="ml-1" />
                    </div>
                </div>

                {/* Admin Card */}
                <div 
                    onClick={() => setMode(AppMode.ADMIN)}
                    className="group bg-white rounded-3xl p-8 shadow-xl cursor-pointer hover:scale-105 transition-all duration-300 border-b-8 border-slate-700 hover:shadow-2xl hover:shadow-slate-400/50"
                >
                    <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 text-slate-600 group-hover:bg-slate-700 group-hover:text-white transition-colors">
                        <Shield size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Admin</h2>
                    <p className="text-slate-500 mb-6">Manage fleet and view analytics.</p>
                    <div className="flex items-center text-slate-700 font-bold group-hover:gap-2 transition-all">
                        Dashboard <ArrowRight size={18} className="ml-1" />
                    </div>
                </div>
            </div>

            <div className="mt-12 text-sky-800/60 font-medium">
                © 2024 Vrooom Technologies. All rights reserved.
            </div>
        </div>
    </Background>
  );
};

export default App;