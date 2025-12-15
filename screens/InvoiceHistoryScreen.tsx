
import React, { useState, useMemo, useCallback } from 'react';
import { Layout } from '../components/ui/Layout';
import { useAppContext } from '../context/AppContext';
import { Invoice, Farm } from '../types';
import { Button } from '../components/ui/Button';
import { DatePicker } from '../components/DatePicker';
import { api } from '../services/api';
import { formatJalali } from '../utils/jalaliCalendar';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { AlertCircle, FileText, Search, Trash2 } from 'lucide-react';

export const InvoiceHistoryScreen: React.FC = () => {
    const { currentUser, farms } = useAppContext();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [filters, setFilters] = useState({
        farmId: currentUser?.userType === 'operator' ? currentUser.assignedFarmId?.toString() || '' : '',
        startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
    });

    const handleFilterChange = (field: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const handleSearch = useCallback(async () => {
        if (!filters.farmId || !filters.startDate || !filters.endDate) {
            setError("لطفا فارم و بازه زمانی را مشخص کنید.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const data = await api.getInvoiceHistory(filters);
            setInvoices(data);
        } catch (err: any) {
            setError(err.message || "خطا در دریافت اطلاعات");
        } finally {
            setIsLoading(false);
        }
    }, [filters]);
    
    const isOperator = currentUser?.userType === 'operator';

    return (
        <Layout title="تاریخچه حواله‌ها">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">فیلتر جستجو</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                        {!isOperator && (
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">فارم</label>
                                <select value={filters.farmId} onChange={(e) => handleFilterChange('farmId', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500">
                                    <option value="">همه فارم‌ها</option>
                                    {farms.map(farm => <option key={farm.id} value={farm.id}>{farm.name}</option>)}
                                </select>
                            </div>
                        )}
                        <DatePicker label="از تاریخ" value={filters.startDate} onChange={(date) => handleFilterChange('startDate', date)} />
                        <DatePicker label="تا تاریخ" value={filters.endDate} onChange={(date) => handleFilterChange('endDate', date)} />
                        <Button onClick={handleSearch} isLoading={isLoading} className="w-full lg:col-start-4">
                            <Search className="ml-2 h-5 w-5" />
                            جستجو
                        </Button>
                    </div>
                     {error && (
                        <div className="mt-4 bg-red-50 p-3 rounded-lg flex items-center gap-2 text-sm text-red-700">
                            <AlertCircle className="h-5 w-5" />
                            <span>{error}</span>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-6">نتایج جستجو</h3>
                    {isLoading ? <LoadingSpinner /> : invoices.length === 0 ? (
                        <div className="text-center py-12">
                            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">موردی برای نمایش یافت نشد. لطفا فیلترها را تغییر داده و دوباره جستجو کنید.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {invoices.map(invoice => (
                                <InvoiceHistoryCard key={invoice.id} invoice={invoice} farms={farms} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

const InvoiceHistoryCard: React.FC<{ invoice: Invoice, farms: Farm[] }> = ({ invoice, farms }) => {
    const farmName = farms.find(f => f.id === invoice.farmId)?.name || 'ناشناخته';
    return (
        <div className={`border rounded-lg p-4 ${invoice.isPreviousDay ? 'border-amber-200 bg-amber-50' : 'border-gray-200 bg-white'}`}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
                        <h4 className="text-lg font-bold text-gray-900">رمز حواله: {invoice.invoiceCode}</h4>
                        <span className="text-sm font-medium text-gray-600">فارم: {farmName}</span>
                        {invoice.isPreviousDay && <span className="px-2 py-1 bg-amber-200 text-amber-800 text-xs font-medium rounded">حواله دیروزی</span>}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3 text-sm">
                        <InfoItem label="تعداد کارتن" value={invoice.totalCartons.toLocaleString('fa-IR')} />
                        <InfoItem label="وزن" value={`${invoice.totalWeight.toLocaleString('fa-IR')} کیلوگرم`} />
                        <InfoItem label="راننده" value={invoice.driverPhone} ltr />
                        <InfoItem label="تاریخ" value={formatJalali(invoice.invoiceDate)} />
                    </div>
                </div>
            </div>
        </div>
    );
};

const InfoItem: React.FC<{label: string, value: React.ReactNode, ltr?: boolean}> = ({label, value, ltr}) => (
    <div>
        <span className="text-gray-500">{label}: </span>
        <span className={`font-bold text-gray-900 mr-1 ${ltr ? 'tracking-wider' : ''}`} dir={ltr ? 'ltr' : 'rtl'}>{value}</span>
    </div>
);
