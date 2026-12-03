import React from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  UserCheck,
  Mic,
  ShieldCheck,
  Compass,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  ExternalLink
} from 'lucide-react';
import { CoachEvaluation } from '../../types/database';

interface ReadinessReportProps {
  evaluation: CoachEvaluation;
  targetRole: string;
  username: string;
  totalProfileScore: number;
  onReset: () => void;
}

const PILLAR_META = [
  { key: 'intelligence', label: 'Intelligence & Decisions', icon: Brain },
  { key: 'professionalism', label: 'Professionalism & Poise', icon: UserCheck },
  { key: 'communication', label: 'Communication Clarity', icon: Mic },
  { key: 'confidence', label: 'Confidence & Advocacy', icon: ShieldCheck },
  { key: 'behavior', label: 'Behavior & Ownership', icon: Compass }
] as const;

export const ReadinessReport: React.FC<ReadinessReportProps> = ({
  evaluation,
  targetRole,
  username,
  totalProfileScore,
  onReset
}) => {
  return (
    <div className="space-y-5">
      {/* Header Summary Card */}
      <div className="bg-white border border-border rounded-xl p-6 shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
          <div>
            <span className="text-[11px] font-semibold text-brand uppercase tracking-wider">
              5-Pillar Readiness Evaluation • {targetRole}
            </span>
            <h2 className="text-xl font-bold text-text-primary tracking-tight mt-0.5">
              Personal Coaching &amp; Grooming Report
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[11px] text-text-secondary font-medium">Session Score</p>
              <p className="text-2xl font-bold text-brand">
                {evaluation.overall_score} <span className="text-xs font-normal text-text-muted">/ 45</span>
              </p>
            </div>
            <div className="h-10 w-px bg-border-subtle" />
            <div className="text-right">
              <p className="text-[11px] text-text-secondary font-medium">Total Caliber Score</p>
              <p className="text-2xl font-bold text-text-primary">
                {totalProfileScore} <span className="text-xs font-normal text-text-muted">/ 100</span>
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-text-primary leading-relaxed bg-[#F9F9F8] p-4 rounded-lg border border-border-subtle">
          {evaluation.executive_summary}
        </p>

        {/* 5 Pillar Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {PILLAR_META.map(({ key, label, icon: Icon }) => {
            const val = evaluation.pillar_scores[key];
            const pct = Math.round((val / 9) * 100);
            return (
              <div key={key} className="border border-border rounded-lg p-3 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <Icon className="w-4 h-4 text-brand" />
                  <span className="text-xs font-bold text-text-primary">
                    {val}<span className="text-text-muted font-normal">/9</span>
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-text-primary leading-tight">{label}</p>
                <div className="w-full h-1.5 bg-[#EAE8E4] rounded-full overflow-hidden">
                  <div className="h-full bg-brand rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Authentic Strengths & Self-Grooming Plan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-border rounded-xl p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-text-primary pb-2 border-b border-border-subtle">
            What Stood Out Naturally
          </h3>
          <ul className="space-y-2.5 text-xs text-text-primary">
            {evaluation.authentic_strengths.map((item, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-border rounded-xl p-5 shadow-card space-y-3">
          <h3 className="text-sm font-semibold text-text-primary pb-2 border-b border-border-subtle">
            Personal Self-Grooming Action Plan
          </h3>
          <ul className="space-y-2.5 text-xs text-text-primary">
            {evaluation.grooming_action_plan.map((item, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <ArrowRight className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Question-by-Question Sharpening Notes */}
      {evaluation.question_notes && evaluation.question_notes.length > 0 && (
        <div className="bg-white border border-border rounded-xl p-5 shadow-card space-y-4">
          <h3 className="text-sm font-semibold text-text-primary pb-2 border-b border-border-subtle">
            Question-by-Question Coaching Notes
          </h3>
          <div className="space-y-4">
            {evaluation.question_notes.map((note, idx) => (
              <div key={idx} className="border border-border rounded-lg p-4 bg-[#F9F9F8] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-brand uppercase tracking-wider">
                    Q{idx + 1} • {note.pillar}
                  </span>
                </div>
                <p className="text-xs font-semibold text-text-primary">{note.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                  <div className="bg-white p-3 rounded border border-border-subtle">
                    <p className="text-[11px] font-semibold text-emerald-700 mb-1">What Worked</p>
                    <p className="text-text-secondary leading-relaxed">{note.whatWorked}</p>
                  </div>
                  <div className="bg-white p-3 rounded border border-border-subtle">
                    <p className="text-[11px] font-semibold text-brand mb-1">How to Sharpen Your Voice</p>
                    <p className="text-text-secondary leading-relaxed">{note.howToSharpen}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-text-primary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Start New Coaching Session
        </button>

        <Link
          to={`/u/${username}`}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-full transition-colors shadow-sm"
        >
          <span>View Updated Readiness Dossier</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
