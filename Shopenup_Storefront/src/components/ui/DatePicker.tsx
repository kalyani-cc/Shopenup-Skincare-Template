import React, { useState, useRef, useEffect } from 'react';

interface DatePickerProps {
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  fullWidth?: boolean;
  min?: string; // YYYY-MM-DD format
  max?: string; // YYYY-MM-DD format
  placeholder?: string;
  name?: string;
  id?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  className = '',
  fullWidth = false,
  min,
  max,
  placeholder = 'Select date',
  name,
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [viewYear, setViewYear] = useState<number>(new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(new Date().getMonth());
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const yearPickerRef = useRef<HTMLDivElement>(null);

  // Parse initial value
  useEffect(() => {
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        setSelectedYear(date.getFullYear());
        setSelectedMonth(date.getMonth());
        setSelectedDay(date.getDate());
        setViewYear(date.getFullYear());
        setViewMonth(date.getMonth());
      }
    } else {
      setSelectedYear(null);
      setSelectedMonth(null);
      setSelectedDay(null);
    }
  }, [value]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowYearPicker(false);
        setShowMonthPicker(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Scroll to selected year when year picker opens
  useEffect(() => {
    if (showYearPicker && yearPickerRef.current) {
      const selectedButton = yearPickerRef.current.querySelector(`[data-year="${viewYear}"]`) as HTMLElement;
      if (selectedButton) {
        selectedButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [showYearPicker, viewYear]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Generate years list (100 years range)
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - 100;
  const endYear = currentYear + 10;
  const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);

  // Get days in month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Get first day of month
  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  // Check if date is valid (within min/max constraints)
  const isDateValid = (year: number, month: number, day: number) => {
    const date = new Date(year, month, day);
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    if (min && dateStr < min) return false;
    if (max && dateStr > max) return false;
    
    return true;
  };

  // Check if date is in the past (for DOB)
  const isDateInPast = (year: number, month: number, day: number) => {
    const date = new Date(year, month, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date <= today;
  };

  // Handle day selection
  const handleDaySelect = (day: number) => {
    if (viewYear === null || viewMonth === null) return;
    
    if (isDateValid(viewYear, viewMonth, day)) {
      setSelectedYear(viewYear);
      setSelectedMonth(viewMonth);
      setSelectedDay(day);
      
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      onChange?.(dateStr);
      setIsOpen(false);
      setShowYearPicker(false);
      setShowMonthPicker(false);
    }
  };

  // Handle year selection
  const handleYearSelect = (year: number) => {
    setViewYear(year);
    setSelectedYear(year);
    setShowYearPicker(false);
    
    // If month and day are already selected, update the date
    if (selectedMonth !== null && selectedDay !== null) {
      const daysInMonth = getDaysInMonth(year, selectedMonth);
      const day = Math.min(selectedDay, daysInMonth);
      if (isDateValid(year, selectedMonth, day)) {
        const dateStr = `${year}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        onChange?.(dateStr);
      }
    }
  };

  // Handle month selection
  const handleMonthSelect = (month: number) => {
    setViewMonth(month);
    setSelectedMonth(month);
    setShowMonthPicker(false);
    
    // If year and day are already selected, update the date
    if (selectedYear !== null && selectedDay !== null) {
      const daysInMonth = getDaysInMonth(selectedYear, month);
      const day = Math.min(selectedDay, daysInMonth);
      if (isDateValid(selectedYear, month, day)) {
        const dateStr = `${selectedYear}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        onChange?.(dateStr);
      }
    }
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
    const days: (number | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    return days;
  };

  const calendarDays = generateCalendarDays();

  // Format display value
  const getDisplayValue = () => {
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }
    }
    return '';
  };

  const widthClass = fullWidth ? 'w-full' : '';
  const errorClass = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 focus:border-[#CD8973] focus:ring-[#CD8973]';
  const disabledClass = disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : '';

  return (
    <div className={`${widthClass} ${className}`} ref={containerRef}>
      {label && (
        <label htmlFor={id || name} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            block w-full px-4 py-2 text-base border rounded-lg transition-colors 
            focus:outline-none focus:ring-1 focus:ring-offset-1 text-left
            ${errorClass} ${disabledClass}
            ${!value ? 'text-gray-400' : 'text-black'}
          `}
        >
          {value ? getDisplayValue() : placeholder}
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 sm:p-4 w-[calc(100vw-2rem)] sm:w-80 max-w-[90vw] left-1/2 sm:left-auto -translate-x-1/2 sm:translate-x-0">
            {/* Header with Year/Month Selectors */}
            <div className="flex items-center justify-between mb-3 sm:mb-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowMonthPicker(!showMonthPicker);
                  setShowYearPicker(false);
                }}
                className="px-2 sm:px-3 py-2 sm:py-1.5 text-xs sm:text-sm font-semibold text-gray-900 active:bg-gray-100 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-1 flex-1 justify-center min-h-[44px] sm:min-h-0"
              >
                <span className="truncate">{months[viewMonth]}</span>
                <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowYearPicker(!showYearPicker);
                  setShowMonthPicker(false);
                }}
                className="px-2 sm:px-3 py-2 sm:py-1.5 text-xs sm:text-sm font-semibold text-gray-900 active:bg-gray-100 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-1 flex-1 justify-center min-h-[44px] sm:min-h-0"
              >
                {viewYear}
                <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            {/* Year Picker */}
            {showYearPicker && (
              <div ref={yearPickerRef} className="mb-3 sm:mb-4 max-h-64 overflow-y-auto border border-gray-200 rounded-md p-2">
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 sm:gap-1">
                  {years.map((year) => {
                    const isSelected = year === viewYear;
                    const isDisabled = !!((min && year < parseInt(min.split('-')[0])) ||
                    (max && year > parseInt(max.split('-')[0])));
                    
                    return (
                      <button
                        key={year}
                        type="button"
                        data-year={year}
                        onClick={() => !isDisabled && handleYearSelect(year)}
                        disabled={isDisabled}
                        className={`
                          px-2 sm:px-2 py-2.5 sm:py-1.5 text-xs sm:text-sm rounded transition-colors min-h-[44px] sm:min-h-0
                          ${isSelected 
                            ? 'bg-[#CD8973] text-white font-semibold' 
                            : 'active:bg-gray-100 hover:bg-gray-100 text-gray-700'
                          }
                          ${isDisabled ? 'opacity-30 cursor-not-allowed' : ''}
                        `}
                      >
                        {year}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Month Picker */}
            {showMonthPicker && (
              <div className="mb-3 sm:mb-4">
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {months.map((month, index) => {
                    const isSelected = index === viewMonth;
                    const isDisabled = !!((min && viewYear <= parseInt(min.split('-')[0]) && index < parseInt(min.split('-')[1]) - 1) ||
                                     (max && viewYear >= parseInt(max.split('-')[0]) && index > parseInt(max.split('-')[1]) - 1));
                    
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => !isDisabled && handleMonthSelect(index)}
                        disabled={isDisabled}
                        className={`
                          px-2 sm:px-3 py-2.5 sm:py-2 text-xs sm:text-sm rounded transition-colors min-h-[44px] sm:min-h-0
                          ${isSelected 
                            ? 'bg-[#CD8973] text-white font-semibold' 
                            : 'active:bg-gray-100 hover:bg-gray-100 text-gray-700'
                          }
                          ${isDisabled ? 'opacity-30 cursor-not-allowed' : ''}
                        `}
                      >
                        {month.substring(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Calendar Grid */}
            {!showYearPicker && !showMonthPicker && (
              <>
                {/* Week day headers */}
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-2">
                  {weekDays.map((day) => (
                    <div key={day} className="text-center text-[10px] sm:text-xs font-semibold text-gray-600 py-1">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar days */}
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                  {calendarDays.map((day, index) => {
                    if (day === null) {
                      return <div key={index} className="aspect-square" />;
                    }

                    const isValid = isDateValid(viewYear, viewMonth, day);
                    const isSelected = selectedYear === viewYear && 
                                     selectedMonth === viewMonth && 
                                     selectedDay === day;
                    const isToday = new Date().toDateString() === new Date(viewYear, viewMonth, day).toDateString();

                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => isValid && handleDaySelect(day)}
                        disabled={!isValid}
                        className={`
                          aspect-square flex items-center justify-center text-xs sm:text-sm rounded transition-colors min-h-[36px] sm:min-h-0
                          ${isSelected 
                            ? 'bg-[#CD8973] text-white font-semibold' 
                            : isValid
                            ? 'active:bg-gray-100 hover:bg-gray-100 text-gray-700'
                            : 'text-gray-300 cursor-not-allowed'
                          }
                          ${isToday && !isSelected ? 'ring-1 sm:ring-2 ring-[#CD8973] ring-offset-0 sm:ring-offset-1' : ''}
                        `}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default DatePicker;

