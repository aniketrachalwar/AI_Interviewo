import React from 'react';

export interface ChipProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'indigo' | 'amber' | 'good' | 'error' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
}

export const Chip: React.FC<ChipProps> = ({
  children,
  variant = 'neutral',
  size = 'sm',
  className = '',
}) => {
  const variants: Record<NonNullable<ChipProps['variant']>, string> = {
    neutral: 'bg-paper text-ink border border-border',
    indigo: 'bg-brand-light text-brand border border-brand/20',
    amber: 'bg-amber-soft text-[#9A630D] border border-amber-warm/40',
    good: 'bg-status-goodBg text-status-good border border-status-good/25',
    error: 'bg-status-errorBg text-status-error border border-status-error/25',
    outline: 'bg-white text-ink-muted border border-border',
  };

  const sizes = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-3.5 py-1.5 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium leading-none ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};
