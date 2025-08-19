/**
 * DatePicker Component
 * Custom date picker for flight date input with validation
 */

import React from 'react';

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  label?: string;
  id?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  label,
  id,
  required = false,
  error,
  disabled = false,
  placeholder = "Select flight date"
}) => {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value;
    if (dateValue) {
      const date = new Date(dateValue);
      // Ensure the date is valid
      if (!isNaN(date.getTime())) {
        onChange(date);
      }
    } else {
      onChange(null);
    }
  };

  // Format date for input value (YYYY-MM-DD)
  const formatDateForInput = (date: Date | null): string => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Get max date (today)
  const maxDate = formatDateForInput(new Date());

  const inputId = id || 'date-picker';

  return (
    <div className="relative">
      {label && (
        <label 
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <input
        id={inputId}
        type="date"
        value={formatDateForInput(value)}
        onChange={handleDateChange}
        max={maxDate}
        disabled={disabled}
        required={required}
        className={`
          w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-navy focus:border-transparent
          ${error ? 'border-red-500' : 'border-gray-300'}
          ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}
        `}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${inputId}-error` : undefined}
      />

      {error && (
        <p className="mt-1 text-sm text-red-600" role="alert" id={`${inputId}-error`} aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
};