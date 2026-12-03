import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShieldCheck, MapPin, Award, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Profile } from '../types/database';
import { evaluateEndorsementEligibility, listTalentDirectory } from '../lib/endorsementService';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl, generateInitialsAvatar } from '../lib/avatarHelper';
import { ScoreBadge } from '../components/common/ScoreBadge';

export const Directory: React.FC = () => {
  const { profile: currentUserProfile, isAuthenticated, switchToDemoCandidate } = useAuth();

  const [candidates, setCandidates] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [minScore, setMinScore] = useState<number>(0);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const list = await listTalentDirectory();
        setCandidates(list);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const availableSkills = useMemo(() => {
    const counts = new Map<string, number>();
    candidates.forEach((c) => {
      (c.skills || []).forEach((s) => {
        counts.set(s, (counts.get(s) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name]) => name);
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sk = selectedSkill.trim().toLowerCase();

    return candidates.filter((c) => {
      if ((c.profile_strength_score || 0) < minScore) return false;
      if (sk && !(c.skills || []).some((s) => s.toLowerCase().includes(sk))) return false;
      if (q) {
        const hay = `${c.full_name} ${c.username} ${c.headline} ${c.location} ${(c.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, searchQuery, selectedSkill, minScore]);

  return (
    <div className="min-h-screen bg-canvas py-6 sm:py-8">
      <div className="max-w-[1128px] mx-auto px-4 sm:px-6 space-y-5">
        
        {/* Directory Header Card */}
        <div className="bg-white border border-border rounded-xl p-6 shadow-card space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
                Readiness Directory
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
                Zero follower counts or popularity feeds. Candidates are ordered strictly by verified Caliber Readiness Score.
              </p>
            </div>

            {currentUserProfile ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border bg-[#F9F9F8] text-xs font-medium text-text-primary shrink-0">
                <ShieldCheck className="w-4 h-4 text-brand" />
                <span>
                  Your Caliber Score: <strong className="text-brand">{currentUserProfile.profile_strength_score || 0}</strong>
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={switchToDemoCandidate}
                className="px-4 py-1.5 text-xs font-semibold text-brand bg-white hover:bg-brand-light border border-brand rounded-full transition-colors shrink-0"
              >
                Sign in as Sample Member (Score 80)
              </button>
            )}
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-border-subtle">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, role, city, or skill (e.g. System Design, Bengaluru)..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary bg-white"
              >
                <option value="">All Capabilities</option>
                {availableSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-border rounded-md focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand text-text-primary bg-white"
              >
                <option value={0}>All Readiness Scores</option>
                <option value={40}>Score 40+ (Verified Foundation)</option>
                <option value={60}>Score 60+ (Coach Evaluated)</option>
                <option value={75}>Score 75+ (Standout Readiness)</option>
              </select>
            </div>
          </div>

          {/* Merit Endorsement Rule Callout */}
          <div className="p-3 bg-[#F9F9F8] border border-border-subtle rounded-md text-[11px] text-text-secondary flex items-center gap-2">
            <Award className="w-4 h-4 text-brand shrink-0" />
            <span>
              <strong>Merit-Gated Endorsements:</strong> You can only endorse a peer&apos;s skill when your own Caliber Score is strictly higher than theirs.
            </span>
          </div>
        </div>

        {/* Directory Results */}
        {loading ? (
          <div className="bg-white border border-border rounded-xl p-12 text-center shadow-card">
            <p className="text-xs text-text-secondary">Loading verified dossiers...</p>
          </div>
        ) : filteredCandidates.length === 0 ? (
          <div className="bg-white border border-border rounded-xl p-12 text-center shadow-card space-y-2">
            <p className="text-sm font-semibold text-text-primary">No matching dossiers found</p>
            <p className="text-xs text-text-secondary">
              Try clearing your skill filter or lowering the minimum score threshold.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedSkill('');
                setMinScore(0);
              }}
              className="mt-2 px-4 py-1.5 text-xs font-semibold text-brand border border-brand rounded-full hover:bg-brand-light transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCandidates.map((candidate) => {
              const avatar = getAvatarUrl(candidate.avatar_url, candidate.full_name);
              const eligibility = evaluateEndorsementEligibility(
                isAuthenticated ? currentUserProfile : null,
                candidate
              );
              const isSelf =
                currentUserProfile?.id === candidate.id ||
                currentUserProfile?.username?.toLowerCase() === candidate.username.toLowerCase();

              return (
                <div
                  key={candidate.id}
                  className="bg-white border border-border rounded-xl p-5 shadow-card flex flex-col justify-between space-y-4 hover:border-border-dark transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={avatar}
                          alt={candidate.full_name}
                          className="w-14 h-14 rounded-full border border-border object-cover shrink-0 bg-[#F4F2EE]"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = generateInitialsAvatar(candidate.full_name);
                          }}
                        />
                        <div>
                          <Link
                            to={`/u/${candidate.username}`}
                            className="text-sm font-bold text-text-primary hover:text-brand hover:underline"
                          >
                            {candidate.full_name}
                          </Link>
                          <p className="text-[11px] font-mono text-text-muted">@{candidate.username}</p>
                          {candidate.location && (
                            <p className="text-[11px] text-text-secondary flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-text-muted" />
                              {candidate.location}
                            </p>
                          )}
                        </div>
                      </div>

                      <ScoreBadge profile={candidate} size="sm" showDetails={false} />
                    </div>

                    {candidate.headline && (
                      <p className="text-xs text-text-primary font-medium leading-snug line-clamp-2">
                        {candidate.headline}
                      </p>
                    )}

                    {candidate.skills && candidate.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.slice(0, 5).map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-0.5 bg-[#F4F2EE] border border-border text-text-secondary text-[11px] rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {candidate.skills.length > 5 && (
                          <span className="px-2 py-0.5 text-[11px] text-text-muted">
                            +{candidate.skills.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Merit Status + Open Dossier */}
                  <div className="pt-3 border-t border-border-subtle flex items-center justify-between gap-3">
                    <div className="text-[11px]">
                      {isSelf ? (
                        <span className="text-text-muted font-medium">Your Readiness Dossier</span>
                      ) : eligibility.eligible ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Eligible to endorse
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-text-muted" title={eligibility.reason}>
                          <Lock className="w-3 h-3" />
                          {isAuthenticated
                            ? `Need score > ${candidate.profile_strength_score || 0} to endorse`
                            : 'Sign in to endorse'}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/u/${candidate.username}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline shrink-0"
                    >
                      <span>Open Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
