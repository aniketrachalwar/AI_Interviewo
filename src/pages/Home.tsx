import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Brain,
  Mic,
  UserCheck,
  Compass,
  Award,
  FileText,
  Play,
  ArrowRight
} from 'lucide-react';
import { SAMPLE_PROFILE } from '../lib/mockData';
import { getAvatarUrl } from '../lib/avatarHelper';
import { Button, Card, Chip, SectionHeading } from '../components/ui';
import { ScoreRing } from '../components/common/ScoreRing';
import { StudioShowcase } from '../components/home/StudioShowcase';

const PILLARS = [
  {
    number: '01',
    name: 'Intelligence',
    meaning: 'Think clearly under pressure, weigh trade-offs, and explain why you chose a path.',
    icon: Brain,
    iconBg: 'bg-pillar-intelligenceBg text-pillar-intelligence',
    borderAccent: 'border-l-pillar-intelligence',
  },
  {
    number: '02',
    name: 'Professionalism',
    meaning: 'Sit upright, hold calm eye contact, and carry quiet workplace maturity in every room.',
    icon: UserCheck,
    iconBg: 'bg-pillar-professionalismBg text-pillar-professionalism',
    borderAccent: 'border-l-pillar-professionalism',
  },
  {
    number: '03',
    name: 'Communication',
    meaning: 'Speak clearly and persuasively in your own natural voice, never a memorized script.',
    icon: Mic,
    iconBg: 'bg-pillar-communicationBg text-pillar-communication',
    borderAccent: 'border-l-pillar-communication',
  },
  {
    number: '04',
    name: 'Confidence',
    meaning: 'Handle skepticism gracefully, back your own judgment, and stand up for your worth.',
    icon: ShieldCheck,
    iconBg: 'bg-pillar-confidenceBg text-pillar-confidence',
    borderAccent: 'border-l-pillar-confidence',
  },
  {
    number: '05',
    name: 'Behavior',
    meaning: 'Show real ownership, resolve disagreement without ego, and learn from every mistake.',
    icon: Compass,
    iconBg: 'bg-pillar-behaviorBg text-pillar-behavior',
    borderAccent: 'border-l-pillar-behavior',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Practice',
    description:
      'Speak aloud in realistic coaching sessions. Face thoughtful follow-up questions that sharpen how you think and reply.',
  },
  {
    step: '02',
    title: 'Build your dossier',
    description:
      'Bring together your real work, a 60-second video introduction, and your verified Readiness Score in one clean place.',
  },
  {
    step: '03',
    title: 'Get seen on merit',
    description:
      'Share your link or print-ready dossier with hiring managers—no follower counts, likes, or popularity games.',
  },
];

