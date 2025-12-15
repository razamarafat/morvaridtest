
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  gregorianToJalali,
  jalaliToGregorian,
  JALALI_MONTHS,
  JALALI_WEEKDAYS
} from '../utils/jalaliCalendar';

interface DatePickerProps {
  value: string; // ISO date string YYYY-MM-DD
  onChange: (date: string) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  label,
  required = false,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [displayDate, setDisplayDate] = useState(new Date(value || new Date()));
  const pickerRef = useRef<HTMLDivElement>(null);

  const jalaliDate = useMemo(() => gregorianToJalali(displayDate), [displayDate]);
  const selectedJalali = useMemo(() => value ? gregorianToJalali(new Date(value)) : null, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const newJalali = { ...jalaliDate };
    if (direction === 'prev') {
        newJalali.month -= 1;
        if (newJalali.month < 1) {
            newJalali.month = 12;
            newJalali.year -= 1;
        }
    } else {
        newJalali.month += 1;
        if (newJalali.month > 12) {
            newJalali.month = 1;
            newJalali.year += 1;
        }
    }
    setDisplayDate(jalaliToGregorian(newJalali.year, newJalali.month, 1));
  };

  const handleDayClick = (day: number) => {
    const gregorianDate = jalaliToGregorian(jalaliDate.year, jalaliDate.month, day);
    onChange(gregorianDate.toISOString().split('T')[0]);
    setIsOpen(false);
  };

  const getDaysInMonth = (year: number, month: number): number => {
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    const isLeap = (year * 683) % 2820 < 683;
    return isLeap ? 30 : 29;
  };

  const daysInMonth = getDaysInMonth(jalaliDate.year, jalaliDate.month);
  const firstDayOfMonth = jalaliToGregorian(jalaliDate.year, jalaliDate.month, 1);
  const startDayOfWeek = (firstDayOfMonth.getDay() + 1) % 7; // 0=Saturday, 1=Sunday...

  const calendarDays = Array.from({ length: startDayOfWeek }, () => null);
  for (let day = 1; day <= daysInMonth; day++) calendarDays.push(day);

  return (
    <div className="relative" ref={pickerRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 mr-1">*</span>}
        </label>
      )}

      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full px-4 py-2 text-right border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent flex items-center justify-between transition-all ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white hover:border-gray-400'}`}
      >
        <span className="text-gray-900">
          {selectedJalali
            ? `${selectedJalali.year}/${String(selectedJalali.month).padStart(2, '0')}/${String(selectedJalali.day).padStart(2, '0')}`
            : 'انتخاب تاریخ'}
        </span>
        <Calendar className="h-5 w-5 text-gray-400" />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-2 bg-white border border-gray-300 rounded-lg shadow-xl p-4 w-80 animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <button type="button" onClick={() => handleMonthChange('next')} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
            <div className="text-center font-bold text-gray-900">
              {JALALI_MONTHS[jalaliDate.month - 1]} {jalaliDate.year}
            </div>
            <button type="button" onClick={() => handleMonthChange('prev')} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {JALALI_WEEKDAYS.map((day) => (
              <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <button
                key={index}
                type="button"
                onClick={() => day && handleDayClick(day)}
                disabled={!day}
                className={`py-2 text-sm rounded-lg transition-all ${!day ? 'invisible' : ''} ${selectedJalali && day === selectedJalali.day && jalaliDate.month === selectedJalali.month && jalaliDate.year === selectedJalali.year ? 'bg-emerald-600 text-white font-bold' : 'hover:bg-emerald-50 text-gray-700'}`}
              >
                {day}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => { onChange(new Date().toISOString().split('T')[0]); setIsOpen(false); }}
            className="w-full mt-4 px-4 py-2 text-sm bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
          >
            امروز
          </button>
        </div>
      )}
    </div>
  );
};
