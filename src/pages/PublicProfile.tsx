import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Printer,
  Share2,
  MapPin,
  Mail,
  Globe,
  Github,
  Linkedin,
  Briefcase,
  ExternalLink,
  Edit3,
  Check,
  Building,
  GraduationCap,
  FolderGit2,
  Award,
  Lock,
  AlertCircle
} from 'lucide-react';
import { getProfileByUsername } from '../lib/supabaseClient';
import { Endorsement, Profile } from '../types/database';
import { getAvatarUrl, generateInitialsAvatar } from '../lib/avatarHelper';
import { ScoreBadge } from '../components/common/ScoreBadge';
import { VideoPlayer } from '../components/profile/VideoPlayer';
import { useAuth } from '../context/AuthContext';
import {
  endorseCandidateSkill,
  evaluateEndorsementEligibility,
  getProfileEndorsements
} from '../lib/endorsementService';

export const PublicProfile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user, profile: currentUserProfile, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [endorsements, setEndorsements] = useState<Endorsement[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [endorsingSkill, setEndorsingSkill] = useState<string | null>(null);
  const [endorseNote, setEndorseNote] = useState('');
  const [endorseFeedback, setEndorseFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      if (!username) return;
      setLoading(true);
      try {
        const data = await getProfileByUsername(username);
        setProfile(data);
        if (data?.id) {
          const list = await getProfileEndorsements(data.id);
          setEndorsements(list);
        } else {
          setEndorsements([]);
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [username]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile?.full_name || 'Candidate'} — Caliber Readiness Dossier`,
          text: `View ${profile?.full_name}'s Readiness Dossier and 60-second video introduction on Caliber.`,
          url
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-canvas">
        <div className="w-8 h-8 border-3 border-brand border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs font-medium text-text-secondary">Loading profile...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-canvas">
        <div className="w-14 h-14 bg-white border border-border rounded-full flex items-center justify-center text-text-muted mb-3">
          <Briefcase className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-text-primary">Dossier Not Found</h2>
        <p className="text-xs text-text-secondary mt-1 max-w-sm">
          No Readiness Dossier was found for <strong className="text-text-primary">@{username}</strong>.
        </p>
        <div className="mt-5 flex gap-3">
          <Link
            to="/"
            className="px-4 py-1.5 text-xs font-semibold text-text-secondary bg-white border border-border hover:bg-[#F3F6F8] rounded-full transition-colors"
          >
            Home
          </Link>
          <Link
            to="/u/rohankulkarni"
            className="px-4 py-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-full transition-colors"
          >
            View Sample Dossier
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === profile.id || user?.username?.toLowerCase() === profile.username.toLowerCase();
  const avatar = getAvatarUrl(profile.avatar_url, profile.full_name);
  const eligibility = evaluateEndorsementEligibility(
    isAuthenticated ? currentUserProfile : null,
    profile
  );

  const handleConfirmEndorse = async (skill: string) => {
    if (!currentUserProfile || !profile) return;
    setEndorseFeedback(null);
    const res = await endorseCandidateSkill({
      endorser: currentUserProfile,
      endorsee: profile,
      skill,
      note: endorseNote
    });

    if (res.success && res.endorsement) {
      const nextList = [res.endorsement, ...endorsements];
      setEndorsements(nextList);
      const prevPts = Math.min(10, endorsements.length * 2);
      const nextPts = Math.min(10, nextList.length * 2);
      const delta = nextPts - prevPts;
      if (delta > 0) {
        setProfile({
          ...profile,
          profile_strength_score: Math.min(100, (profile.profile_strength_score || 0) + delta)
        });
      }
      setEndorsingSkill(null);
      setEndorseNote('');
      setEndorseFeedback({ type: 'success', text: `Endorsed ${profile.full_name} for ${skill}.` });
    } else {
      setEndorseFeedback({ type: 'error', text: res.error || 'Could not submit endorsement.' });
    }
  };

  return (
    <div className="min-h-screen bg-canvas py-6 sm:py-8 print:py-0 print:bg-white">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6 cv-print-container space-y-4">
        
        {/* Floating Action Bar (Hidden in Print) */}
        <div className="no-print bg-white border border-border rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 shadow-card">
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
            <span>Readiness Dossier:</span>
            <span className="font-mono text-brand font-medium">/u/{profile.username}</span>
          </div>

          <div className="flex items-center gap-2">
            {isOwner && (
              <Link
                to="/builder"
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-text-primary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Dossier
              </Link>
            )}

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-text-primary bg-white hover:bg-[#F3F6F8] border border-border rounded-full transition-colors"
              title="Share profile link"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-text-secondary" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-brand hover:bg-brand-hover rounded-full transition-colors shadow-sm"
              title="Export clean PDF Resume"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print to PDF</span>
            </button>
          </div>
        </div>

        {/* Primary Profile Card (LinkedIn Top Card Style) */}
        <div className="bg-white border border-border rounded-xl shadow-card overflow-hidden print:border-0 print:shadow-none">
          
          {/* Subtle Corporate Blue Header Cover */}
          <div className="h-32 sm:h-36 bg-[#DCE6F1] relative border-b border-border-subtle print:h-12 print:bg-white">
            <div className="absolute top-3 right-4 print:hidden">
              <ScoreBadge
                profile={profile}
                endorsementCount={endorsements.length}
                size="sm"
                showDetails={true}
              />
            </div>
          </div>

          {/* Profile Core Details */}
          <div className="px-6 pb-6 pt-0">
            {/* Avatar Overlap */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-4">
              <img
                src={avatar}
                alt={profile.full_name}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-white object-cover bg-white shadow-sm"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = generateInitialsAvatar(profile.full_name);
                }}
              />

              {/* Print-only score stamp */}
              <div className="hidden print:block text-right">
                <p className="text-xs text-text-secondary uppercase tracking-wider font-semibold">Verified Merit Score</p>
                <p className="text-lg font-bold text-text-primary">{profile.profile_strength_score} / 100</p>
              </div>
            </div>

            {/* Name & Headline */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
                  {profile.full_name}
                </h1>
                <span className="text-xs text-text-muted font-mono">@{profile.username}</span>
              </div>

              {profile.headline && (
                <p className="text-sm sm:text-base text-text-primary font-normal leading-snug">
                  {profile.headline}
                </p>
              )}
            </div>

            {/* Location & Metadata */}
            <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-text-secondary mt-3">
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-text-muted" />
                  {profile.location}
                </span>
              )}
              {profile.contact_email && (
                <a
                  href={`mailto:${profile.contact_email}`}
                  className="flex items-center gap-1 text-brand hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 text-text-muted" />
                  {profile.contact_email}
                </a>
              )}
              {profile.website_url && (
                <a
                  href={profile.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-brand hover:underline"
                >
                  <Globe className="w-3.5 h-3.5 text-text-muted" />
                  Website
                  <ExternalLink className="w-2.5 h-2.5 print:hidden" />
                </a>
              )}
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-brand hover:underline"
                >
                  <Github className="w-3.5 h-3.5 text-text-muted" />
                  GitHub
                  <ExternalLink className="w-2.5 h-2.5 print:hidden" />
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-brand hover:underline"
                >
                  <Linkedin className="w-3.5 h-3.5 text-text-muted" />
                  LinkedIn
                  <ExternalLink className="w-2.5 h-2.5 print:hidden" />
                </a>
              )}
            </div>

          </div>
        </div>

        {/* Section: About */}
        {profile.bio && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-card print:border-0 print:shadow-none print:p-0 print-page-break">
            <h2 className="text-base font-semibold text-text-primary mb-2">About</h2>
            <p className="text-xs sm:text-sm text-text-primary whitespace-pre-line leading-relaxed">
              {profile.bio}
            </p>
          </div>
        )}

        {/* Section: 60-Second Video Introduction */}
        {profile.intro_video_url && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-card print:border-0 print:shadow-none print:p-0 print-page-break">
            <h2 className="text-base font-semibold text-text-primary mb-3">60-Second Video Introduction</h2>
            <VideoPlayer url={profile.intro_video_url} candidateName={profile.full_name} />
            <div className="hidden print:block text-xs text-text-secondary mt-1">
              Video available online: {profile.intro_video_url}
            </div>
          </div>
        )}

        {/* Section: Experience */}
        {profile.experiences && profile.experiences.length > 0 && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-card print:border-0 print:shadow-none print:p-0 print-page-break space-y-4">
            <h2 className="text-base font-semibold text-text-primary pb-2 border-b border-border-subtle">
              Experience
            </h2>
            <div className="space-y-6">
              {profile.experiences.map((exp, idx) => (
                <div key={exp.id || idx} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded bg-[#F4F2EE] border border-border flex items-center justify-center shrink-0 text-text-secondary">
                    <Building className="w-5 h-5 text-text-secondary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h3 className="text-sm font-semibold text-text-primary leading-tight">
                      {exp.role}
                    </h3>
                    <p className="text-xs text-text-primary font-medium">
                      {exp.company}
                    </p>
                    <p className="text-[11px] text-text-secondary">
                      {exp.start_date} — {exp.current ? 'Present' : exp.end_date}
                    </p>
                    {exp.description && (
                      <p className="text-xs text-text-primary mt-2 whitespace-pre-line leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: Education */}
        {profile.education && profile.education.length > 0 && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-card print:border-0 print:shadow-none print:p-0 print-page-break space-y-4">
            <h2 className="text-base font-semibold text-text-primary pb-2 border-b border-border-subtle">
              Education
            </h2>
            <div className="space-y-4">
              {profile.education.map((edu, idx) => (
                <div key={edu.id || idx} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded bg-[#F4F2EE] border border-border flex items-center justify-center shrink-0 text-text-secondary">
                    <GraduationCap className="w-5 h-5 text-text-secondary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-text-primary leading-tight">
                      {edu.institution}
                    </h3>
                    <p className="text-xs text-text-secondary">
                      {edu.degree} {edu.field ? `• ${edu.field}` : ''}
                    </p>
                    <p className="text-[11px] text-text-muted">
                      {edu.start_year} — {edu.end_year}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: Projects & Portfolio */}
        {profile.projects && profile.projects.length > 0 && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-card print:border-0 print:shadow-none print:p-0 print-page-break space-y-4">
            <h2 className="text-base font-semibold text-text-primary pb-2 border-b border-border-subtle">
              Projects & Technical Portfolio
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.projects.map((proj, idx) => (
                <div
                  key={proj.id || idx}
                  className="border border-border rounded-lg p-4 bg-white flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5 text-brand" />
                        {proj.title}
                      </h3>
                      <div className="flex items-center gap-2 print:hidden">
                        {proj.repo_url && (
                          <a
                            href={proj.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-text-secondary hover:text-brand transition-colors"
                            title="Repository link"
                          >
                            <Github className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {proj.live_url && (
                          <a
                            href={proj.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-text-secondary hover:text-brand transition-colors"
                            title="Live demonstration"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    {proj.description && (
                      <p className="text-xs text-text-secondary leading-relaxed line-clamp-3">
                        {proj.description}
                      </p>
                    )}
                  </div>

                  {proj.tech_stack && proj.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-3 mt-2 border-t border-border-subtle">
                      {proj.tech_stack.map((tech, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 bg-[#F4F2EE] text-text-secondary text-[10px] rounded border border-border"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section: Skills & Merit-Gated Endorsements */}
        {profile.skills && profile.skills.length > 0 && (
          <div className="bg-white border border-border rounded-xl p-6 shadow-card print:border-0 print:shadow-none print:p-0 print-page-break space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-border-subtle">
              <div>
                <h2 className="text-base font-semibold text-text-primary">
                  Skills &amp; Merit-Gated Endorsements
                </h2>
                <p className="text-[11px] text-text-secondary no-print">
                  Only peers with a strictly higher Caliber Score than @{profile.username} ({profile.profile_strength_score || 0}) can endorse.
                </p>
              </div>
              {!isOwner && (
                <span className="no-print text-[11px] font-medium flex items-center gap-1 text-text-secondary">
                  {eligibility.eligible ? (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {eligibility.reason}
                    </span>
                  ) : (
                    <span className="text-text-muted flex items-center gap-1" title={eligibility.reason}>
                      <Lock className="w-3 h-3" />
                      {eligibility.reason}
                    </span>
                  )}
                </span>
              )}
            </div>

            {endorseFeedback && (
              <div
                className={`no-print p-2.5 rounded-md text-xs flex items-center gap-2 ${
                  endorseFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{endorseFeedback.text}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, idx) => {
                const skillEndorsements = endorsements.filter(
                  (e) => e.skill.toLowerCase() === skill.toLowerCase()
                );
                const alreadyEndorsedByMe = Boolean(
                  currentUserProfile &&
                    skillEndorsements.some((e) => e.endorser_id === currentUserProfile.id)
                );

                return (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F4F2EE] border border-border rounded-full text-xs"
                  >
                    <span className="font-medium text-text-primary">{skill}</span>

                    {skillEndorsements.length > 0 && (
                      <span className="px-1.5 py-0.5 bg-white border border-border rounded-full text-[10px] font-semibold text-brand">
                        {skillEndorsements.length}
                      </span>
                    )}

                    {!isOwner && (
                      <button
                        type="button"
                        disabled={!eligibility.eligible || alreadyEndorsedByMe}
                        onClick={() => {
                          setEndorsingSkill(endorsingSkill === skill ? null : skill);
                          setEndorseNote('');
                        }}
                        title={
                          alreadyEndorsedByMe
                            ? 'You already endorsed this skill'
                            : eligibility.eligible
                              ? `Endorse ${skill}`
                              : eligibility.reason
                        }
                        className={`no-print px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                          alreadyEndorsedByMe
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                            : eligibility.eligible
                              ? 'bg-brand text-white hover:bg-brand-hover'
                              : 'bg-white text-text-muted border border-border opacity-60 cursor-not-allowed'
                        }`}
                      >
                        {alreadyEndorsedByMe ? 'Endorsed' : '+ Endorse'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Inline Endorse Confirmation Box */}
            {endorsingSkill && eligibility.eligible && (
              <div className="no-print p-4 bg-[#F9F9F8] border border-brand/40 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-text-primary">
                    Endorsing @{profile.username} for <span className="text-brand">{endorsingSkill}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setEndorsingSkill(null)}
                    className="text-xs text-text-muted hover:text-text-primary"
                  >
                    Cancel
                  </button>
                </div>
                <input
                  type="text"
                  value={endorseNote}
                  onChange={(e) => setEndorseNote(e.target.value)}
                  placeholder="Optional: Add brief context on why you vouch for their real capability..."
                  className="w-full px-3 py-1.5 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary bg-white"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleConfirmEndorse(endorsingSkill)}
                    className="px-4 py-1.5 text-xs font-semibold bg-brand hover:bg-brand-hover text-white rounded-full transition-colors"
                  >
                    Confirm Merit Endorsement
                  </button>
                </div>
              </div>
            )}

            {/* Received Endorsements Log */}
            {endorsements.length > 0 && (
              <div className="pt-3 border-t border-border-subtle space-y-2.5">
                <p className="text-xs font-semibold text-text-primary">
                  Verified Peer Endorsements ({endorsements.length})
                </p>
                <div className="space-y-2">
                  {endorsements.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-[#F9F9F8] border border-border-subtle rounded-lg text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-text-primary">
                            {item.endorser_name || 'Verified Member'}
                          </span>
                          {item.endorser_username && (
                            <Link
                              to={`/u/${item.endorser_username}`}
                              className="text-[11px] font-mono text-brand hover:underline"
                            >
                              @{item.endorser_username}
                            </Link>
                          )}
                          <span className="text-[11px] text-text-muted">
                            (Score {item.endorser_score_snapshot}) endorsed
                          </span>
                          <span className="px-2 py-0.5 bg-white border border-border rounded-full text-[11px] font-medium text-text-primary">
                            {item.skill}
                          </span>
                        </div>
                        {item.note && (
                          <p className="text-text-secondary italic">&ldquo;{item.note}&rdquo;</p>
                        )}
                      </div>
                      <span className="text-[10px] text-text-muted shrink-0">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
