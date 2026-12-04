import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface AuthBrandPanelProps {
  heading: string;
  description: string;
}

const PILLAR_LIST = [
  { name: 'Intelligence', color: '#3A3FD1' },
  { name: 'Professionalism', color: '#0F766E' },
  { name: 'Communication', color: '#D97706' },
  { name: 'Confidence', color: '#BE123C' },
  { name: 'Behavior', color: '#1F8A5B' },
];

export const AuthBrandPanel: React.FC<AuthBrandPanelProps> = ({
  heading,
  description,
}) => {
  return (
    <div className="bg-ink text-white rounded-card p-8 lg:p-10 flex flex-col justify-between space-y-8 border border-ink shadow-soft">
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-brand flex items-center justify-center text-white font-serif font-semibold text-sm">
            AI
          </div>
          <span className="font-serif text-xl font-semibold tracking-tight">AI Interviewo</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight tracking-tight">
          {heading}
        </h2>

        <p className="text-sm text-white/75 leading-relaxed max-w-md">
          {description}
        </p>
      </div>

      {/* Geometric Five-Pillar Emblem (no fabricated numeric scores) */}
      <div className="py-4 flex flex-col items-center justify-center bg-white/5 rounded-card border border-white/10 p-6 space-y-4">
        <svg
          width="176"
          height="164"
          viewBox="0 0 176 164"
          aria-hidden="true"
          className="overflow-visible"
        >
          <polygon
            points="88,16 154,64 129,142 47,142 22,64"
            fill="#3A3FD1"
            fillOpacity="0.18"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.5"
          />
          <polygon
            points="88,36 135,70 117,126 59,126 41,70"
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
          <circle cx="88" cy="16" r="5" fill="#3A3FD1" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="154" cy="64" r="5" fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="129" cy="142" r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="47" cy="142" r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="22" cy="64" r="5" fill="#1F8A5B" stroke="#FFFFFF" strokeWidth="1.5" />

          <circle cx="88" cy="84" r="24" fill="#14172B" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <text
            x="88"
            y="90"
            textAnchor="middle"
            style={{ fontFamily: 'Fraunces, Georgia, serif' }}
            className="fill-white text-lg font-semibold"
          >
            AI
          </text>
        </svg>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {PILLAR_LIST.map((p) => (
            <span
              key={p.name}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-medium text-white/90"
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: p.color }}
              />
              {p.name}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2.5 text-xs text-white/70 pt-2 border-t border-white/10">
        <ShieldCheck className="w-4 h-4 text-amber-warm shrink-0 mt-0.5" />
        <span>
          No social feeds, no follower counts, and no canned scripts—just steady practice in your own voice.
        </span>
      </div>
    </div>
  );
};
