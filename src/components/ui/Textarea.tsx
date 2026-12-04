import React, { useId } from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}

      <textarea
        id={textareaId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${textareaId}-error` : hint ? `${textareaId}-hint` : undefined}
        className={`w-full p-3.5 text-sm bg-white text-ink placeholder:text-ink-muted/65 border rounded-control leading-relaxed transition-colors focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-paper disabled:text-ink-muted ${
          error ? 'border-status-error focus:border-status-error' : 'border-border focus:border-brand'
        } ${className}`}
        {...props}
      />

      {error && (
        <p id={`${textareaId}-error`} className="text-xs font-medium text-status-error" role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${textareaId}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
};
