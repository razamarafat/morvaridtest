
import React from 'react';
import { Layout } from '../components/ui/Layout';
import { useAppContext } from '../context/AppContext';
import { FileText, PlusSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const OperatorDashboard: React.FC = () => {
  const { currentUser } = useAppContext();
  const navigate = useNavigate();

  return (
    <Layout title={`داشبورد اپراتور - ${currentUser?.assignedFarm?.name || ''}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DashboardCard
            title="ثبت حواله جدید"
            description="ثبت حواله‌های فروش روزانه برای رانندگان."
            icon={<PlusSquare className="h-12 w-12 text-emerald-500" />}
            onClick={() => navigate('/operator/invoices')}
            color="emerald"
        />
        <DashboardCard
            title="مشاهده و مدیریت حواله‌ها"
            description="مشاهده لیست حواله‌های اخیر و مدیریت آن‌ها."
            icon={<FileText className="h-12 w-12 text-blue-500" />}
            onClick={() => navigate('/operator/invoices')}
            color="blue"
        />
      </div>
    </Layout>
  );
};

interface DashboardCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
    color: 'emerald' | 'blue' | 'amber' | 'red';
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, description, icon, onClick, color }) => {
    const colorClasses = {
        emerald: 'hover:border-emerald-500 hover:bg-emerald-50',
        blue: 'hover:border-blue-500 hover:bg-blue-50',
        amber: 'hover:border-amber-500 hover:bg-amber-50',
        red: 'hover:border-red-500 hover:bg-red-50',
    };

    return (
        <button
            onClick={onClick}
            className={`
                bg-white p-6 rounded-xl shadow-sm border-2 border-transparent 
                transition-all duration-300 transform hover:-translate-y-1 
                text-right flex items-start gap-6 cursor-pointer
                ${colorClasses[color]}
            `}
        >
            <div className="flex-shrink-0">{icon}</div>
            <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600">{description}</p>
            </div>
        </button>
    );
};
