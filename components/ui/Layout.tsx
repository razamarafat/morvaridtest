
import React, { ReactNode } from 'react';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { Button } from './Button';

interface LayoutProps {
  children: ReactNode;
  title: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, title }) => {
  const { currentUser, logout, logo } = useAppContext();

  const getRoleBackground = () => {
    switch (currentUser?.userType) {
      case 'admin': return 'bg-emerald-50';
      case 'sales': return 'bg-blue-50';
      case 'operator': return 'bg-orange-50';
      default: return 'bg-gray-50';
    }
  };

  return (
    <div className={`min-h-screen ${getRoleBackground()} text-gray-800`}>
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <img src={logo} alt="لوگو" className="h-10 w-auto" />
              <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-medium text-gray-900">{currentUser?.username}</p>
                <p className="text-sm text-gray-500">{currentUser?.assignedFarm?.name || 'کاربر سیستم'}</p>
              </div>
              <Button onClick={logout} variant="secondary" size="sm">
                <LogOut className="h-4 w-4 ml-2" />
                خروج
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
};