export const Home: React.FC = () => {
  const avatar = getAvatarUrl(SAMPLE_PROFILE.avatar_url, SAMPLE_PROFILE.full_name);

  return (
    <div className="bg-paper text-ink">
      {/* 1. HERO SECTION */}
      <section className="py-14 lg:py-24">
        <div className="max-w-caliber mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Column: Headline, Subheadline, CTAs, Trust Lines */}
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                Career Readiness &amp; Interview Coaching
              </p>

              <h1 className="font-serif text-[36px] leading-[42px] sm:text-[56px] sm:leading-[64px] font-semibold text-ink tracking-tight">
                Degrees get you noticed.{' '}
                <span className="text-brand">Your personal caliber gets you hired.</span>
              </h1>

              <p className="text-base leading-[26px] text-ink-muted max-w-xl">
                Lakhs apply for every role, yet only a few stand out. AI Interviewo helps you build genuine intelligence, composure, communication, confidence, and workplace judgment—in your own real voice.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link to="/coach" className="inline-flex">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto">
                    Start AI Coaching Session
                  </Button>
                </Link>

                <Link to="/register" className="inline-flex">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Build Your Readiness Dossier
                  </Button>
                </Link>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-ink-muted">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-status-good shrink-0" />
                  Built for growth, not social feeds
                </span>
                <span className="inline-flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-warm shrink-0" />
                  Your own voice, no canned scripts
                </span>
                <span className="inline-flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand shrink-0" />
                  Print-ready PDF dossier
                </span>
              </div>
            </div>

            {/* Right Column: Live Sample Dossier Card (/u/rohankulkarni) */}
            <div className="lg:col-span-5 relative animate-fade-up">
              <div
                aria-hidden="true"
                className="animate-orb-slow pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle_at_60%_40%,rgba(58,63,209,0.16),rgba(242,169,59,0.12)_55%,transparent_75%)] blur-2xl"
              />
              <Card padding="lg" className="relative space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={avatar}
                      alt={SAMPLE_PROFILE.full_name}
                      className="w-16 h-16 rounded-full border border-border object-cover shrink-0 bg-paper"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted">
                        Sample Dossier
                      </p>
                      <h2 className="font-serif text-xl font-semibold text-ink leading-tight mt-0.5 truncate">
                        {SAMPLE_PROFILE.full_name}
                      </h2>
                      <p className="text-xs font-mono text-brand mt-0.5 truncate">
                        @{SAMPLE_PROFILE.username}
                      </p>
                      <p className="text-xs text-ink-muted mt-1">{SAMPLE_PROFILE.location}</p>
                    </div>
                  </div>

                  <ScoreRing
                    score={SAMPLE_PROFILE.profile_strength_score}
                    size="md"
                    label="Score"
                    className="shrink-0"
                  />
                </div>

                <p className="text-sm text-ink leading-relaxed">
                  {SAMPLE_PROFILE.headline}
                </p>

                <div className="p-4 rounded-control bg-paper border border-border-subtle space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                    Recent Ownership
                  </p>
                  <p className="text-sm font-semibold text-ink">
                    Senior Software Engineer · PayGrid India
                  </p>
                  <p className="text-xs text-ink-muted">
                    2023 — Present · Led payment settlement architecture
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SAMPLE_PROFILE.skills.slice(0, 4).map((skill, idx) => (
                    <Chip key={idx} variant="neutral">
                      {skill}
                    </Chip>
                  ))}
                  <Chip variant="outline">+{SAMPLE_PROFILE.skills.length - 4} more</Chip>
                </div>

                <div className="pt-2 border-t border-border-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <Link to="/u/rohankulkarni" className="inline-flex">
                    <Button variant="secondary" size="sm" className="w-full sm:w-auto">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Watch 60s Intro
                    </Button>
                  </Link>

                  <Link
                    to="/u/rohankulkarni"
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover transition-colors"
                  >
                    <span>Open full dossier</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. INTERACTIVE STUDIO SHOWCASE & BENTO GRAPHICS */}
      <section className="bg-paper pb-14 lg:pb-24">
        <div className="max-w-caliber mx-auto px-4 sm:px-6">
          <StudioShowcase />
        </div>
      </section>

      {/* 2. THE 5 PILLARS SECTION (Editorial Asymmetric Showcase on White) */}
      <section className="bg-white border-y border-border py-14 lg:py-24">
        <div className="max-w-caliber mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              <SectionHeading
                eyebrow="What AI Interviewo Trains"
                title="Five pillars of genuine readiness"
                subtitle="Technical education covers theory. AI Interviewo coaches how you think, sit, speak, and carry yourself so hiring managers trust you before round one ends."
              />
              <div className="p-4 rounded-control bg-paper border border-border text-sm text-ink-muted leading-relaxed">
                Every coaching session evaluates all five pillars individually—never flattening you into a generic template.
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card
                    key={pillar.number}
                    padding="md"
                    hoverLift
                    className={`border-l-4 ${pillar.borderAccent}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-serif text-2xl font-semibold text-ink-muted/60 w-8">
                          {pillar.number}
                        </span>
                        <div
                          className={`w-11 h-11 rounded-control flex items-center justify-center ${pillar.iconBg}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-xl font-semibold text-ink tracking-tight">
                          {pillar.name}
                        </h3>
                        <p className="text-sm text-ink-muted leading-relaxed">
                          {pillar.meaning}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS IN 3 STEPS */}
      <section className="bg-paper py-14 lg:py-24">
        <div className="max-w-caliber mx-auto px-4 sm:px-6 space-y-10">
          <SectionHeading
            eyebrow="How It Works"
            title="Three steady steps from applicant to standout"
            subtitle="No clutter, no endless feed. Focus purely on preparing yourself and presenting honest proof."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => (
              <Card key={item.step} padding="lg" hoverLift className="space-y-4">
                <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-amber-soft text-[#9A630D] font-serif text-sm font-semibold">
                  Step {item.step}
                </div>
                <h3 className="font-serif text-2xl font-semibold text-ink tracking-tight">
                  {item.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TWO AUDIENCE BLOCKS */}
      <section className="bg-white border-y border-border py-14 lg:py-24">
        <div className="max-w-caliber mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {/* Candidates & Graduates */}
            <Card padding="lg" tone="paper" className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                  For Candidates &amp; Graduates
                </p>
                <h3 className="font-serif text-2xl sm:text-[28px] font-semibold text-ink tracking-tight leading-snug">
                  Stop blending into lakhs of identical resumes
                </h3>
                <p className="text-base text-ink-muted leading-[26px]">
                  Practice speaking with clarity, refine your posture and presence, and share a calm, credible dossier that proves how you think.
                </p>
              </div>
              <div>
                <Link to="/register" className="inline-flex">
                  <Button variant="primary">
                    Build your dossier
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Hiring Managers */}
            <Card padding="lg" tone="paper" className="flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand">
                  For Hiring Managers
                </p>
                <h3 className="font-serif text-2xl sm:text-[28px] font-semibold text-ink tracking-tight leading-snug">
                  See real presence and clarity before round one
                </h3>
                <p className="text-base text-ink-muted leading-[26px]">
                  Skip keyword-stuffed resumes. Review candidates ordered by verified readiness, with 60-second video introductions and peer-gated endorsements.
                </p>
              </div>
              <div>
                <Link to="/directory" className="inline-flex">
                  <Button variant="outline">
                    Explore the directory
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. CLOSING DARK INDIGO CTA BAND */}
      <section className="relative overflow-hidden bg-ink text-white py-14 lg:py-24">
        <div
          aria-hidden="true"
          className="animate-orb-reverse pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full bg-[radial-gradient(circle,rgba(58,63,209,0.45),rgba(15,118,110,0.22)_55%,transparent_75%)] blur-3xl"
        />
        <div className="relative max-w-caliber mx-auto px-4 sm:px-6 text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-amber-warm">
            Start Today
          </p>
          <h2 className="font-serif text-3xl sm:text-[42px] sm:leading-[50px] font-semibold tracking-tight max-w-2xl mx-auto">
            Develop yourself, don&apos;t copy someone else&apos;s script.
          </h2>
          <p className="text-base text-white/75 max-w-lg mx-auto leading-[26px]">
            Create your Personal Readiness Dossier, record a 60-second introduction, and practice in your own authentic voice.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link to="/register" className="inline-flex justify-center">
              <Button variant="inverse" size="lg" className="w-full sm:w-auto">
                Get started free
              </Button>
            </Link>
            <Link to="/u/rohankulkarni" className="inline-flex justify-center">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto !bg-transparent !text-white !border-white/30 hover:!bg-white/10"
              >
                View sample dossier
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
