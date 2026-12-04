import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Video,
  Tag,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Save,
  Eye,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Mail,
  Globe,
  Github,
  Linkedin,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
  Circle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Profile, Experience, Project, Education } from '../types/database';
import { calculateProfileScore } from '../lib/scoreCalculator';
import { AvatarSelector } from '../components/builder/AvatarSelector';
import { SkillsEditor } from '../components/builder/SkillsEditor';
import { ExperienceEditor } from '../components/builder/ExperienceEditor';
import { ProjectsEditor } from '../components/builder/ProjectsEditor';
import { EducationEditor } from '../components/builder/EducationEditor';
import { VideoSection } from '../components/builder/VideoSection';
import { SAMPLE_PROFILE } from '../lib/mockData';
import { Card, Button, Input, Textarea, Chip } from '../components/ui';
import { ScoreRing } from '../components/common/ScoreRing';

type TabType = 'basics' | 'video' | 'skills' | 'experience' | 'projects' | 'education';

interface BuilderStepMeta {
  id: TabType;
  number: string;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  done: boolean;
  pointsLabel: string;
}

export const Builder: React.FC = () => {
  const { profile, updateProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('basics');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form local state initialized from profile or sample
  const [formData, setFormData] = useState<Profile>(profile || SAMPLE_PROFILE);

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const scoreBreakdown = calculateProfileScore(formData);

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await updateProfile(formData);
      if (res.success) {
        setSaveMessage({ type: 'success', text: 'Dossier changes saved.' });
      } else {
        setSaveMessage({ type: 'error', text: res.error || 'Could not save your changes.' });
      }
    } catch (err: any) {
      setSaveMessage({ type: 'error', text: err.message || 'Could not save your changes.' });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 3500);
    }
  };

  const username = formData.username || 'user';

  const steps: BuilderStepMeta[] = [
    {
      id: 'basics',
      number: '01',
      label: 'Photo & Profile Basics',
      subtitle: 'Portrait, positioning headline, bio, and links',
      icon: <User className="w-4 h-4" aria-hidden="true" />,
      done: scoreBreakdown.itemsCompleted.hasBasicInfo,
      pointsLabel: `${scoreBreakdown.basicInfo}/8 pts`
    },
    {
      id: 'video',
      number: '02',
      label: '60s Intro Video',
      subtitle: 'Your authentic voice, framing, and posture guide',
      icon: <Video className="w-4 h-4" aria-hidden="true" />,
      done: scoreBreakdown.itemsCompleted.hasVideo,
      pointsLabel: `${scoreBreakdown.introVideo}/15 pts`
    },
    {
      id: 'skills',
      number: '03',
      label: 'Skills',
      subtitle: 'Core capabilities shown on your dossier',
      icon: <Tag className="w-4 h-4" aria-hidden="true" />,
      done: scoreBreakdown.itemsCompleted.hasSkills,
      pointsLabel: `${scoreBreakdown.skills}/7 pts`
    },
    {
      id: 'experience',
      number: '04',
      label: 'Experience',
      subtitle: 'Roles, internships, and measurable outcomes',
      icon: <Briefcase className="w-4 h-4" aria-hidden="true" />,
      done: scoreBreakdown.itemsCompleted.hasExperience,
      pointsLabel: `${scoreBreakdown.experience}/8 pts`
    },
    {
      id: 'projects',
      number: '05',
      label: 'Projects',
      subtitle: 'Concrete work with problem, action, and proof',
      icon: <FolderGit2 className="w-4 h-4" aria-hidden="true" />,
      done: scoreBreakdown.itemsCompleted.hasProjects,
      pointsLabel: `${scoreBreakdown.projects}/7 pts`
    },
    {
      id: 'education',
      number: '06',
      label: 'Education',
      subtitle: 'Degrees, certifications, and academic foundations',
      icon: <GraduationCap className="w-4 h-4" aria-hidden="true" />,
      done: Boolean(formData.education && formData.education.length > 0),
      pointsLabel: formData.education && formData.education.length > 0 ? 'Added' : 'Optional'
    }
  ];

  // Dynamic "what to improve next" hints based on current scoreBreakdown
  const nextHints: { label: string; tab?: TabType; link?: string }[] = [];
  if (!scoreBreakdown.itemsCompleted.hasBasicInfo) {
    nextHints.push({ label: 'Complete name, headline, bio, and location (+up to 8 pts)', tab: 'basics' });
  }
  if (!scoreBreakdown.itemsCompleted.hasVideo) {
    nextHints.push({ label: 'Add a 60-second introduction video (+15 pts)', tab: 'video' });
  }
  if (!scoreBreakdown.itemsCompleted.hasSkills) {
    nextHints.push({ label: 'List at least 3 verified skills (+up to 7 pts)', tab: 'skills' });
  }
  if (!scoreBreakdown.itemsCompleted.hasExperience) {
    nextHints.push({ label: 'Add at least one experience entry (+8 pts)', tab: 'experience' });
  }
  if (!scoreBreakdown.itemsCompleted.hasProjects) {
    nextHints.push({ label: 'Showcase a project with clear proof (+7 pts)', tab: 'projects' });
  }
  if (!scoreBreakdown.itemsCompleted.hasInterview) {
    nextHints.push({ label: 'Complete an AI Coach session (+up to 45 pts)', link: '/coach' });
  }

  const activeIndex = steps.findIndex((s) => s.id === activeTab);
  const prevStep = activeIndex > 0 ? steps[activeIndex - 1] : null;
  const nextStep = activeIndex < steps.length - 1 ? steps[activeIndex + 1] : null;

  const selectStep = (tab: TabType) => {
    setActiveTab(tab);
    const el = document.getElementById(`builder-section-${tab}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="min-h-screen bg-paper py-8 sm:py-12">
      <div className="max-w-caliber mx-auto px-4 sm:px-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-border">
          <div>
            <p className="text-label uppercase tracking-widest font-semibold text-brand mb-2">
              Dossier Builder
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              Personal Readiness Dossier
            </h1>
            <p className="text-sm sm:text-base text-ink-muted mt-1.5 max-w-2xl">
              Shape your authentic profile, 60-second video presence, and real-world proof in six calm steps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/coach">
              <Button type="button" variant="outline" size="sm">
                <Sparkles className="w-4 h-4 text-amber-warm" aria-hidden="true" />
                AI Coach
              </Button>
            </Link>

            <Link to={`/u/${username}`}>
              <Button type="button" variant="secondary" size="sm">
                <Eye className="w-4 h-4" aria-hidden="true" />
                View Dossier
              </Button>
            </Link>

            <Button type="button" variant="primary" size="sm" onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4" aria-hidden="true" />
              {saving ? 'Saving...' : 'Save Dossier'}
            </Button>
          </div>
        </div>

        {/* Mobile Compact Sticky Top Score Bar */}
        <div className="lg:hidden sticky top-[68px] z-20">
          <Card padding="sm" className="border-border bg-white/95 backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ScoreRing score={scoreBreakdown.total} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">
                    Readiness Score: <span className="font-serif text-sm">{scoreBreakdown.total}/100</span>
                  </p>
                  <p className="text-xs text-ink-muted truncate">
                    {nextHints[0]?.label || 'All dossier sections look strong.'}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="shrink-0"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-border-subtle rounded-full overflow-hidden border border-border-subtle">
              <div
                className="h-full bg-brand transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, scoreBreakdown.total))}%` }}
              />
            </div>
          </Card>
        </div>

        {/* Save Status Message */}
        {saveMessage && (
          <div
            role="status"
            className={`p-3.5 rounded-control text-sm font-medium flex items-center gap-2.5 border ${
              saveMessage.type === 'success'
                ? 'bg-status-goodBg text-status-good border-status-good/25'
                : 'bg-status-errorBg text-status-error border-status-error/25'
            }`}
          >
            {saveMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Sticky Left Rail: Score Panel + 6-Step List */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 space-y-5">
            <Card padding="md" className="space-y-5">
              <div className="flex flex-col items-center text-center pt-1">
                <ScoreRing score={scoreBreakdown.total} size="lg" label="Readiness Score" />
                <p className="text-xs text-ink-muted mt-3 max-w-[240px]">
                  Built from your dossier depth, 60s video, coaching performance, and merit endorsements.
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-muted">Overall Readiness</span>
                  <span className="font-semibold text-ink">{scoreBreakdown.total}%</span>
                </div>
                <div className="h-2 w-full bg-border-subtle rounded-full overflow-hidden border border-border-subtle">
                  <div
                    className={`h-full transition-all duration-300 ${
                      scoreBreakdown.total >= 75 ? 'bg-status-good' : 'bg-brand'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, scoreBreakdown.total))}%` }}
                  />
                </div>
              </div>

              {/* What to Improve Next */}
              <div className="pt-4 border-t border-border-subtle space-y-2.5">
                <p className="text-label uppercase tracking-wider font-semibold text-ink-muted">
                  What to improve next
                </p>
                {nextHints.length === 0 ? (
                  <div className="flex items-center gap-2 text-xs text-status-good bg-status-goodBg p-2.5 rounded-control">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>All core readiness sections are complete. Keep practicing with AI Coach.</span>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {nextHints.slice(0, 3).map((hint, idx) => (
                      <li key={idx}>
                        {hint.tab ? (
                          <button
                            type="button"
                            onClick={() => selectStep(hint.tab!)}
                            className="w-full text-left text-xs text-ink hover:text-brand bg-paper hover:bg-brand-light/60 border border-border-subtle rounded-control px-3 py-2 transition-colors flex items-center justify-between gap-2 min-h-[38px]"
                          >
                            <span>{hint.label}</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-brand" aria-hidden="true" />
                          </button>
                        ) : (
                          <Link
                            to={hint.link || '/coach'}
                            className="w-full text-left text-xs text-ink hover:text-brand bg-amber-soft/60 hover:bg-amber-soft border border-amber-warm/30 rounded-control px-3 py-2 transition-colors flex items-center justify-between gap-2 min-h-[38px]"
                          >
                            <span>{hint.label}</span>
                            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-ink" aria-hidden="true" />
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Score Sub-breakdown */}
              <div className="pt-4 border-t border-border-subtle grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-ink-muted">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scoreBreakdown.itemsCompleted.hasBasicInfo ? 'bg-status-good' : 'bg-border-dark'
                    }`}
                  />
                  <span>Basics ({scoreBreakdown.basicInfo}/8)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scoreBreakdown.itemsCompleted.hasVideo ? 'bg-status-good' : 'bg-border-dark'
                    }`}
                  />
                  <span>Video ({scoreBreakdown.introVideo}/15)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scoreBreakdown.itemsCompleted.hasSkills ? 'bg-status-good' : 'bg-border-dark'
                    }`}
                  />
                  <span>Skills ({scoreBreakdown.skills}/7)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scoreBreakdown.itemsCompleted.hasExperience ? 'bg-status-good' : 'bg-border-dark'
                    }`}
                  />
                  <span>Experience ({scoreBreakdown.experience}/8)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scoreBreakdown.itemsCompleted.hasProjects ? 'bg-status-good' : 'bg-border-dark'
                    }`}
                  />
                  <span>Projects ({scoreBreakdown.projects}/7)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      scoreBreakdown.itemsCompleted.hasInterview ? 'bg-status-good' : 'bg-border-dark'
                    }`}
                  />
                  <span>AI Coach ({scoreBreakdown.interviewScore}/45)</span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={handleSave}
                  disabled={saving}
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  {saving ? 'Saving Dossier...' : 'Save Dossier'}
                </Button>
                <Link to={`/u/${username}`} className="block">
                  <Button type="button" variant="outline" fullWidth>
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    Preview Public Dossier
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Desktop 6-Step List */}
            <Card padding="sm">
              <nav aria-label="Dossier builder sections" className="space-y-1">
                {steps.map((step) => {
                  const isActive = activeTab === step.id;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => selectStep(step.id)}
                      className={`w-full min-h-[46px] px-3 py-2.5 rounded-control flex items-center justify-between gap-3 text-left transition-colors ${
                        isActive
                          ? 'bg-brand-light text-brand font-semibold'
                          : 'text-ink hover:bg-paper'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-control flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-brand text-white'
                              : step.done
                              ? 'bg-status-goodBg text-status-good'
                              : 'bg-border-subtle text-ink-muted'
                          }`}
                        >
                          {step.icon}
                        </span>
                        <span className="text-sm truncate">{step.label}</span>
                      </span>

                      <span className="flex items-center gap-1.5 shrink-0">
                        {step.done ? (
                          <CheckCircle2 className="w-4 h-4 text-status-good" aria-label="Done" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-border-dark" aria-label="Incomplete" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </Card>
          </aside>

          {/* Right Column: 6 Collapsible Section Cards */}
          <div className="lg:col-span-8 space-y-4">
            {steps.map((step) => {
              const isOpen = activeTab === step.id;
              return (
                <Card
                  key={step.id}
                  id={`builder-section-${step.id}`}
                  padding="none"
                  className={`overflow-hidden transition-colors ${
                    isOpen ? 'border-brand/40 shadow-soft' : ''
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveTab(step.id)}
                    className="w-full min-h-[64px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-paper/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-control flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-brand text-white'
                            : step.done
                            ? 'bg-status-goodBg text-status-good'
                            : 'bg-paper text-ink-muted border border-border-subtle'
                        }`}
                      >
                        {step.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-ink-muted">{step.number}</span>
                          <h2 className="text-base sm:text-lg font-semibold text-ink">{step.label}</h2>
                        </div>
                        <p className="text-xs sm:text-sm text-ink-muted truncate mt-0.5">{step.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <Chip variant={step.done ? 'good' : 'neutral'} size="sm">
                        {step.done ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
                            Done
                          </>
                        ) : (
                          'Incomplete'
                        )}
                      </Chip>
                      <span className="hidden sm:inline text-xs font-medium text-ink-muted">
                        {step.pointsLabel}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-ink-muted" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-ink-muted" aria-hidden="true" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-5 border-t border-border-subtle space-y-5 bg-white">
                      {step.id === 'basics' && (
                        <div className="space-y-5">
                          {/* Profile Photo Selector */}
                          <AvatarSelector
                            avatarUrl={formData.avatar_url}
                            fullName={formData.full_name}
                            onChange={(url) => setFormData({ ...formData, avatar_url: url })}
                          />

                          {/* Core Details Form */}
                          <Card padding="md" tone="paper" className="space-y-5 border-border-subtle">
                            <div className="pb-3 border-b border-border-subtle">
                              <h3 className="text-base font-semibold text-ink">Personal Details &amp; Links</h3>
                              <p className="text-sm text-ink-muted mt-0.5">
                                Introduce who you are and where hiring managers can review your work.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Input
                                label="Full Name *"
                                type="text"
                                value={formData.full_name}
                                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                placeholder="e.g. Rohan Kulkarni"
                              />

                              <Input
                                label="Dossier Handle (/u/:username) *"
                                type="text"
                                leadingText="/u/"
                                className="font-mono"
                                value={formData.username}
                                onChange={(e) =>
                                  setFormData({
                                    ...formData,
                                    username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_')
                                  })
                                }
                                placeholder="rohankulkarni"
                              />
                            </div>

                            <Input
                              label="Personal Positioning Headline *"
                              type="text"
                              value={formData.headline}
                              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                              placeholder="e.g. Backend & Systems Engineer • Clear Communicator • High-Ownership Builder"
                            />

                            <Textarea
                              label="Personal Summary & Philosophy"
                              rows={4}
                              value={formData.bio}
                              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                              placeholder="Share who you really are, how you approach decisions, what problems excite you, and how you work with others..."
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <Input
                                label="Location"
                                type="text"
                                leadingIcon={<MapPin className="w-4 h-4" aria-hidden="true" />}
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="e.g. Bengaluru, India • Open to Hybrid & Remote"
                              />

                              <Input
                                label="Contact Email"
                                type="email"
                                leadingIcon={<Mail className="w-4 h-4" aria-hidden="true" />}
                                value={formData.contact_email}
                                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                placeholder="you@example.com"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-border-subtle">
                              <Input
                                label="Website URL"
                                type="url"
                                leadingIcon={<Globe className="w-4 h-4" aria-hidden="true" />}
                                value={formData.website_url}
                                onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                                placeholder="https://..."
                              />

                              <Input
                                label="GitHub URL"
                                type="url"
                                leadingIcon={<Github className="w-4 h-4" aria-hidden="true" />}
                                value={formData.github_url}
                                onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                                placeholder="https://github.com/..."
                              />

                              <Input
                                label="LinkedIn URL"
                                type="url"
                                leadingIcon={<Linkedin className="w-4 h-4" aria-hidden="true" />}
                                value={formData.linkedin_url}
                                onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                                placeholder="https://linkedin.com/in/..."
                              />
                            </div>
                          </Card>
                        </div>
                      )}

                      {step.id === 'video' && (
                        <VideoSection
                          videoUrl={formData.intro_video_url}
                          fullName={formData.full_name}
                          onChange={(url) => setFormData({ ...formData, intro_video_url: url })}
                        />
                      )}

                      {step.id === 'skills' && (
                        <SkillsEditor
                          skills={formData.skills || []}
                          onChange={(skills) => setFormData({ ...formData, skills })}
                        />
                      )}

                      {step.id === 'experience' && (
                        <ExperienceEditor
                          experiences={formData.experiences || []}
                          onChange={(experiences: Experience[]) => setFormData({ ...formData, experiences })}
                        />
                      )}

                      {step.id === 'projects' && (
                        <ProjectsEditor
                          projects={formData.projects || []}
                          onChange={(projects: Project[]) => setFormData({ ...formData, projects })}
                        />
                      )}

                      {step.id === 'education' && (
                        <EducationEditor
                          education={formData.education || []}
                          onChange={(education: Education[]) => setFormData({ ...formData, education })}
                        />
                      )}

                      {/* Section Footer Controls */}
                      <div className="pt-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
                        <div>
                          {prevStep ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => selectStep(prevStep.id)}
                            >
                              ← {prevStep.label}
                            </Button>
                          ) : (
                            <span />
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleSave}
                            disabled={saving}
                          >
                            <Save className="w-4 h-4" aria-hidden="true" />
                            {saving ? 'Saving...' : 'Save Changes'}
                          </Button>

                          {nextStep && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => selectStep(nextStep.id)}
                            >
                              Next: {nextStep.label}
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
