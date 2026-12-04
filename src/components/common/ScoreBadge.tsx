import React, { useState } from 'react';
import { ShieldCheck, ChevronDown, CheckCircle2, Circle } from 'lucide-react';
import { calculateProfileScore } from '../../lib/scoreCalculator';
import { Profile } from '../../types/database';

interface ScoreBadgeProps {
  profile: Partial<Profile>;
  endorsementCount?: number;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export const ScoreBadge: React.FC<ScoreBadgeProps> = ({
  profile,
  endorsementCount,
  size = 'md',
  showDetails = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const breakdown = calculateProfileScore(profile, undefined, endorsementCount);

  const badgeSizeClass = {
    sm: 'text-xs px-3 py-1.5 min-h-[36px]',
    md: 'text-xs px-3.5 py-2 min-h-[44px] font-medium',
    lg: 'text-sm px-4 py-2.5 min-h-[44px] font-semibold',
  }[size];

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={showDetails ? isOpen : undefined}
        className={`inline-flex items-center gap-2 rounded-control border border-border bg-white text-ink hover:bg-paper transition-colors duration-150 ${badgeSizeClass}`}
        title="Readiness Score Breakdown"
      >
        <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
        <span>
          Readiness Score:{' '}
          <strong className="font-serif text-base font-semibold text-ink">
            {breakdown.total}
          </strong>
          <span className="text-ink-muted text-[11px] font-normal"> / 100</span>
        </span>
        {showDetails && (
          <ChevronDown
            className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        )}
      </button>

      {/* Expanded Breakdown Popover */}
      {showDetails && isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-border rounded-card shadow-popover p-5 z-50">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div>
              <h4 className="text-sm font-semibold text-ink">Readiness Breakdown</h4>
              <p className="text-xs text-ink-muted">Dossier, coaching &amp; peer validation</p>
            </div>
            <span className="font-serif text-xl font-semibold text-brand">
              {breakdown.total}
              <span className="font-sans text-xs font-normal text-ink-muted"> / 100</span>
            </span>
          </div>

          <div className="w-full bg-border-subtle h-2 rounded-full my-3.5 overflow-hidden">
            <div
              className="h-full bg-amber-warm rounded-full transition-all duration-300"
              style={{ width: `${breakdown.total}%` }}
            />
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasBasicInfo ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                Identity &amp; Career Focus
              </span>
              <span className="font-medium text-pillar-intelligence">{breakdown.basicInfo} / 8 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasSkills ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                Core Capabilities (3+ skills)
              </span>
              <span className="font-medium text-pillar-professionalism">{breakdown.skills} / 7 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasExperience ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                Applied Work &amp; Ownership
              </span>
              <span className="font-medium text-pillar-communication">{breakdown.experience} / 8 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasProjects ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                Real-World Proof &amp; Projects
              </span>
              <span className="font-medium text-pillar-confidence">{breakdown.projects} / 7 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasVideo ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                60s Authentic Video Intro
              </span>
              <span className="font-medium text-pillar-behavior">{breakdown.introVideo} / 15 pts</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasInterview ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                5-Pillar Coach Evaluation
              </span>
              <span className="font-semibold text-brand">{breakdown.interviewScore} / 45 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-ink">
                {breakdown.itemsCompleted.hasEndorsements ? (
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-dark shrink-0" />
                )}
                Merit-Gated Endorsements
              </span>
              <span className="font-medium text-ink-muted">{breakdown.endorsements} / 10 pts</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
