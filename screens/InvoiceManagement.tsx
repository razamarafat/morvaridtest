
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, FileText, History, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { Layout } from '../components/ui/Layout';
import { Button } from '../components/ui/Button';
import { InvoiceForm } from '../components/InvoiceForm';
import { useAppContext } from '../context/AppContext';
import { api } from '../services/api';
import { Invoice, Product } from '../types';
import { formatJalali } from '../utils/jalaliCalendar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useNavigate } from 'react-router-dom';

export const InvoiceManagement: React.FC = () => {
  const { currentUser, farms } = useAppContext();
  const [activeTab, setActiveTab] = useState<'create' | 'list'>('list');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const navigate = useNavigate();
  
  const assignedFarm = useMemo(() => {
    return farms.find(f => f.id === currentUser?.assignedFarmId);
  }, [farms, currentUser]);

  const loadInvoices = useCallback(async () => {
    if (!assignedFarm?.id) return;
    setIsLoading(true);
    try {
      const data = await api.getInvoices({ farmId: assignedFarm.id });
      setInvoices(data);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsLoading(false);
    }
  }, [assignedFarm]);

  useEffect(() => {
    if (assignedFarm) {
      loadInvoices();
    } else {
        setIsLoading(false);
    }
  }, [assignedFarm, loadInvoices]);

  const handleCreateInvoice = async (formData: any) => {
    if (!assignedFarm?.id) return;
    try {
      await api.createInvoice({ ...formData, farmId: assignedFarm.id });
      setMessage({ type: 'success', text: '✅ حواله با موفقیت ثبت شد' });
      setActiveTab('list');
      await loadInvoices();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
      throw error;
    }
  };

  const handleDeleteInvoice = async (id: number) => {
    if (!window.confirm('آیا از حذف این حواله مطمئن هستید؟ این عمل قابل بازگشت نیست.')) return;
    try {
      await api.deleteInvoice(id);
      setMessage({ type: 'success', text: 'حواله حذف شد' });
      await loadInvoices();
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (!assignedFarm) {
    return (
        <Layout title="مدیریت حواله‌ها">
            <div className="text-center p-8 bg-white rounded-lg shadow">
                <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
                <h3 className="mt-4 text-lg font-medium text-gray-900">خطا</h3>
                <p className="mt-2 text-sm text-gray-600">
                   شما به هیچ فارمی اختصاص داده نشده‌اید. لطفا با مدیر سیستم تماس بگیرید.
                </p>
            </div>
        </Layout>
    );
  }

  const farmProducts = useMemo(() => {
    return assignedFarm?.products?.map((fp) => fp.product) || [];
  }, [assignedFarm]);

  return (
    <Layout title={`حواله‌های فروش - ${assignedFarm.name}`}>
      <div className="max-w-6xl mx-auto space-y-6">
        {message && (
          <div className={`p-4 rounded-lg flex items-center gap-3 animate-fadeIn ${message.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            {message.type === 'success' ? <CheckCircle className="h-5 w-5 text-green-600" /> : <AlertCircle className="h-5 w-5 text-red-600" />}
            <p className={`text-sm font-medium ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>{message.text}</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-2 flex gap-2">
          <TabButton isActive={activeTab === 'list'} onClick={() => setActiveTab('list')}><FileText className="inline-block ml-2 h-5 w-5" />لیست حواله‌ها</TabButton>
          <TabButton isActive={activeTab === 'create'} onClick={() => setActiveTab('create')}><Plus className="inline-block ml-2 h-5 w-5" />ثبت حواله جدید</TabButton>
        </div>

        {activeTab === 'create' ? (
          <div className="bg-white rounded-xl shadow-sm p-6"><h3 className="text-xl font-bold text-gray-900 mb-6">ثبت حواله جدید</h3><InvoiceForm farmType={assignedFarm.farmType} products={farmProducts} onSubmit={handleCreateInvoice} onCancel={() => setActiveTab('list')} /></div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">حواله‌های اخیر (5 روز گذشته)</h3>
            {isLoading ? <LoadingSpinner /> : invoices.length === 0 ? (
              <div className="text-center py-12"><FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">هیچ حواله‌ای ثبت نشده است</p></div>
            ) : (
              <div className="space-y-4">{invoices.map((invoice) => <InvoiceCard key={invoice.id} invoice={invoice} onDelete={handleDeleteInvoice} />)}</div>
            )}
            <div className="mt-6 text-center">
                <Button variant="ghost" onClick={() => navigate('/invoice-history')}><History className="ml-2 h-5 w-5" />مشاهده تاریخچه کامل</Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

const TabButton: React.FC<{isActive: boolean, onClick: () => void, children: React.ReactNode}> = ({isActive, onClick, children}) => (
    <button onClick={onClick} className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${isActive ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}>{children}</button>
);

const InvoiceCard: React.FC<{ invoice: Invoice, onDelete: (id: number) => void }> = ({ invoice, onDelete }) => (
    <div className={`border-2 rounded-lg p-4 ${invoice.isPreviousDay ? 'border-amber-300 bg-amber-50' : 'border-gray-200 bg-white hover:border-emerald-300'} transition-all`}>
        <div className="flex items-start justify-between">
            <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                    <h4 className="text-lg font-bold text-gray-900">رمز حواله: {invoice.invoiceCode}</h4>
                    {invoice.isPreviousDay && <span className="px-2 py-1 bg-amber-200 text-amber-800 text-xs font-medium rounded">حواله دیروزی</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
                    <InfoItem label="تعداد کارتن" value={invoice.totalCartons.toLocaleString('fa-IR')} />
                    <InfoItem label="وزن" value={`${invoice.totalWeight.toLocaleString('fa-IR')} کیلوگرم`} />
                    <InfoItem label="راننده" value={invoice.driverPhone} ltr />
                    <InfoItem label="تاریخ" value={formatJalali(invoice.invoiceDate)} />
                </div>
                {invoice.driverName && <div className="mt-2 text-sm"><InfoItem label="نام راننده" value={invoice.driverName} /></div>}
                {invoice.notes && <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">{invoice.notes}</div>}
            </div>
            <Button variant="danger" size="sm" onClick={() => onDelete(invoice.id)}><Trash2 className="h-4 w-4" /></Button>
        </div>
    </div>
);

const InfoItem: React.FC<{label: string, value: React.ReactNode, ltr?: boolean}> = ({label, value, ltr}) => (
    <div>
        <span className="text-gray-500">{label}: </span>
        <span className={`font-bold text-gray-900 mr-1 ${ltr ? 'tracking-wider' : ''}`} dir={ltr ? 'ltr' : 'rtl'}>{value}</span>
    </div>
);
