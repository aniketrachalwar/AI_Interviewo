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
  showDetails = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const breakdown = calculateProfileScore(profile, undefined, endorsementCount);

  const badgeSizeClass = {
    sm: 'text-xs px-2.5 py-1',
    md: 'text-xs px-3 py-1.5 font-medium',
    lg: 'text-sm px-4 py-2 font-semibold'
  }[size];

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center gap-2 rounded-full border border-border bg-white text-text-primary hover:bg-[#F3F6F8] transition-colors ${badgeSizeClass}`}
        title="Caliber Readiness Breakdown"
      >
        <ShieldCheck className="w-4 h-4 text-brand" />
        <span>
          Caliber Score: <strong className="text-brand font-semibold">{breakdown.total}</strong>
          <span className="text-text-muted text-[11px] font-normal"> / 100</span>
        </span>
        {showDetails && <ChevronDown className={`w-3.5 h-3.5 text-text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />}
      </button>

      {/* Expanded Breakdown Popover */}
      {showDetails && isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-border rounded-lg shadow-popover p-4 z-50">
          <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
            <div>
              <h4 className="text-xs font-semibold text-text-primary">Caliber Readiness Breakdown</h4>
              <p className="text-[11px] text-text-secondary">Dossier, AI evaluation &amp; merit validation</p>
            </div>
            <span className="text-sm font-bold text-brand">{breakdown.total} / 100</span>
          </div>

          <div className="w-full bg-[#EAE8E4] h-2 rounded-full my-3 overflow-hidden">
            <div
              className="h-full bg-brand rounded-full transition-all duration-300"
              style={{ width: `${breakdown.total}%` }}
            />
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasBasicInfo ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                Identity &amp; Career Focus
              </span>
              <span className="font-medium text-text-secondary">{breakdown.basicInfo} / 8 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasSkills ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                Core Capabilities (3+ skills)
              </span>
              <span className="font-medium text-text-secondary">{breakdown.skills} / 7 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasExperience ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                Applied Work &amp; Responsibility
              </span>
              <span className="font-medium text-text-secondary">{breakdown.experience} / 8 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasProjects ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                Real-World Proof &amp; Projects
              </span>
              <span className="font-medium text-text-secondary">{breakdown.projects} / 7 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasVideo ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                60s Authentic Video Intro
              </span>
              <span className="font-medium text-text-secondary">{breakdown.introVideo} / 15 pts</span>
            </div>

            <div className="flex items-center justify-between pt-1.5 border-t border-border-subtle">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasInterview ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                5-Pillar AI Coach Evaluation
              </span>
              <span className="font-medium text-text-secondary">{breakdown.interviewScore} / 45 pts</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-text-primary">
                {breakdown.itemsCompleted.hasEndorsements ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-text-muted" />
                )}
                Merit-Gated Endorsements
              </span>
              <span className="font-medium text-text-secondary">{breakdown.endorsements} / 10 pts</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
