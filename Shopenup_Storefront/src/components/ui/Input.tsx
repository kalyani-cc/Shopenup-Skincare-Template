import React from 'react';

interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'date';
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  name?: string;
  id?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  min?: string;
  max?: string;
}

const Input: React.FC<InputProps> = ({
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  onFocus,
  name,
  id,
  label,
  error,
  disabled = false,
  required = false,
  className = '',
  fullWidth = false,
  size = 'md',
  min,
  max,
}) => {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const paddingClasses = {
    sm: 'px-3',
    md: 'px-4',
    lg: 'px-6',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };
  
  const widthClass = fullWidth ? 'w-full' : '';
  const errorClass = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-200 focus:border-black focus:ring-black';
  const disabledClass = disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : '';
  
  const inputClasses = `block ${widthClass} ${sizeClasses[size]} border rounded-lg transition-colors focus:outline-none focus:ring-1 focus:ring-offset-1 text-black placeholder-gray-400 ${errorClass} ${disabledClass} ${className}`;
  
  // For date inputs, we need special handling to show placeholder
  const isDateInput = type === 'date';
  const isEmpty = !value || value === '';
  const showPlaceholderOverlay = isDateInput && isEmpty && placeholder;

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <label htmlFor={id || name} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-black ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          type={type}
          id={id || name}
          name={name}
          {...(value !== undefined ? { value: value || '' } : { defaultValue: '' })}
          onChange={onChange}
          onBlur={onBlur}
          onFocus={onFocus}
          placeholder={!isDateInput ? placeholder : undefined}
          disabled={disabled}
          required={required}
          className={`${inputClasses} ${isDateInput && isEmpty ? 'date-input-empty' : ''}`}
          style={{ 
            color: isEmpty && isDateInput ? 'transparent' : '#000000',
            ...(isDateInput && isEmpty ? {
              WebkitTextFillColor: 'transparent',
            } : {})
          }}
          data-empty={isDateInput && isEmpty ? 'true' : undefined}
          min={min}
          max={max}
        />
        {showPlaceholderOverlay && (
          <div 
            className={`absolute left-0 top-0 pointer-events-none flex items-center h-full text-gray-400 ${paddingClasses[size]} ${textSizeClasses[size]}`}
          >
            {placeholder}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default Input;
