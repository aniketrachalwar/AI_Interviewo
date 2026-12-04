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
import { ScoreRing } from '../components/common/ScoreRing';
import { VideoPlayer } from '../components/profile/VideoPlayer';
import { useAuth } from '../context/AuthContext';
import {
  endorseCandidateSkill,
  evaluateEndorsementEligibility,
  getProfileEndorsements
} from '../lib/endorsementService';
import { calculateProfileScore } from '../lib/scoreCalculator';
import { Button, Card, Chip, EmptyState, Input, Skeleton } from '../components/ui';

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
          title: `${profile?.full_name || 'Candidate'} — AI Interviewo Readiness Dossier`,
          text: `View ${profile?.full_name}'s Readiness Dossier and 60-second video introduction on AI Interviewo.`,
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
      <div className="min-h-screen bg-paper py-8 sm:py-12">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6 space-y-5" aria-busy="true" aria-label="Loading dossier">
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-24 h-24 rounded-full shrink-0" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-7 w-56" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </Card>
          <Card padding="lg" className="space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="aspect-video w-full" />
          </Card>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[75vh] bg-paper flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full">
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title="Dossier Not Found"
            description={`No Readiness Dossier was found for @${username}.`}
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link to="/">
                  <Button variant="outline" size="sm">
                    Home
                  </Button>
                </Link>
                <Link to="/u/rohankulkarni">
                  <Button variant="primary" size="sm">
                    View Sample Dossier
                  </Button>
                </Link>
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const isOwner =
    user?.id === profile.id ||
    (Boolean(user?.username) &&
      Boolean(profile.username) &&
      user!.username.toLowerCase() === profile.username.toLowerCase());
  const avatar = getAvatarUrl(profile.avatar_url, profile.full_name);
  const eligibility = evaluateEndorsementEligibility(
    isAuthenticated ? currentUserProfile : null,
    profile
  );
  const scoreBreakdown = calculateProfileScore(profile, undefined, endorsements.length);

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
    <div className="min-h-screen bg-paper py-6 sm:py-10 print:py-0 print:bg-white">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 cv-print-container space-y-5 print:space-y-4">
        {/* Top Action Bar (Hidden in Print) */}
        <div className="no-print bg-white border border-border rounded-card p-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-soft">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-ink-muted">
            <span className="w-2 h-2 rounded-full bg-status-good" aria-hidden="true" />
            <span>Readiness Dossier:</span>
            <span className="font-mono text-brand font-medium">/u/{profile.username}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
              <Link to="/builder">
                <Button variant="outline" size="sm">
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Dossier
                </Button>
              </Link>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              title="Share dossier link"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-status-good" />
                  <span className="text-status-good">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-ink-muted" />
                  <span>Share</span>
                </>
              )}
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={handlePrint}
              title="Export clean PDF Resume"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print to PDF</span>
            </Button>
          </div>
        </div>

        {/* Header Dossier Card */}
        <Card
          padding="lg"
          className="print:border-0 print:shadow-none print:rounded-none print:p-0 print:pb-4 print:border-b print:border-black/20"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            {/* Left: Photo, Name, Headline, Links */}
            <div className="flex flex-col sm:flex-row items-start gap-5 flex-1 min-w-0">
              <img
                src={avatar}
                alt={profile.full_name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-border object-cover bg-paper shrink-0 print:w-20 print:h-20"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = generateInitialsAvatar(profile.full_name);
                }}
              />

              <div className="space-y-2 min-w-0 flex-1">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                      {profile.full_name}
                    </h1>
                    <span className="text-xs font-mono text-ink-muted">@{profile.username}</span>
                  </div>

                  {profile.headline && (
                    <p className="text-sm sm:text-base text-ink font-medium mt-1 leading-snug">
                      {profile.headline}
                    </p>
                  )}
                </div>

                {/* Location & Contact Links */}
                <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs sm:text-sm text-ink-muted pt-1">
                  {profile.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {profile.location}
                    </span>
                  )}
                  {profile.contact_email && (
                    <a
                      href={`mailto:${profile.contact_email}`}
                      className="inline-flex items-center gap-1.5 text-brand hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                      {profile.contact_email}
                    </a>
                  )}
                  {profile.website_url && (
                    <a
                      href={profile.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-brand hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                      Website
                      <ExternalLink className="w-3 h-3 print:hidden" />
                    </a>
                  )}
                  {profile.github_url && (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-brand hover:underline"
                    >
                      <Github className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                      GitHub
                      <ExternalLink className="w-3 h-3 print:hidden" />
                    </a>
                  )}
                  {profile.linkedin_url && (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-brand hover:underline"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                      LinkedIn
                      <ExternalLink className="w-3 h-3 print:hidden" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right: ScoreRing + ScoreBadge Popover (Web) / Print Stamp */}
            <div className="no-print flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-4 sm:pt-0 border-t sm:border-t-0 border-border-subtle shrink-0">
              <ScoreRing score={scoreBreakdown.total} size="md" label="Readiness Score" />
              <ScoreBadge
                profile={profile}
                endorsementCount={endorsements.length}
                size="sm"
                showDetails={true}
              />
            </div>

            <div className="hidden print:block text-right shrink-0">
              <p className="text-[10px] text-ink-muted uppercase tracking-wider font-semibold">
                AI Interviewo Readiness Score
              </p>
              <p className="font-serif text-xl font-bold text-black">
                {scoreBreakdown.total} / 100
              </p>
            </div>
          </div>
        </Card>

        {/* 60-Second Video Introduction (Prominent near the top) */}
        {profile.intro_video_url && (
          <Card
            padding="lg"
            className="print:border-0 print:shadow-none print:rounded-none print:p-0 print-page-break space-y-3"
          >
            <h2 className="font-serif text-xl font-semibold text-ink">
              60-Second Video Introduction
            </h2>
            <VideoPlayer url={profile.intro_video_url} candidateName={profile.full_name} />
            <div className="hidden print:block text-xs text-black/70">
              Video introduction available online: {profile.intro_video_url}
            </div>
          </Card>
        )}

        {/* About */}
        {profile.bio && (
          <Card
            padding="lg"
            className="print:border-0 print:shadow-none print:rounded-none print:p-0 print-page-break space-y-2.5"
          >
            <h2 className="font-serif text-xl font-semibold text-ink">About</h2>
            <p className="text-sm sm:text-base text-ink whitespace-pre-line leading-[26px]">
              {profile.bio}
            </p>
          </Card>
        )}

        {/* Experience */}
        {profile.experiences && profile.experiences.length > 0 && (
          <Card
            padding="lg"
            className="print:border-0 print:shadow-none print:rounded-none print:p-0 print-page-break space-y-5"
          >
            <h2 className="font-serif text-xl font-semibold text-ink pb-2.5 border-b border-border-subtle">
              Experience
            </h2>
            <div className="space-y-6">
              {profile.experiences.map((exp, idx) => (
                <div key={exp.id || idx} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-control bg-paper border border-border flex items-center justify-center shrink-0 text-ink-muted print:hidden">
                    <Building className="w-5 h-5" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <h3 className="text-base font-semibold text-ink leading-tight">
                        {exp.role}
                      </h3>
                      <span className="text-xs text-ink-muted">
                        {exp.start_date} — {exp.current ? 'Present' : exp.end_date}
                      </span>
                    </div>
                    <p className="text-sm text-brand font-medium print:text-black">{exp.company}</p>
                    {exp.description && (
                      <p className="text-sm text-ink-muted mt-2 whitespace-pre-line leading-relaxed print:text-black">
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Education */}
        {profile.education && profile.education.length > 0 && (
          <Card
            padding="lg"
            className="print:border-0 print:shadow-none print:rounded-none print:p-0 print-page-break space-y-5"
          >
            <h2 className="font-serif text-xl font-semibold text-ink pb-2.5 border-b border-border-subtle">
              Education
            </h2>
            <div className="space-y-4">
              {profile.education.map((edu, idx) => (
                <div key={edu.id || idx} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-control bg-paper border border-border flex items-center justify-center shrink-0 text-ink-muted print:hidden">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <h3 className="text-base font-semibold text-ink leading-tight">
                        {edu.institution}
                      </h3>
                      <p className="text-sm text-ink-muted">
                        {edu.degree} {edu.field ? `· ${edu.field}` : ''}
                      </p>
                    </div>
                    <span className="text-xs text-ink-muted">
                      {edu.start_year} — {edu.end_year}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Projects */}
        {profile.projects && profile.projects.length > 0 && (
          <Card
            padding="lg"
            className="print:border-0 print:shadow-none print:rounded-none print:p-0 print-page-break space-y-5"
          >
            <h2 className="font-serif text-xl font-semibold text-ink pb-2.5 border-b border-border-subtle">
              Projects &amp; Portfolio
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.projects.map((proj, idx) => (
                <div
                  key={proj.id || idx}
                  className="border border-border rounded-control p-4 bg-paper/60 print:bg-white print:border-black/20 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                        <FolderGit2 className="w-4 h-4 text-brand shrink-0 print:hidden" />
                        <span>{proj.title}</span>
                      </h3>
                      <div className="flex items-center gap-2 print:hidden">
                        {proj.repo_url && (
                          <a
                            href={proj.repo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-ink-muted hover:text-brand transition-colors"
                            aria-label={`${proj.title} source repository`}
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {proj.live_url && (
                          <a
                            href={proj.live_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-ink-muted hover:text-brand transition-colors"
                            aria-label={`${proj.title} live demonstration`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>

                    {proj.description && (
                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed print:text-black">
                        {proj.description}
                      </p>
                    )}
                  </div>

                  {proj.tech_stack && proj.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-border-subtle">
                      {proj.tech_stack.map((tech, tIdx) => (
                        <Chip key={tIdx} variant="outline" className="text-[11px] py-0.5 px-2.5">
                          {tech}
                        </Chip>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Skills & Merit-Gated Endorsements */}
        {profile.skills && profile.skills.length > 0 && (
          <Card
            padding="lg"
            className="print:border-0 print:shadow-none print:rounded-none print:p-0 print-page-break space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-border-subtle">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Skills &amp; Merit-Gated Endorsements
                </h2>
                <p className="text-xs text-ink-muted no-print mt-0.5">
                  Only peers with a strictly higher Readiness Score than @{profile.username} ({profile.profile_strength_score || 0}) can endorse.
                </p>
              </div>

              {!isOwner && (
                <div className="no-print text-xs font-medium flex items-center gap-1.5">
                  {eligibility.eligible ? (
                    <span className="text-status-good font-semibold inline-flex items-center gap-1.5">
                      <Award className="w-4 h-4 shrink-0" />
                      {eligibility.reason}
                    </span>
                  ) : (
                    <span className="text-ink-muted inline-flex items-center gap-1.5" title={eligibility.reason}>
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      {eligibility.reason}
                    </span>
                  )}
                </div>
              )}
            </div>

            {endorseFeedback && (
              <div
                role="status"
                className={`no-print p-3 rounded-control text-xs font-medium flex items-center gap-2 ${
                  endorseFeedback.type === 'success'
                    ? 'bg-status-goodBg text-status-good border border-status-good/25'
                    : 'bg-status-errorBg text-status-error border border-status-error/25'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{endorseFeedback.text}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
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
                    className="inline-flex items-center gap-2 pl-3.5 pr-2 py-1.5 min-h-[40px] bg-paper border border-border rounded-full text-xs print:bg-white print:border-black/25 print:px-3"
                  >
                    <span className="font-medium text-ink">{skill}</span>

                    {skillEndorsements.length > 0 && (
                      <span className="px-2 py-0.5 bg-white border border-border rounded-full text-[11px] font-semibold text-brand print:text-black">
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
                        className={`no-print min-h-[32px] px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                          alreadyEndorsedByMe
                            ? 'bg-status-goodBg text-status-good border border-status-good/25 cursor-default'
                            : eligibility.eligible
                              ? 'bg-brand text-white hover:bg-brand-hover'
                              : 'bg-white text-ink-muted border border-border opacity-60 cursor-not-allowed'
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
              <div className="no-print p-4 bg-paper border border-brand/35 rounded-control space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    Endorsing @{profile.username} for <span className="text-brand">{endorsingSkill}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setEndorsingSkill(null)}
                    className="min-h-[36px] px-2 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>

                <Input
                  aria-label="Endorsement note"
                  type="text"
                  value={endorseNote}
                  onChange={(e) => setEndorseNote(e.target.value)}
                  placeholder="Optional: Add brief context on why you vouch for their real capability..."
                />

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleConfirmEndorse(endorsingSkill)}
                  >
                    Confirm Merit Endorsement
                  </Button>
                </div>
              </div>
            )}

            {/* Received Endorsements Log */}
            {endorsements.length > 0 && (
              <div className="pt-4 border-t border-border-subtle space-y-3">
                <p className="text-sm font-semibold text-ink">
                  Verified Peer Endorsements ({endorsements.length})
                </p>
                <div className="space-y-2.5">
                  {endorsements.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 bg-paper border border-border-subtle rounded-control text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:bg-white print:border-black/20"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-ink">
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
                          <span className="text-[11px] text-ink-muted">
                            (Score {item.endorser_score_snapshot}) endorsed
                          </span>
                          <Chip variant="neutral" className="text-[11px] py-0.5 px-2.5">
                            {item.skill}
                          </Chip>
                        </div>
                        {item.note && (
                          <p className="text-ink-muted italic">&ldquo;{item.note}&rdquo;</p>
                        )}
                      </div>
                      <span className="text-[11px] text-ink-muted shrink-0">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};
