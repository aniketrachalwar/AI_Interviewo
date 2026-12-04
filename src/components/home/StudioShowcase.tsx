import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Mic,
  Video,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { SAMPLE_PROFILE } from '../../lib/mockData';
import { getAvatarUrl } from '../../lib/avatarHelper';
import { Button, Chip } from '../ui';
import { ScoreRing } from '../common/ScoreRing';

type ShowcaseTab = 'coach' | 'presence' | 'dossier';

const WAVE_BARS = [
  { height: 28, delay: '0ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 42, delay: '120ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 58, delay: '240ms', tone: 'from-brand to-pillar-communication' },
  { height: 46, delay: '90ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 74, delay: '310ms', tone: 'from-brand to-amber-warm' },
  { height: 92, delay: '160ms', tone: 'from-brand to-amber-warm' },
  { height: 64, delay: '40ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 86, delay: '220ms', tone: 'from-brand to-pillar-communication' },
  { height: 54, delay: '360ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 68, delay: '140ms', tone: 'from-brand to-amber-warm' },
  { height: 48, delay: '280ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 76, delay: '80ms', tone: 'from-brand to-pillar-communication' },
  { height: 52, delay: '200ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 38, delay: '320ms', tone: 'from-brand to-pillar-professionalism' },
  { height: 60, delay: '110ms', tone: 'from-brand to-amber-warm' },
  { height: 34, delay: '250ms', tone: 'from-brand to-pillar-professionalism' }
];

const FOCUS_PREVIEWS: Record<
  string,
  { label: string; prompt: string; clarity: string; pacing: string; composure: string }
> = {
  balanced: {
    label: 'Balanced Coaching',
    prompt: 'Tell me about a trade-off you defended when timelines got tight.',
    clarity: 'Crisp',
    pacing: '132 wpm',
    composure: 'Steady'
  },
  confidence: {
    label: 'Confidence',
    prompt: 'If a senior stakeholder questioned your approach, how would you respond?',
    clarity: 'Direct',
    pacing: '124 wpm',
    composure: 'Grounded'
  },
  communication: {
    label: 'Clarity',
    prompt: 'Explain the hardest system bug you solved in plain English in 45 seconds.',
    clarity: 'Structured',
    pacing: '136 wpm',
    composure: 'Calm'
  },
  decisions: {
    label: 'Judgment',
    prompt: 'What signal told you it was time to change direction on that project?',
    clarity: 'Focused',
    pacing: '128 wpm',
    composure: 'Measured'
  }
};

export const StudioShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('coach');
  const [activeFocus, setActiveFocus] = useState<string>('balanced');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(18);

  const avatar = getAvatarUrl(SAMPLE_PROFILE.avatar_url, SAMPLE_PROFILE.full_name);
  const focusData = FOCUS_PREVIEWS[activeFocus];

  useEffect(() => {
    if (!isPlaying || activeTab !== 'coach') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => (prev >= 60 ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeTab]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleAudio = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (next) {
        const utter = new SpeechSynthesisUtterance(focusData.prompt);
        utter.rate = 0.96;
        window.speechSynthesis.speak(utter);
      }
    }
  };

  const formatTime = (sec: number) => `00:${sec.toString().padStart(2, '0')}`;

  return (
    <div className="space-y-16 lg:space-y-24">
      {/* Interactive Atmospheric Studio Stage */}
      <div className="relative rounded-[28px] border border-border bg-white/85 shadow-soft overflow-hidden p-4 sm:p-6 lg:p-8">
        {/* Soft Animated Gradient Orbs (Atmospheric Background) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-orb-slow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(58,63,209,0.28),rgba(15,118,110,0.20)_45%,rgba(242,169,59,0.22)_78%,transparent_100%)] blur-3xl opacity-80" />
          <div className="animate-orb-reverse absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(58,63,209,0.16),transparent_70%)] blur-2xl" />
          <div className="animate-orb-slow absolute -left-24 bottom-0 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(242,169,59,0.16),transparent_70%)] blur-2xl" />
        </div>

        {/* Top Bar: Mode Switcher + Status Chip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="AI Interviewo Studio previews"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-white/90 border border-border shadow-sm backdrop-blur"
          >
            {[
              { id: 'coach' as ShowcaseTab, label: 'AI Voice Coach', icon: Mic },
              { id: 'presence' as ShowcaseTab, label: '60s Video Presence', icon: Video },
              { id: 'dossier' as ShowcaseTab, label: 'Readiness Dossier', icon: FileCheck2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all ${
                    selected
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-ink-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 border border-border text-xs font-medium text-ink shadow-sm backdrop-blur">
            <span className="w-2 h-2 rounded-full bg-status-good animate-pulse motion-reduce:animate-none" />
            <span>
              {activeTab === 'coach'
                ? 'Live Voice Practice'
                : activeTab === 'presence'
                ? 'On-Device Camera Guide'
                : 'Verified Merit Profile'}
            </span>
          </div>
        </div>

        {/* Center Floating Interactive Canvas */}
        <div className="relative z-10 py-10 sm:py-14 flex items-center justify-center min-h-[340px]">
          {activeTab === 'coach' && (
            <div
              key={activeFocus}
              className="animate-fade-up w-full max-w-md bg-white/95 backdrop-blur border border-border rounded-card p-5 sm:p-6 shadow-popover space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    {focusData.label} • Question 01
                  </p>
                  <p className="text-sm font-semibold text-ink mt-1 leading-snug">
                    &ldquo;{focusData.prompt}&rdquo;
                  </p>
                </div>
                <Chip variant="good" size="sm" className="shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-good mr-1.5" />
                  Coach Active
                </Chip>
              </div>

              {/* Animated Voice Waveform Visualizer */}
              <div
                aria-hidden="true"
                className="h-20 px-3 flex items-end justify-between gap-1.5 rounded-control bg-paper border border-border-subtle py-3"
              >
                {WAVE_BARS.map((bar, idx) => (
                  <span
                    key={idx}
                    style={{
                      height: `${bar.height}%`,
                      animationDelay: bar.delay,
                      animationPlayState: isPlaying ? 'running' : 'paused'
                    }}
                    className={`flex-1 rounded-full bg-gradient-to-t ${bar.tone} ${
                      isPlaying ? 'animate-wave-bar' : 'opacity-45 transition-opacity'
                    }`}
                  />
                ))}
              </div>

              {/* Calm Presence Readouts (Non-technical) */}
              <div className="grid grid-cols-3 gap-3 py-2 border-y border-border-subtle">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                    Clarity
                  </p>
                  <p className="font-serif text-lg font-semibold text-ink mt-0.5">
                    {focusData.clarity}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                    Pacing
                  </p>
                  <p className="font-serif text-lg font-semibold text-ink mt-0.5">
                    {focusData.pacing}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-muted">
                    Composure
                  </p>
                  <p className="font-serif text-lg font-semibold text-status-good mt-0.5">
                    {focusData.composure}
                  </p>
                </div>
              </div>

              {/* Audio Sample Playback Controls */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setElapsedSec(0)}
                    aria-label="Restart sample preview"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-paper transition-colors"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    aria-label={isPlaying ? 'Pause coaching preview' : 'Play coaching preview'}
                    className="w-11 h-11 rounded-full bg-ink text-white hover:bg-brand flex items-center justify-center shadow-sm transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const keys = Object.keys(FOCUS_PREVIEWS);
                      const nextKey = keys[(keys.indexOf(activeFocus) + 1) % keys.length];
                      setActiveFocus(nextKey);
                    }}
                    aria-label="Next coaching prompt"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-ink-muted hover:text-ink hover:bg-paper transition-colors"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="inline-block font-mono text-xs font-medium text-ink bg-paper border border-border-subtle px-2.5 py-1 rounded-control">
                    {formatTime(elapsedSec)}
                  </span>
                  <p className="text-[10px] text-ink-muted mt-0.5 uppercase tracking-wider">
                    Target 01:00
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'presence' && (
            <div className="animate-fade-up w-full max-w-md bg-white/95 backdrop-blur border border-border rounded-card p-6 shadow-popover space-y-4 text-center">
              <div className="relative aspect-video rounded-control bg-ink overflow-hidden flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(58,63,209,0.55),rgba(15,118,110,0.35)_55%,rgba(20,23,43,0.95)_100%)]"
                />
                {/* Eye-level framing guide */}
                <div className="absolute inset-x-6 top-1/3 border-t border-dashed border-white/40 pointer-events-none" />
                <span className="absolute top-3 left-3 text-[11px] text-white/85 bg-white/10 backdrop-blur px-2.5 py-1 rounded-full">
                  Eye-level guide
                </span>
                <Link
                  to="/u/rohankulkarni"
                  aria-label="Watch Rohan Kulkarni 60-second introduction"
                  className="relative z-10 w-16 h-16 rounded-full bg-white text-ink hover:scale-105 hover:text-brand transition-all shadow-popover flex items-center justify-center"
                >
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </Link>
                <span className="absolute bottom-3 right-3 text-[11px] font-mono text-white/90 bg-ink/70 px-2 py-0.5 rounded">
                  01:00 max
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-serif text-xl font-semibold text-ink">
                  60-Second Authentic Intro
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Private on-device mirror helps you check posture, eye line, and steady pacing before recording.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'dossier' && (
            <div className="animate-fade-up w-full max-w-md bg-white/95 backdrop-blur border border-border rounded-card p-6 shadow-popover space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={avatar}
                    alt={SAMPLE_PROFILE.full_name}
                    className="w-14 h-14 rounded-full object-cover border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-semibold text-ink truncate">
                      {SAMPLE_PROFILE.full_name}
                    </h3>
                    <p className="text-xs font-mono text-brand">@{SAMPLE_PROFILE.username}</p>
                    <p className="text-xs text-ink-muted truncate">{SAMPLE_PROFILE.location}</p>
                  </div>
                </div>
                <ScoreRing score={SAMPLE_PROFILE.profile_strength_score} size="sm" />
              </div>

              <div className="p-3.5 rounded-control bg-paper border border-border-subtle space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-ink">
                  <span>Verified Readiness Proof</span>
                  <span className="text-status-good inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Merit Endorsed
                  </span>
                </div>
                <p className="text-ink-muted leading-relaxed">
                  Includes 60s intro video, documented engineering outcomes, and exportable print dossier.
                </p>
              </div>

              <Link to="/u/rohankulkarni" className="block">
                <Button variant="secondary" fullWidth size="sm">
                  Open Sample Dossier
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Bottom Floating Mode Strip (Inspired by Reference Screenshot 2) */}
        <div className="relative z-10 rounded-control sm:rounded-full bg-white/90 backdrop-blur border border-border p-2 sm:px-4 sm:py-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shadow-sm">
          <div className="flex flex-wrap items-center gap-1">
            {Object.entries(FOCUS_PREVIEWS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveTab('coach');
                  setActiveFocus(key);
                }}
                className={`min-h-[38px] px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  activeFocus === key && activeTab === 'coach'
                    ? 'text-ink font-semibold bg-paper'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Link to="/coach" className="inline-flex">
            <Button variant="primary" size="sm" className="w-full sm:w-auto !rounded-full">
              Start Practice
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Two-Column Soft Pastel Bento Feature Showcase (Inspired by Reference Screenshots 3 & 5) */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
            Inside Every Session
          </p>
          <h2 className="font-serif text-3xl sm:text-[40px] sm:leading-[48px] font-semibold text-ink tracking-tight">
            Two quiet tools, one honest readiness signal
          </h2>
          <p className="text-base text-ink-muted leading-[26px]">
            Practice defending real decisions aloud, then turn every coaching insight into clear self-grooming habits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Bento Card: Dynamic Follow-Up Dialogue */}
          <div className="group rounded-card border border-border bg-gradient-to-br from-pillar-intelligenceBg/80 via-white to-paper p-6 sm:p-8 flex flex-col justify-between gap-8 shadow-soft transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
            <div className="relative rounded-control bg-white/85 backdrop-blur border border-border-subtle p-5 shadow-soft space-y-3 overflow-hidden">
              <div
                aria-hidden="true"
                className="animate-orb-slow pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-56 h-40 rounded-full bg-[radial-gradient(circle,rgba(58,63,209,0.22),rgba(242,169,59,0.16),transparent_70%)] blur-2xl"
              />
              <div className="relative flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="bg-paper border border-border-subtle rounded-2xl rounded-tl-sm px-4 py-2.5 text-xs sm:text-sm text-ink shadow-sm">
                  You mentioned rebuilding the settlement queue. Which trade-off felt hardest?
                </div>
              </div>

              <div className="relative flex items-start justify-end gap-2.5 pt-1">
                <div className="bg-ink text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-xs sm:text-sm shadow-sm max-w-[85%]">
                  Giving up quick fixes for audit logs — it took two extra days, and stopped silent drops.
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-semibold text-ink">
                Dynamic Follow-Up Probes
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                The coach listens to your answer and asks one thoughtful follow-up — helping you stay composed when pressed on details.
              </p>
            </div>
          </div>

          {/* Right Bento Card: Self-Grooming & Notes */}
          <div className="group rounded-card border border-border bg-gradient-to-br from-pillar-professionalismBg/80 via-paper to-amber-soft/50 p-6 sm:p-8 flex flex-col justify-between gap-8 shadow-soft transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
            <div className="relative rounded-control bg-white/90 backdrop-blur border border-border-subtle p-5 shadow-soft space-y-3 overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-warm" aria-hidden="true" />
                  Personal Grooming Notes
                </span>
                <Chip variant="good" size="sm">
                  Actionable
                </Chip>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="p-2.5 rounded-control bg-status-goodBg/70 text-ink flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-good shrink-0" aria-hidden="true" />
                  <span>Clear cause-and-effect framing without rushing.</span>
                </div>
                <div className="p-2.5 rounded-control bg-paper border border-border-subtle text-ink-muted flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-warm shrink-0" />
                  <span>Pause one steady breath before answering pushback.</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-2xl font-semibold text-ink">
                Private Grooming Checklist
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Every session ends with plain-English notes on what landed well and an interactive checklist to sharpen your delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
