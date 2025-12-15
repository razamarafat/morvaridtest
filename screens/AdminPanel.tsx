
import React from 'react';
import { Layout } from '../components/ui/Layout';
import { User, Shield } from 'lucide-react';

export const AdminPanel: React.FC = () => {
  return (
    <Layout title="پنل مدیریت">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <User className="h-10 w-10 text-emerald-500" />
            <div>
              <h3 className="text-lg font-bold">مدیریت کاربران</h3>
              <p className="text-sm text-gray-600">ایجاد، ویرایش و حذف کاربران سیستم</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="flex items-center gap-4">
            <Shield className="h-10 w-10 text-blue-500" />
            <div>
              <h3 className="text-lg font-bold">مدیریت فارم‌ها</h3>
              <p className="text-sm text-gray-600">افزودن و مدیریت فارم‌های مختلف</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
