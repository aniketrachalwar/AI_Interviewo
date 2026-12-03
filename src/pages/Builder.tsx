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
  Linkedin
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

type TabType = 'basics' | 'video' | 'skills' | 'experience' | 'projects' | 'education';

export const Builder: React.FC = () => {
  const { profile, updateProfile, isAuthenticated, switchToDemoCandidate } = useAuth();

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
        setSaveMessage({ type: 'success', text: 'Profile changes successfully updated.' });
      } else {
        setSaveMessage({ type: 'error', text: res.error || 'Failed to save changes.' });
      }
    } catch (err: any) {
      setSaveMessage({ type: 'error', text: err.message || 'Error updating profile.' });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 3500);
    }
  };

  const username = formData.username || 'user';

  return (
    <div className="min-h-screen bg-canvas py-6 sm:py-8">
      <div className="max-w-[1020px] mx-auto px-4 sm:px-6 space-y-5">
        
        {/* Top Header & Readiness Progress */}
        <div className="bg-white border border-border rounded-xl p-5 sm:p-6 shadow-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-text-primary tracking-tight">Personal Readiness Dossier</h1>
              <p className="text-xs text-text-secondary mt-0.5">
                Shape your authentic professional identity, 60-second video presence, and real-world proof.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {!isAuthenticated && (
                <button
                  type="button"
                  onClick={switchToDemoCandidate}
                  className="px-3 py-1.5 text-xs font-semibold text-text-secondary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
                  title="Populate form with Rohan Kulkarni sample dossier"
                >
                  Load Sample Dossier
                </button>
              )}

              <Link
                to="/coach"
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-brand bg-white hover:bg-brand-light border border-brand rounded-full transition-colors"
              >
                Launch AI Coach
              </Link>

              <Link
                to={`/u/${username}`}
                target="_blank"
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-text-primary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-text-secondary" />
                View Dossier (/u/{username})
              </Link>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors shadow-sm disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Dossier'}
              </button>
            </div>
          </div>

          {/* Progress Bar & Caliber Readiness */}
          <div className="mt-5 pt-4 border-t border-border-subtle">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-text-primary">
                Caliber Readiness Score:
              </span>
              <span className="font-bold text-brand">
                {scoreBreakdown.total} <span className="text-text-muted font-normal">/ 100 pts</span>
              </span>
            </div>

            <div className="w-full bg-[#EAE8E4] h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand transition-all duration-300 rounded-full"
                style={{ width: `${scoreBreakdown.total}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 mt-3 text-[11px] text-text-secondary">
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${scoreBreakdown.itemsCompleted.hasBasicInfo ? 'bg-emerald-600' : 'bg-border-dark'}`} />
                <span>Background ({scoreBreakdown.basicInfo}/8)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${scoreBreakdown.itemsCompleted.hasSkills ? 'bg-emerald-600' : 'bg-border-dark'}`} />
                <span>Skills ({scoreBreakdown.skills}/7)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${scoreBreakdown.itemsCompleted.hasExperience ? 'bg-emerald-600' : 'bg-border-dark'}`} />
                <span>Experience ({scoreBreakdown.experience}/8)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${scoreBreakdown.itemsCompleted.hasProjects ? 'bg-emerald-600' : 'bg-border-dark'}`} />
                <span>Projects ({scoreBreakdown.projects}/7)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${scoreBreakdown.itemsCompleted.hasVideo ? 'bg-emerald-600' : 'bg-border-dark'}`} />
                <span>Video ({scoreBreakdown.introVideo}/15)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${scoreBreakdown.itemsCompleted.hasInterview ? 'bg-emerald-600' : 'bg-border-dark'}`} />
                <span>AI Coach ({scoreBreakdown.interviewScore}/45)</span>
              </div>
            </div>
          </div>

          {/* Toast Notification */}
          {saveMessage && (
            <div
              className={`mt-3 p-2.5 rounded-md text-xs font-medium flex items-center gap-2 ${
                saveMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {saveMessage.type === 'success' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
              )}
              <span>{saveMessage.text}</span>
            </div>
          )}
        </div>

        {/* Builder Tab Navigation (Clean LinkedIn Pill Style) */}
        <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('basics')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'basics'
                ? 'bg-brand text-white'
                : 'bg-white text-text-secondary hover:text-text-primary border border-border'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            1. Background & Bio
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('video')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'video'
                ? 'bg-brand text-white'
                : 'bg-white text-text-secondary hover:text-text-primary border border-border'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            2. Video Introduction
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('skills')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'skills'
                ? 'bg-brand text-white'
                : 'bg-white text-text-secondary hover:text-text-primary border border-border'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            3. Skills
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('experience')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'experience'
                ? 'bg-brand text-white'
                : 'bg-white text-text-secondary hover:text-text-primary border border-border'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            4. Experience
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'projects'
                ? 'bg-brand text-white'
                : 'bg-white text-text-secondary hover:text-text-primary border border-border'
            }`}
          >
            <FolderGit2 className="w-3.5 h-3.5" />
            5. Projects
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('education')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'education'
                ? 'bg-brand text-white'
                : 'bg-white text-text-secondary hover:text-text-primary border border-border'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            6. Education
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-5">
          {activeTab === 'basics' && (
            <div className="space-y-5">
              {/* Profile Photo Selector */}
              <AvatarSelector
                avatarUrl={formData.avatar_url}
                fullName={formData.full_name}
                onChange={(url) => setFormData({ ...formData, avatar_url: url })}
              />

              {/* Core Details Form */}
              <div className="bg-white border border-border rounded-lg p-5 space-y-4">
                <h3 className="text-sm font-semibold text-text-primary pb-3 border-b border-border-subtle">
                  Personal Details & Links
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="e.g. Rohan Kulkarni"
                      className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">
                      Dossier Handle (/u/:username) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2 text-text-muted text-xs font-mono">/u/</span>
                      <input
                        type="text"
                        value={formData.username}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_')
                          })
                        }
                        placeholder="rohankulkarni"
                        className="w-full pl-8 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand font-mono text-text-primary"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1">
                    Personal Positioning Headline *
                  </label>
                  <input
                    type="text"
                    value={formData.headline}
                    onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                    placeholder="e.g. Backend & Systems Engineer • Clear Communicator • High-Ownership Builder"
                    className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-primary mb-1">Personal Summary &amp; Philosophy</label>
                  <textarea
                    rows={4}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Share who you really are, how you approach decisions, what problems excite you, and how you work with others..."
                    className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">Location</label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="e.g. Bengaluru, India • Open to Hybrid & Remote"
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">Contact Email</label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={formData.contact_email}
                        onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-border-subtle">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">Website URL</label>
                    <div className="relative">
                      <Globe className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
                      <input
                        type="url"
                        value={formData.website_url}
                        onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">GitHub URL</label>
                    <div className="relative">
                      <Github className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
                      <input
                        type="url"
                        value={formData.github_url}
                        onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                        placeholder="https://github.com/..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1">LinkedIn URL</label>
                    <div className="relative">
                      <Linkedin className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
                      <input
                        type="url"
                        value={formData.linkedin_url}
                        onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                        placeholder="https://linkedin.com/in/..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'video' && (
            <VideoSection
              videoUrl={formData.intro_video_url}
              fullName={formData.full_name}
              onChange={(url) => setFormData({ ...formData, intro_video_url: url })}
            />
          )}

          {activeTab === 'skills' && (
            <SkillsEditor
              skills={formData.skills || []}
              onChange={(skills) => setFormData({ ...formData, skills })}
            />
          )}

          {activeTab === 'experience' && (
            <ExperienceEditor
              experiences={formData.experiences || []}
              onChange={(experiences: Experience[]) => setFormData({ ...formData, experiences })}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsEditor
              projects={formData.projects || []}
              onChange={(projects: Project[]) => setFormData({ ...formData, projects })}
            />
          )}

          {activeTab === 'education' && (
            <EducationEditor
              education={formData.education || []}
              onChange={(education: Education[]) => setFormData({ ...formData, education })}
            />
          )}
        </div>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-between pt-3 pb-12">
          <button
            type="button"
            onClick={() => {
              const tabs: TabType[] = ['basics', 'video', 'skills', 'experience', 'projects', 'education'];
              const currIdx = tabs.indexOf(activeTab);
              if (currIdx > 0) setActiveTab(tabs[currIdx - 1]);
            }}
            disabled={activeTab === 'basics'}
            className="px-4 py-1.5 text-xs font-semibold text-text-secondary bg-white border border-border rounded-full hover:bg-[#F3F6F8] disabled:opacity-40 transition-colors"
          >
            ← Previous
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>

          <button
            type="button"
            onClick={() => {
              const tabs: TabType[] = ['basics', 'video', 'skills', 'experience', 'projects', 'education'];
              const currIdx = tabs.indexOf(activeTab);
              if (currIdx < tabs.length - 1) setActiveTab(tabs[currIdx + 1]);
            }}
            disabled={activeTab === 'education'}
            className="px-4 py-1.5 text-xs font-semibold text-text-secondary bg-white border border-border rounded-full hover:bg-[#F3F6F8] disabled:opacity-40 transition-colors"
          >
            Next →
          </button>
        </div>

      </div>
    </div>
  );
};
