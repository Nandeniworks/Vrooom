import React from 'react';

const Background: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative w-full h-full bg-gradient-to-b from-sky-200 to-sky-100 overflow-hidden">
      {/* Sun */}
      <div className="absolute top-10 right-10 w-20 h-20 bg-yellow-300 rounded-full blur-xl opacity-80 animate-pulse"></div>

      {/* Clouds */}
      <div className="absolute top-20 left-10 w-32 h-16 bg-white rounded-full opacity-60 blur-md cloud-anim-1"></div>
      <div className="absolute top-40 left-1/2 w-48 h-20 bg-white rounded-full opacity-40 blur-md cloud-anim-2"></div>
      <div className="absolute top-10 right-1/3 w-24 h-12 bg-white rounded-full opacity-50 blur-md cloud-anim-3"></div>

      {/* City Silhouette */}
      <div className="absolute bottom-0 left-0 w-full h-32 flex items-end opacity-30 pointer-events-none z-0">
         {/* Simple CSS Buildings */}
         <div className="w-10 h-16 bg-slate-600 mx-1"></div>
         <div className="w-14 h-24 bg-slate-600 mx-1"></div>
         <div className="w-8 h-12 bg-slate-600 mx-1"></div>
         <div className="w-16 h-28 bg-slate-600 mx-1"></div>
         <div className="w-12 h-20 bg-slate-600 mx-1"></div>
         <div className="w-20 h-10 bg-slate-600 mx-1"></div>
         <div className="w-full h-8 bg-slate-600"></div> 
         <div className="w-14 h-32 bg-slate-600 mx-1"></div>
         <div className="w-10 h-14 bg-slate-600 mx-1"></div>
         <div className="w-12 h-24 bg-slate-600 mx-1"></div>
         <div className="w-24 h-16 bg-slate-600 mx-1"></div>
      </div>

      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};

export default Background;