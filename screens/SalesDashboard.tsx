
import React, { useState } from 'react';
import { Layout } from '../components/ui/Layout';
import { Button } from '../components/ui/Button';
import { useAppContext } from '../context/AppContext';
import { DatePicker } from '../components/DatePicker';
import { FileDown, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { formatJalali } from '../utils/jalaliCalendar';

export const SalesDashboard: React.FC = () => {
  const { farms } = useAppContext();
  const [selectedFarm, setSelectedFarm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    if (!selectedFarm) {
      setError('لطفاً یک فارم را انتخاب کنید.');
      return;
    }
    setError(null);
    setIsExporting(true);
    try {
      const params = {
        farmId: selectedFarm,
        startDate,
        endDate,
      };
      const blob = await api.exportInvoicesToExcel(params);
      
      const selectedFarmName = farms.find(f => f.id === parseInt(selectedFarm))?.name || 'farm';
      const fileName = `invoices-${selectedFarmName}-${formatJalali(new Date(startDate))}-to-${formatJalali(new Date(endDate))}.xlsx`;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

    } catch (err: any) {
      setError(err.message || 'خطا در خروجی گرفتن فایل اکسل');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Layout title="داشبورد فروش">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-8 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">
            خروجی اکسل حواله‌ها
          </h2>
          <div className="space-y-6">
            <div>
              <label htmlFor="farm-select" className="block text-sm font-medium text-gray-700 mb-2">
                انتخاب فارم <span className="text-red-500">*</span>
              </label>
              <select
                id="farm-select"
                value={selectedFarm}
                onChange={(e) => setSelectedFarm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">یک فارم را انتخاب کنید</option>
                {farms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    {farm.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DatePicker
                label="از تاریخ"
                value={startDate}
                onChange={setStartDate}
              />
              <DatePicker
                label="تا تاریخ"
                value={endDate}
                onChange={setEndDate}
              />
            </div>
            
            {error && (
              <div className="bg-red-50 p-3 rounded-lg flex items-center gap-2 text-sm text-red-700">
                <AlertCircle className="h-5 w-5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <Button
                onClick={handleExport}
                isLoading={isExporting}
                disabled={!selectedFarm}
                className="w-full"
                size="lg"
              >
                <FileDown className="ml-2 h-5 w-5" />
                دریافت خروجی اکسل
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
