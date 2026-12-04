import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
}) => {
  return (
    <div className={`${align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} space-y-3 ${className}`}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
          {eyebrow}
        </p>
      )}
      <h2 className="font-serif text-3xl sm:text-[32px] font-semibold text-ink tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-base text-ink-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
