import React from 'react';

export interface ScoreRingProps {
  score: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({
  score,
  max = 100,
  size = 'md',
  label,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(max, Math.round(score || 0)));
  const pct = max > 0 ? clamped / max : 0;

  const dimensions = {
    sm: { box: 56, stroke: 4.5, textClass: 'text-lg', subClass: 'text-[9px]' },
    md: { box: 84, stroke: 6, textClass: 'text-2xl', subClass: 'text-[10px]' },
    lg: { box: 112, stroke: 7, textClass: 'text-3xl', subClass: 'text-xs' },
  }[size];

  const radius = (dimensions.box - dimensions.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);
  const cx = dimensions.box / 2;
  const cy = dimensions.box / 2;

  return (
    <div className={`inline-flex flex-col items-center gap-1 ${className}`}>
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: dimensions.box, height: dimensions.box }}
        role="img"
        aria-label={`Readiness Score ${clamped} out of ${max}`}
      >
        <svg
          width={dimensions.box}
          height={dimensions.box}
          viewBox={`0 0 ${dimensions.box} ${dimensions.box}`}
          className="-rotate-90"
        >
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="#FFFFFF"
            stroke="#EFECE5"
            strokeWidth={dimensions.stroke}
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={clamped >= 70 ? '#3A3FD1' : '#F2A93B'}
            strokeWidth={dimensions.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className={`font-serif font-semibold text-ink ${dimensions.textClass}`}>
            {clamped}
          </span>
          {size !== 'sm' && (
            <span className={`text-ink-muted font-medium mt-0.5 ${dimensions.subClass}`}>
              / {max}
            </span>
          )}
        </div>
      </div>

      {label && (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
          {label}
        </span>
      )}
    </div>
  );
};
