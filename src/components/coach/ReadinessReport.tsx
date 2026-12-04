import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  UserCheck,
  Mic,
  ShieldCheck,
  Compass,
  CheckCircle2,
  Circle,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles
} from 'lucide-react';
import { CoachEvaluation } from '../../types/database';
import { Card, Button, Chip } from '../ui';
import { PillarRing } from '../common/PillarRing';

interface ReadinessReportProps {
  evaluation: CoachEvaluation;
  targetRole: string;
  username: string;
  totalProfileScore: number;
  onReset: () => void;
}

const PILLAR_META = [
  {
    key: 'intelligence',
    label: 'Intelligence',
    subtitle: 'Decisions & judgment',
    icon: Brain,
    textClass: 'text-pillar-intelligence',
    bgClass: 'bg-pillar-intelligenceBg',
    barClass: 'bg-pillar-intelligence'
  },
  {
    key: 'professionalism',
    label: 'Professionalism',
    subtitle: 'Poise & preparation',
    icon: UserCheck,
    textClass: 'text-pillar-professionalism',
    bgClass: 'bg-pillar-professionalismBg',
    barClass: 'bg-pillar-professionalism'
  },
  {
    key: 'communication',
    label: 'Communication',
    subtitle: 'Clarity & structure',
    icon: Mic,
    textClass: 'text-pillar-communication',
    bgClass: 'bg-pillar-communicationBg',
    barClass: 'bg-pillar-communication'
  },
  {
    key: 'confidence',
    label: 'Confidence',
    subtitle: 'Calm self-advocacy',
    icon: ShieldCheck,
    textClass: 'text-pillar-confidence',
    bgClass: 'bg-pillar-confidenceBg',
    barClass: 'bg-pillar-confidence'
  },
  {
    key: 'behavior',
    label: 'Behavior',
    subtitle: 'Ownership & ethics',
    icon: Compass,
    textClass: 'text-pillar-behavior',
    bgClass: 'bg-pillar-behaviorBg',
    barClass: 'bg-pillar-behavior'
  }
] as const;

