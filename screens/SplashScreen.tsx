
import React from 'react';
import { useAppContext } from '../context/AppContext';

export const SplashScreen: React.FC = () => {
  const { logo } = useAppContext();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-emerald-50">
      <img src={logo} alt="لوگو" className="h-24 w-auto mb-6 animate-pulse" />
      <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          <p className="text-lg text-emerald-800 font-medium">در حال بارگذاری...</p>
      </div>
    </div>
  );
};
