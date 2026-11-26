'use client';

import { SelectHTMLAttributes, forwardRef, useId } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', label, error, helperText, options, id, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : `select-${generatedId}`);
    const messageId = `${selectId}-message`;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-gray-700 mb-1">
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helperText ? [ariaDescribedBy, messageId].filter(Boolean).join(' ') : ariaDescribedBy}
          className={`
            w-full px-4 py-2 border rounded-lg transition-colors duration-200
            focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
            ${error ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'}
            ${props.disabled ? 'bg-gray-100 cursor-not-allowed' : ''}
            ${className}
          `}
          {...props}
        >
          <option value="">Pilih...</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <p id={messageId} role="alert" aria-live="polite" className="mt-1 text-sm text-red-700">{error}</p>}
        {helperText && !error && <p id={messageId} className="mt-1 text-sm text-gray-600">{helperText}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