export const ReadinessReport: React.FC<ReadinessReportProps> = ({
  evaluation,
  targetRole,
  username,
  totalProfileScore,
  onReset
}) => {
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>({});
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0);

  const toggleAction = (idx: number) => {
    setCheckedActions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = Object.values(checkedActions).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* PillarRing Hero & 5-Pillar Score Summary */}
      <Card padding="lg" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center pb-6 border-b border-border-subtle">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1.5">
              <Chip variant="indigo" size="sm">
                <Sparkles className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                5-Pillar Readiness Evaluation • {targetRole}
              </Chip>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink tracking-tight pt-1">
                Personal Coaching &amp; Grooming Report
              </h2>
            </div>

            <div className="p-4 sm:p-5 rounded-control bg-paper border border-border-subtle">
              <p className="text-sm sm:text-base text-ink leading-relaxed">
                {evaluation.executive_summary}
              </p>
            </div>

            {/* Session /45 & Updated Caliber Score /100 */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-1">
              <div className="p-4 rounded-control border border-border bg-white">
                <p className="text-label uppercase tracking-wider font-semibold text-ink-muted">
                  Session Score
                </p>
                <p className="font-serif text-3xl font-semibold text-brand mt-1">
                  {evaluation.overall_score}{' '}
                  <span className="font-sans text-sm font-normal text-ink-muted">/ 45</span>
                </p>
              </div>

              <div className="p-4 rounded-control border border-border bg-white">
                <p className="text-label uppercase tracking-wider font-semibold text-ink-muted">
                  Updated Readiness Score
                </p>
                <p className="font-serif text-3xl font-semibold text-ink mt-1">
                  {totalProfileScore}{' '}
                  <span className="font-sans text-sm font-normal text-ink-muted">/ 100</span>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 sm:p-5 rounded-card bg-paper border border-border-subtle">
            <PillarRing
              scores={evaluation.pillar_scores}
              centerScore={totalProfileScore}
              centerLabel="Score / 100"
              size="lg"
              showLabels
            />
          </div>
        </div>

        {/* Five Pillar Score Bars (0–9 each) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-label uppercase tracking-wider font-semibold text-ink-muted">
              Five Pillar Breakdown (0–9 each)
            </p>
            <span className="text-xs font-medium text-ink-muted">
              Total: {evaluation.overall_score} / 45
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {PILLAR_META.map(({ key, label, subtitle, icon: Icon, textClass, bgClass, barClass }) => {
              const val = evaluation.pillar_scores[key];
              const pct = Math.round((val / 9) * 100);
              return (
                <div
                  key={key}
                  className="border border-border rounded-control p-3.5 bg-white space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-8 h-8 rounded-control ${bgClass} ${textClass} flex items-center justify-center`}>
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-serif text-lg font-semibold text-ink">
                      {val}
                      <span className="font-sans text-xs font-normal text-ink-muted">/9</span>
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink leading-tight">{label}</p>
                    <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
                  </div>
                  <div
                    className="w-full h-1.5 bg-border-subtle rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={val}
                    aria-valuemin={0}
                    aria-valuemax={9}
                    aria-label={`${label} score ${val} out of 9`}
                  >
                    <div
                      className={`h-full ${barClass} rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Authentic Strengths & Interactive Self-Grooming Action Plan Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="md" className="space-y-4">
          <div className="pb-3 border-b border-border-subtle">
            <h3 className="text-lg font-semibold text-ink">What Stood Out Naturally</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Authentic strengths already working in your favor.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-ink">
            {evaluation.authentic_strengths.map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-status-good shrink-0 mt-1" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="pb-3 border-b border-border-subtle flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-ink">Self-Grooming Action Plan</h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Check off each habit as you practice before your next session.
              </p>
            </div>
            <Chip variant={completedCount === evaluation.grooming_action_plan.length ? 'good' : 'amber'} size="sm">
              {completedCount}/{evaluation.grooming_action_plan.length} done
            </Chip>
          </div>

          <ul className="space-y-2">
            {evaluation.grooming_action_plan.map((item, i) => {
              const checked = Boolean(checkedActions[i]);
              return (
                <li key={i}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleAction(i)}
                    className={`w-full min-h-[44px] p-3 rounded-control border text-left text-sm flex items-start gap-2.5 transition-colors ${
                      checked
                        ? 'bg-status-goodBg/60 border-status-good/30 text-ink-muted'
                        : 'bg-paper border-border-subtle hover:border-brand/40 text-ink'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-status-good shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span className={`leading-relaxed ${checked ? 'line-through' : ''}`}>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Question-by-Question Notes in Expandable Rows */}
      {evaluation.question_notes && evaluation.question_notes.length > 0 && (
        <Card padding="md" className="space-y-4">
          <div className="pb-3 border-b border-border-subtle">
            <h3 className="text-lg font-semibold text-ink">Question-by-Question Coaching Notes</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Select a question to inspect what landed well and how to sharpen your voice.
            </p>
          </div>

          <div className="space-y-3">
            {evaluation.question_notes.map((note, idx) => {
              const isExpanded = expandedQuestion === idx;
              return (
                <div
                  key={idx}
                  className={`border rounded-control overflow-hidden transition-colors ${
                    isExpanded ? 'border-brand/40 bg-paper/70' : 'border-border bg-white'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedQuestion(isExpanded ? null : idx)}
                    className="w-full min-h-[56px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-paper transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
                      <Chip variant="indigo" size="sm" className="w-fit shrink-0">
                        Q{idx + 1} • {note.pillar}
                      </Chip>
                      <span className="text-sm font-medium text-ink leading-snug">
                        {note.question}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-border-subtle grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white p-3.5 rounded-control border border-border-subtle space-y-1">
                        <p className="text-xs font-semibold text-status-good flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          What Worked
                        </p>
                        <p className="text-sm text-ink-muted leading-relaxed">{note.whatWorked}</p>
                      </div>
                      <div className="bg-white p-3.5 rounded-control border border-border-subtle space-y-1">
                        <p className="text-xs font-semibold text-brand flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          How to Sharpen Your Voice
                        </p>
                        <p className="text-sm text-ink-muted leading-relaxed">{note.howToSharpen}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Next Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onReset}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Start New Coaching Session
        </Button>

        <Link to={`/u/${username}`}>
          <Button type="button" variant="primary">
            <span>View Updated Readiness Dossier</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </div>
  );
};
