
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { DatePicker } from './DatePicker';
import { Product } from '../types';

interface InvoiceFormData {
  invoiceCode: string;
  totalCartons: number;
  totalWeight: number;
  driverPhone: string;
  driverName: string;
  vehiclePlate: string;
  loadingTime: string;
  isPreviousDay: boolean;
  invoiceDate: string;
  notes: string;
  items: Array<{ productId: number; quantity: number }>;
}

interface InvoiceFormProps {
  farmType: 'morvaridi' | 'motafareghe';
  products: Product[];
  onSubmit: (data: InvoiceFormData) => Promise<void>;
  onCancel?: () => void;
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  farmType,
  products,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<InvoiceFormData>({
    invoiceCode: '',
    totalCartons: 0,
    totalWeight: 0,
    driverPhone: '',
    driverName: '',
    vehiclePlate: '',
    loadingTime: '',
    isPreviousDay: false,
    invoiceDate: new Date().toISOString().split('T')[0],
    notes: '',
    items: [],
  });
  
  const [useCurrentTime, setUseCurrentTime] = useState(false);

  useEffect(() => {
    let intervalId: number | undefined;
    if (useCurrentTime) {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      updateField('loadingTime', currentTime);
      intervalId = window.setInterval(() => {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        updateField('loadingTime', currentTime);
      }, 60000);
    }
    return () => clearInterval(intervalId);
  }, [useCurrentTime]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof InvoiceFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.invoiceCode.trim()) newErrors.invoiceCode = 'لطفاً رمز حواله را وارد کنید';
    if (!formData.totalCartons || formData.totalCartons <= 0) newErrors.totalCartons = 'لطفاً تعداد کارتن را وارد کنید';
    if (!formData.totalWeight || formData.totalWeight <= 0) newErrors.totalWeight = 'لطفاً وزن را وارد کنید';
    if (!formData.driverPhone.trim()) newErrors.driverPhone = 'لطفاً شماره تماس راننده را وارد کنید';
    else if (!/^09\d{9}$/.test(formData.driverPhone)) newErrors.driverPhone = 'شماره تماس معتبر نیست (مثال: 09121234567)';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const dataToSubmit = { ...formData, loadingTime: useCurrentTime ? formData.loadingTime : '' };
      await onSubmit(dataToSubmit);
      setFormData({
        invoiceCode: '', totalCartons: 0, totalWeight: 0, driverPhone: '', driverName: '',
        vehiclePlate: '', loadingTime: '', isPreviousDay: false,
        invoiceDate: new Date().toISOString().split('T')[0], notes: '', items: [],
      });
      setUseCurrentTime(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const addItem = () => {
    if (products.length === 0) return;
    updateField('items', [...formData.items, { productId: products[0].id, quantity: 0 }]);
  };

  const removeItem = (index: number) => {
    updateField('items', formData.items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: 'productId' | 'quantity', value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    updateField('items', newItems);
  };
  
  const InputField = ({ id, label, value, onChange, error, ...props }: any) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <input id={id} value={value} onChange={onChange} {...props} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 ${error ? 'border-red-500' : 'border-gray-300'}`} />
      {error && <p className="mt-1 text-sm text-red-600 flex items-center gap-1"><AlertCircle className="h-4 w-4" />{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <DatePicker value={formData.invoiceDate} onChange={(date) => updateField('invoiceDate', date)} label="تاریخ حواله" required />
      <label className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg cursor-pointer hover:bg-amber-100 transition-colors">
        <input type="checkbox" checked={formData.isPreviousDay} onChange={(e) => updateField('isPreviousDay', e.target.checked)} className="w-5 h-5 text-amber-600 border-gray-300 rounded focus:ring-amber-500" />
        <div>
          <span className="font-medium text-gray-900">حواله دیروزی</span><p className="text-sm text-gray-600">این حواله برای دیروز بوده و امروز بارگیری شده است</p>
        </div>
      </label>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField id="invoiceCode" label={<>رمز حواله <span className="text-red-500">*</span></>} value={formData.invoiceCode} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('invoiceCode', e.target.value)} error={errors.invoiceCode} placeholder="مثال: 1765365859" />
        <InputField id="driverPhone" label={<>شماره تماس راننده <span className="text-red-500">*</span></>} type="tel" value={formData.driverPhone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('driverPhone', e.target.value)} error={errors.driverPhone} placeholder="09121234567" dir="ltr" />
        <InputField id="totalCartons" label={<>تعداد کارتن <span className="text-red-500">*</span></>} type="number" value={formData.totalCartons || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('totalCartons', parseFloat(e.target.value) || 0)} error={errors.totalCartons} placeholder="175" min="0" step="0.1" />
        <InputField id="totalWeight" label={<>وزن (کیلوگرم) <span className="text-red-500">*</span></>} type="number" value={formData.totalWeight || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('totalWeight', parseFloat(e.target.value) || 0)} error={errors.totalWeight} placeholder="2230" min="0" step="0.1" />
      </div>

      {farmType === 'morvaridi' && (
        <div className="border-t border-gray-200 pt-6 space-y-4">
          <h4 className="font-medium text-gray-700">اطلاعات اضافی (اختیاری)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField id="driverName" label="نام راننده" value={formData.driverName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('driverName', e.target.value)} placeholder="احمد احمدی" />
            <InputField id="vehiclePlate" label="شماره پلاک" value={formData.vehiclePlate} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateField('vehiclePlate', e.target.value)} placeholder="12 ج 345 ایران 67" />
          </div>
          <div className="flex items-end gap-4">
              <InputField id="loadingTime" label="ساعت بارگیری" type="time" value={formData.loadingTime} onChange={(e: React.ChangeEvent<HTMLInputElement>) => {updateField('loadingTime', e.target.value); setUseCurrentTime(false);}} className="w-full" disabled={useCurrentTime} />
              <label className="flex items-center gap-2 pb-2 whitespace-nowrap">
                  <input type="checkbox" checked={useCurrentTime} onChange={(e) => setUseCurrentTime(e.target.checked)} className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500" />
                  <span className="text-sm text-gray-700">ساعت فعلی</span>
              </label>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">یادداشت</label>
        <textarea value={formData.notes} onChange={(e) => updateField('notes', e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 resize-none" rows={3} placeholder="توضیحات اضافی..." />
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" variant="primary" size="lg" isLoading={isSubmitting} className="flex-1"><Save className="ml-2 h-5 w-5" />ثبت حواله</Button>
        {onCancel && <Button type="button" variant="secondary" size="lg" onClick={onCancel}>انصراف</Button>}
      </div>
    </form>
  );
};
