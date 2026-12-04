import React, { useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
  leadingText?: string;
  trailingElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  leadingIcon,
  leadingText,
  trailingElement,
  id,
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leadingIcon && (
          <span className="absolute left-3.5 text-ink-muted pointer-events-none flex items-center">
            {leadingIcon}
          </span>
        )}
        {leadingText && (
          <span className="absolute left-3.5 text-sm font-mono text-ink-muted pointer-events-none">
            {leadingText}
          </span>
        )}

        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={`w-full min-h-[44px] py-2.5 text-sm bg-white text-ink placeholder:text-ink-muted/65 border rounded-control transition-colors focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-paper disabled:text-ink-muted ${
            error ? 'border-status-error focus:border-status-error' : 'border-border focus:border-brand'
          } ${leadingIcon ? 'pl-10' : leadingText ? 'pl-10' : 'px-3.5'} ${
            trailingElement ? 'pr-11' : 'pr-3.5'
          } ${className}`}
          {...props}
        />

        {trailingElement && (
          <div className="absolute right-2 flex items-center">{trailingElement}</div>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} className="text-xs font-medium text-status-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${inputId}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
};
