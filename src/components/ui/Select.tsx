import React, { useId } from 'react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  hint,
  error,
  id,
  className = '',
  children,
  ...props
}) => {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}

      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        className={`w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white text-ink border rounded-control transition-colors focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-paper disabled:text-ink-muted ${
          error ? 'border-status-error focus:border-status-error' : 'border-border focus:border-brand'
        } ${className}`}
        {...props}
      >
        {children}
      </select>

      {error && (
        <p className="text-xs font-medium text-status-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && <p className="text-xs text-ink-muted">{hint}</p>}
    </div>
  );
};
