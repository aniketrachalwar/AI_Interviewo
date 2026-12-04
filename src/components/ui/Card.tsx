import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverLift?: boolean;
  tone?: 'white' | 'paper' | 'dark';
}

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  hoverLift = false,
  tone = 'white',
  className = '',
  children,
  ...props
}) => {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const tones = {
    white: 'bg-white border border-border text-ink',
    paper: 'bg-paper border border-border text-ink',
    dark: 'bg-ink border border-ink text-white',
  };

  return (
    <div
      className={`rounded-card shadow-soft ${tones[tone]} ${paddings[padding]} ${
        hoverLift ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-border-dark' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
