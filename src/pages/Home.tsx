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
  Play
} from 'lucide-react';
import { SAMPLE_PROFILE } from '../lib/mockData';
import { ScoreBadge } from '../components/common/ScoreBadge';
import { getAvatarUrl } from '../lib/avatarHelper';

export const Home: React.FC = () => {
  const avatar = getAvatarUrl(SAMPLE_PROFILE.avatar_url, SAMPLE_PROFILE.full_name);

  return (
    <div className="bg-canvas">
      
      {/* Hero Section: Left-Aligned 2-Column Split */}
      <section className="bg-white border-b border-border py-12 sm:py-16 lg:py-20">
        <div className="max-w-[1128px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Authoritative Headline & Action */}
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-3xl sm:text-5xl font-light text-text-primary tracking-tight leading-[1.15]">
                Degrees get you noticed. <br className="hidden sm:inline" />
                <span className="font-semibold text-brand">Your personal caliber gets you hired.</span>
              </h1>

              <p className="text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
                Lakhs apply for every role, yet only a few stand out. Caliber is your personal career mastery studio—grooming your intelligence, professionalism, communication, confidence, and behavior in your own authentic voice.
              </p>

              <div className="pt-2 space-y-3 max-w-md">
                <Link
                  to="/coach"
                  className="w-full flex items-center justify-center py-3 px-6 text-sm font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors shadow-sm"
                >
                  Start AI Coaching Session
                </Link>

                <Link
                  to="/register"
                  className="w-full flex items-center justify-center py-3 px-6 text-sm font-semibold text-text-primary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
                >
                  Build Your Readiness Dossier
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-text-muted">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-brand" />
                  Not a social feed—built for real growth
                </span>
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-brand" />
                  Authentic voice, zero robotic scripts
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-brand" />
                  Print-to-PDF dossier ready
                </span>
              </div>
            </div>

            {/* Right Column: Flat, Realistic Candidate Readiness Dossier Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-border rounded-xl shadow-card overflow-hidden">
                
                {/* Subtle Corporate Blue Header Strip */}
                <div className="h-16 bg-[#DCE6F1] relative border-b border-border-subtle">
                  <div className="absolute top-2 right-3">
                    <ScoreBadge profile={SAMPLE_PROFILE} size="sm" showDetails={false} />
                  </div>
                </div>

                {/* Profile Core Content */}
                <div className="p-5 pt-0">
                  <div className="flex items-end justify-between -mt-8 mb-3">
                    <img
                      src={avatar}
                      alt={SAMPLE_PROFILE.full_name}
                      className="w-16 h-16 rounded-full border-2 border-white object-cover shadow-sm bg-white"
                    />
                    <Link
                      to="/u/rohankulkarni"
                      className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-brand hover:text-brand-hover hover:bg-brand-light rounded-full border border-brand transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Watch 60s Intro
                    </Link>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-text-primary leading-tight">
                      {SAMPLE_PROFILE.full_name}
                    </h3>
                    <p className="text-xs text-brand font-mono">@{SAMPLE_PROFILE.username}</p>
                    <p className="text-xs text-text-secondary mt-1 line-clamp-2">
                      {SAMPLE_PROFILE.headline}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5">
                      {SAMPLE_PROFILE.location}
                    </p>
                  </div>

                  {/* Experience Snippet */}
                  <div className="mt-4 pt-3 border-t border-border-subtle space-y-2">
                    <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                      Applied Ownership
                    </p>
                    <div className="text-xs text-text-primary">
                      <p className="font-medium">Senior Software Engineer • PayGrid India</p>
                      <p className="text-[11px] text-text-secondary">2023 — Present • Led UPI settlement architecture</p>
                    </div>
                  </div>

                  {/* Core Capabilities */}
                  <div className="mt-4 pt-3 border-t border-border-subtle">
                    <div className="flex flex-wrap gap-1.5">
                      {SAMPLE_PROFILE.skills.slice(0, 4).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-[#F4F2EE] text-text-secondary text-[11px] rounded-md border border-border"
                        >
                          {skill}
                        </span>
                      ))}
                      <span className="px-2 py-0.5 bg-[#F4F2EE] text-text-muted text-[11px] rounded-md">
                        +{SAMPLE_PROFILE.skills.length - 4} more
                      </span>
                    </div>
                  </div>

                  {/* Direct Link to Dossier */}
                  <div className="mt-4 pt-3 border-t border-border-subtle">
                    <Link
                      to="/u/rohankulkarni"
                      className="text-xs font-semibold text-brand hover:underline block text-center"
                    >
                      Open full Readiness Dossier &amp; PDF →
                    </Link>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Section 1: The 5 Pillars of Personal Caliber (White Surface) */}
      <section className="bg-white border-b border-border py-16">
        <div className="max-w-[1128px] mx-auto px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-light text-text-primary tracking-tight">
              Self-grooming across the <span className="font-semibold text-text-primary">5 Pillars of Professional Readiness</span>
            </h2>
            <p className="text-sm text-text-secondary mt-2">
              Technical education teaches you syntax and theory. Caliber trains how you think, sit, act, speak, and carry yourself so you earn genuine respect in every room.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="bg-white border border-border rounded-lg p-5 space-y-3">
              <div className="w-9 h-9 rounded bg-brand-light text-brand flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">1. Intelligence</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Think clearly under pressure, weigh trade-offs, and explain the reasoning behind your decisions.
              </p>
            </div>

            <div className="bg-white border border-border rounded-lg p-5 space-y-3">
              <div className="w-9 h-9 rounded bg-brand-light text-brand flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">2. Professionalism</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Master posture, workplace etiquette, how to present yourself on camera, and executive composure.
              </p>
            </div>

            <div className="bg-white border border-border rounded-lg p-5 space-y-3">
              <div className="w-9 h-9 rounded bg-brand-light text-brand flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">3. Communication</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Articulate complex ideas cleanly and persuasively in your own natural voice—never robotic scripts.
              </p>
            </div>

            <div className="bg-white border border-border rounded-lg p-5 space-y-3">
              <div className="w-9 h-9 rounded bg-brand-light text-brand flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">4. Confidence</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Overcome hesitation, handle pushback gracefully, and stand up for your ideas and your worth.
              </p>
            </div>

            <div className="bg-white border border-border rounded-lg p-5 space-y-3">
              <div className="w-9 h-9 rounded bg-brand-light text-brand flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">5. Behavior</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Demonstrate accountability, calm conflict resolution, and mature judgment in team environments.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Feature Section 2: Why Caliber is Not Social Media (Warm Gray Canvas) */}
      <section className="bg-canvas border-b border-border py-16">
        <div className="max-w-[1128px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* For Candidates */}
            <div className="bg-white border border-border rounded-lg p-6 space-y-4">
              <span className="text-xs font-semibold text-brand uppercase tracking-wider">
                For Job Seekers &amp; Graduates
              </span>
              <h3 className="text-xl font-semibold text-text-primary tracking-tight">
                Stop blending into lakhs of identical resumes
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Social platforms reward generic templates where everyone writes the same buzzwords. Caliber trains your real personality—helping you refine how you speak, think, and carry yourself so you enter any interview across India or abroad with quiet authority.
              </p>
              <div className="pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center text-xs font-semibold text-brand hover:underline"
                >
                  Start building your dossier →
                </Link>
              </div>
            </div>

            {/* For Employers */}
            <div className="bg-white border border-border rounded-lg p-6 space-y-4">
              <span className="text-xs font-semibold text-brand uppercase tracking-wider">
                For Hiring Managers &amp; Teams
              </span>
              <h3 className="text-xl font-semibold text-text-primary tracking-tight">
                Evaluate real presence and clarity before round one
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                Skip hundreds of unverified keyword-stuffed PDFs. Review structured Readiness Dossiers with a candidate&apos;s authentic 60-second video introduction, real project proof, and verified communication &amp; reasoning scores.
              </p>
              <div className="pt-2">
                <Link
                  to="/directory"
                  className="inline-flex items-center text-xs font-semibold text-brand hover:underline"
                >
                  Browse the Readiness Directory →
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Section 3: Clean Corporate Bottom CTA (Pure White Band) */}
      <section className="bg-white py-16 text-center">
        <div className="max-w-[1128px] mx-auto px-4 sm:px-6 space-y-5">
          <h2 className="text-2xl sm:text-3xl font-light text-text-primary tracking-tight">
            Develop yourself—<span className="font-semibold text-brand">don&apos;t copy someone else&apos;s script</span>
          </h2>
          <p className="text-sm text-text-secondary max-w-lg mx-auto">
            Create your Personal Readiness Dossier, record your 60-second introduction, and start building lasting career confidence today.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors shadow-sm"
            >
              Get started for free
            </Link>
            <Link
              to="/u/rohankulkarni"
              className="px-6 py-2.5 text-xs sm:text-sm font-semibold text-text-primary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
            >
              View sample dossier
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};
